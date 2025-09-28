# rag_service.py

# --- 1. Импорты ---
import os
import numpy as np
import pandas as pd
from sentence_transformers import SentenceTransformer
import json
import mysql.connector
from typing import Dict, List, Any, Tuple
import nltk
from rank_bm25 import BM25Okapi
import re
import string
import google.generativeai as genai
from flask import Flask, jsonify, request
import logging
from pymorphy3 import MorphAnalyzer # Добавлено для лемматизации

# --- Настройка логирования ---
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# --- Установка переменных окружения ---
os.environ["CUDA_VISIBLE_DEVICES"] = ""
os.environ["PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION"] = "python"

# --- 2. Глобальные настройки и переменные ---
EMBEDDING_MODEL = 'multi-qa-mpnet-base-dot-v1'
db_password = '' # Вставьте ваш пароль здесь, если он не пустой
GEMINI_API_KEY = 'GEMENI API' # Ваш ключ API

MYSQL_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': db_password,
    'database': 'hackathon'
}

DOCUMENT_NAMES = ["codex_education", "constitution", "tax_code"]

# Новые настройки поиска из вашего ноутбука
BM25_TOP_N = 10         # Кандидатов от BM25 для каждого запроса
VECTOR_TOP_K = 5        # Лучших результатов после переранжирования для каждого запроса

# Глобальные переменные для моделей и данных
DOCUMENTS_DATA = {}
model = None
gemini_model = None
morph = None # Добавлено для лемматизации

# --- 3. Функции RAG ---

def preprocess_text_for_bm25_with_lemmatization(text: str) -> List[str]:
    """
    Очищает, токенизирует и лемматизирует текст для русского BM25.
    """
    if not isinstance(text, str): return []
    text = text.lower()
    text = re.sub(f'[{re.escape(string.punctuation)}]', '', text)
    tokens = nltk.word_tokenize(text, language='russian')
    if morph:
        return [morph.parse(token)[0].normal_form for token in tokens]
    return tokens

def prepare_vectors_from_df(df: pd.DataFrame) -> Tuple[List[int], np.ndarray]:
    df_valid = df.dropna(subset=['embedding'])
    vectors = df_valid['embedding'].apply(lambda blob: np.frombuffer(blob, dtype=np.float32))
    if not vectors.empty:
        return df_valid['current_index'].to_list(), np.stack(vectors.to_list())
    return [], np.array([])

def get_chunks_info_by_indices_from_df(indices_list: List[int], df_relational: pd.DataFrame) -> Dict[int, Dict[str, Any]]:
    if not indices_list or df_relational.empty: return {}
    filtered_df = df_relational[df_relational['chunk_index'].isin(indices_list)]
    return {row['chunk_index']: {'text': row['chunk_text'], 'page': row['page_index']} for _, row in filtered_df.iterrows()}


# --- 4. Основная функция RAG (ПОЛНОСТЬЮ ОБНОВЛЕНА) ---
def process_rag_query(user_question: str, doc_data: dict) -> Tuple[str, List[int]]:
    """
    Выполняет RAG-пайплайн с расширением запроса.
    Возвращает кортеж: (текст_ответа, список_страниц_источников).
    """
    # =================================================================
    # ЭТАП 1: РАСШИРЕНИЕ ЗАПРОСА (QUERY EXPANSION)
    # =================================================================
    logging.info("[1/5] Создание вариантов запроса...")
    all_queries = [user_question]
    try:
        expansion_prompt = f"""
            Ты обязан на основе оригинального запроса сформулировать строго 5 независимых возможных кратких ответа в юридических терминах
            Каждый вариант должен быть строго на новой строке. Не добавляй нумерацию или маркеры.

            Оригинальный вопрос: "{user_question}"
            """
        
        response = gemini_model.generate_content(expansion_prompt)
        rephrased_queries = [q.strip() for q in response.text.split('\n') if q.strip()]
        all_queries.extend(rephrased_queries)
        logging.info(f"✅ Запросы успешно созданы: {all_queries}")
    except Exception as e:
        logging.error(f"❌ Ошибка при генерации запросов: {e}. Используется только оригинальный запрос.")

    # =================================================================
    # ЭТАП 2 и 3: МУЛЬТИПОИСК И АГРЕГАЦИЯ
    # =================================================================
    logging.info(f"[2/5] Выполнение поиска по {len(all_queries)} запросам...")
    final_chunk_indices = set()

    for i, query in enumerate(all_queries):
        logging.info(f"  -> Обработка запроса {i+1}/{len(all_queries)}: \"{query[:80]}...\"")
        tokenized_query = preprocess_text_for_bm25_with_lemmatization(query)
        bm25_candidate_ids = doc_data['bm25'].get_top_n(tokenized_query, doc_data['bm25_chunk_ids'], n=BM25_TOP_N)
        valid_candidate_ids = [cid for cid in bm25_candidate_ids if cid in doc_data['vector_indices_set']]

        if not valid_candidate_ids:
            logging.warning("      Не найдено кандидатов после BM25.")
            continue

        candidate_array_positions = [doc_data['chunk_id_to_array_pos'][cid] for cid in valid_candidate_ids]
        candidate_vectors = doc_data['stored_vectors'][candidate_array_positions]

        query_vector = model.encode(query, convert_to_numpy=True).astype(np.float32)
        similarities_rerank = np.dot(query_vector, candidate_vectors.T)

        final_k = min(VECTOR_TOP_K, len(valid_candidate_ids))
        top_k_indices_in_candidates = np.argsort(similarities_rerank)[-final_k:][::-1]

        for idx_in_candidate_list in top_k_indices_in_candidates:
            final_chunk_indices.add(valid_candidate_ids[idx_in_candidate_list])

    if not final_chunk_indices:
        return "К сожалению, по вашему запросу не найдено релевантных документов.", []

    final_indices_list = sorted(list(final_chunk_indices))
    logging.info(f"✅ Поиск завершен. Найдено {len(final_indices_list)} уникальных релевантных чанков.")

    # =================================================================
    # ЭТАП 4: СБОР КОНТЕКСТА
    # =================================================================
    logging.info("[3/5] Сборка контекстных блоков...")
    context_blocks_for_llm = []
    pages_of_top_chunks = set()
    df_vector = doc_data['df_vector']

    all_indices_to_fetch = set(final_indices_list)
    for chunk_idx in final_indices_list:
        match_row = df_vector[df_vector['current_index'] == chunk_idx].iloc[0]
        try:
            parent_indices = json.loads(match_row['parent_indices']) if match_row['parent_indices'] else []
            child_indices = json.loads(match_row['child_indices']) if match_row['child_indices'] else []
            all_indices_to_fetch.update(parent_indices)
            all_indices_to_fetch.update(child_indices)
        except Exception:
            continue

    chunks_info_map = get_chunks_info_by_indices_from_df(list(all_indices_to_fetch), doc_data['df_relational'])

    for i, chunk_idx in enumerate(final_indices_list):
        current_block_texts = [f"--- Контекстный блок {i+1} ---"]
        match_row = df_vector[df_vector['current_index'] == chunk_idx].iloc[0]
        try:
            parent_indices = json.loads(match_row['parent_indices']) if match_row['parent_indices'] else []
            child_indices = json.loads(match_row['child_indices']) if match_row['child_indices'] else []
        except Exception:
            parent_indices, child_indices = [], []

        for idx in sorted(parent_indices):
            info = chunks_info_map.get(idx)
            if info:
                current_block_texts.append(f"{info['text']} (стр. {info['page']})")
                pages_of_top_chunks.add(info['page'])
        
        info = chunks_info_map.get(chunk_idx)
        if info:
            current_block_texts.append(f"**{info['text']}** (стр. {info['page']})") # Выделим найденный чанк
            pages_of_top_chunks.add(info['page'])
            
        for idx in sorted(child_indices):
            info = chunks_info_map.get(idx)
            if info:
                current_block_texts.append(f"{info['text']} (стр. {info['page']})")
                pages_of_top_chunks.add(info['page'])

        context_blocks_for_llm.append("\n".join(current_block_texts))
    
    logging.info(f"✅ Контекст собран. Всего блоков: {len(context_blocks_for_llm)}.")

    # =================================================================
    # ЭТАП 5: ГЕНЕРАЦИЯ ОТВЕТА
    # =================================================================
    logging.info("[4/5] Генерация итогового ответа...")
    formatted_context = "\n\n".join(context_blocks_for_llm)
    
    # Промпт из вашего ноутбука с небольшими изменениями для бэкенда
    full_prompt = f"""
Ты — русскоязычный ИИ-ассистент. Твоя задача — дать точный ответ на вопрос пользователя, обобщив релевантную информацию из приведенных ниже фрагментов текста.
Твоя задача — собрать воедино информацию из переданных релевантных фрагментов, чтобы дать достаточно полный ответ на вопрос пользователя, но не слишком общий.
Твой ответ должен основываться ИСКЛЮЧИТЕЛЬНО на предоставленном контексте. Не придумывай информацию и не делай предположений. Если в тексте совсем нет релевантной информации для ответа, напиши: "В предоставленном документе нет информации по данному вопросу."
Каждое утверждение в твоем ответе должно подтверждаться цитатой в формате [стр. X], где X - номер страницы, указанный в конце каждого фрагмента.

КОНТЕКСТ ДЛЯ ОТВЕТА (состоит из нескольких блоков, в конце каждого фрагмента указан номер страницы):
---------------------
{formatted_context}
---------------------

ВОПРОС ПОЛЬЗОВАТЕЛЯ:
{user_question}

ОТВЕТ (строго на основе контекста, с указанием страниц-источников):
"""
    # ВЫВОД ПОЛНОГО ПРОМПТА В ЛОГ, КАК ЗАПРАШИВАЛОСЬ
    logging.info(f"\n--- [ПОЛНЫЙ ЗАПРОС К GEMINI] ---\n{full_prompt.strip()}\n---------------------------------")
    
    try:
        safety_settings = {"HARM_CATEGORY_HARASSMENT": "BLOCK_NONE", "HARM_CATEGORY_HATE_SPEECH": "BLOCK_NONE", "HARM_CATEGORY_SEXUALLY_EXPLICIT": "BLOCK_NONE", "HARM_CATEGORY_DANGEROUS_CONTENT": "BLOCK_NONE"}
        response = gemini_model.generate_content(full_prompt, generation_config=genai.types.GenerationConfig(temperature=0.1), safety_settings=safety_settings)
        logging.info("[5/5] Ответ от Gemini получен.")
        
        unique_pages = sorted(list(pages_of_top_chunks))
        return response.text, unique_pages

    except Exception as e:
        logging.error(f"Произошла ошибка при обращении к API Gemini: {e}")
        return f"Ошибка при генерации ответа: {e}", []

# --- 5. Инициализация (СИЛЬНО ОБНОВЛЕНА) ---
def initialize_models():
    global model, gemini_model, DOCUMENTS_DATA, morph

    try:
        logging.info("Загрузка общей ML-модели для эмбедингов...")
        model = SentenceTransformer(EMBEDDING_MODEL, device='cpu')
        logging.info("Модель готова.")
        
        logging.info("Настройка общего Gemini API...")
        genai.configure(api_key=GEMINI_API_KEY)
        gemini_model = genai.GenerativeModel('gemini-2.5-flash-lite') # Используем более мощную модель для генерации запросов
        logging.info("Gemini API успешно сконфигурирован.")

        logging.info("Инициализация PyMorphy3 для лемматизации...")
        morph = MorphAnalyzer()
        logging.info("PyMorphy3 готов.")
        
        nltk.download('punkt', quiet=True)
    except Exception as e:
        logging.critical(f"КРИТИЧЕСКАЯ ОШИБКА при загрузке общих моделей: {e}", exc_info=True)
        return

    for doc_name in DOCUMENT_NAMES:
        logging.info(f"\n{'='*20}\n[Инициализация] Загрузка документа: {doc_name}\n{'='*20}")
        try:
            with mysql.connector.connect(**MYSQL_CONFIG) as mysql_conn:
                relational_table = f'relational_chunks_{doc_name}'
                vector_table = f'vector_index_{doc_name}'
                
                logging.info(f"Читаем таблицу {relational_table}...")
                df_relational = pd.read_sql(f"SELECT * FROM {relational_table}", mysql_conn)
                
                logging.info(f"Читаем таблицу {vector_table}...")
                df_vector = pd.read_sql(f"SELECT * FROM {vector_table}", mysql_conn)

            if df_vector.empty or df_relational.empty:
                raise ValueError("Одна из таблиц пуста или не найдена.")

            stored_chunk_indices, stored_vectors = prepare_vectors_from_df(df_vector)
            if stored_vectors.size == 0:
                raise ValueError("Не найдено валидных эмбедингов.")

            temp_df = df_relational.sort_values(by='chunk_index')
            bm25_chunk_texts = temp_df['chunk_text'].tolist()
            bm25_chunk_ids = temp_df['chunk_index'].tolist()
            
            logging.info("Лемматизация корпуса для BM25...")
            # ИСПОЛЬЗУЕМ НОВУЮ ФУНКЦИЮ С ЛЕММАТИЗАЦИЕЙ
            tokenized_corpus_bm25 = [preprocess_text_for_bm25_with_lemmatization(text) for text in bm25_chunk_texts]
            bm25 = BM25Okapi(tokenized_corpus_bm25)
            
            DOCUMENTS_DATA[doc_name] = {
                "df_relational": df_relational, "df_vector": df_vector, "stored_vectors": stored_vectors,
                "stored_chunk_indices": stored_chunk_indices, "chunk_id_to_array_pos": {chunk_id: i for i, chunk_id in enumerate(stored_chunk_indices)},
                "vector_indices_set": set(stored_chunk_indices), "bm25": bm25, "bm25_chunk_ids": bm25_chunk_ids,
            }
            logging.info(f"[Успех] Документ '{doc_name}' успешно загружен и обработан.")

        except Exception as e:
            logging.critical(f"[КРИТИЧЕСКАЯ ОШИБКА] Не удалось загрузить данные для документа '{doc_name}': {e}", exc_info=True)

    if not DOCUMENTS_DATA:
        logging.critical("\n❌❌❌ Не удалось загрузить НИ ОДНОГО документа. Сервис не может работать. ❌❌❌")
    else:
        logging.info(f"\n✅✅✅ ML-сервис инициализирован. Загружено документов: {len(DOCUMENTS_DATA)}. ✅✅✅")


# --- 6. Flask-сервер (ОБНОВЛЕН) ---
app = Flask(__name__)

@app.route('/process', methods=['POST'])
def process_handler():
    request_data = request.get_json()
    if not request_data or 'message' not in request_data or 'file_name' not in request_data:
        return jsonify({"status": "error", "message": "Отсутствуют ключи 'message' или 'file_name'", "sources": []}), 400

    user_message = request_data['message']
    file_name = request_data['file_name']
    
    logging.info(f"\n[ML-сервис] Получен запрос для файла '{file_name}': '{user_message}'")
    
    doc_data = DOCUMENTS_DATA.get(file_name)
    
    if not doc_data:
        logging.error(f"[ML-сервис] Ошибка: Запрошен неизвестный или незагруженный файл '{file_name}'")
        return jsonify({"status": "error", "message": f"Документ '{file_name}' не найден на сервере.", "sources": []}), 404

    try:
        # ОБНОВЛЕНО: Получаем ответ и источники
        final_response, unique_pages = process_rag_query(user_message, doc_data)
        logging.info(f"[ML-сервис] Ответ сгенерирован. Найдено источников: {len(unique_pages)}.")
        # ОБНОВЛЕНО: Возвращаем и ответ, и источники
        return jsonify({"status": "success", "response": final_response, "sources": unique_pages})
    except Exception as e:
        logging.critical(f"[ML-сервис] КРИТИЧЕСКАЯ ОШИБКА при обработке: {e}", exc_info=True)
        return jsonify({"status": "error", "message": f"Внутренняя ошибка ML-сервиса: {e}", "sources": []}), 500

if __name__ == '__main__':
    initialize_models()
    # Убедитесь, что установили gunicorn для продакшена: pip install gunicorn
    # Запуск в режиме разработки:
    app.run(host='0.0.0.0', port=5001)