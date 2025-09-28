# doc_generator.py

# --- 1. Импорты ---
import os
import google.generativeai as genai
from google.generativeai.types import GenerationConfig
from flask import Flask, jsonify, request
from flask_cors import CORS
import logging

# --- Настройка логирования ---
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# --- Установка переменных окружения ---
os.environ["PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION"] = "python"

# --- 2. Глобальные настройки и переменные ---
GEMINI_API_KEY = 'GEMENI API'
gemini_model = None

# --- 3. Функции генерации документа ---

def create_generation_prompt(task_description: str) -> str:
    """
    Создает мощный промпт для генерации полноценного ТЗ с нуля.
    """
    logging.info("[1/3] Формирование промпта для генерации ТЗ...")
    
    # Это "сердце" новой логики. Промпт-инструкция для ИИ.
    prompt = f"""
Ты — высококвалифицированный инженер-проектировщик, эксперт в составлении технических заданий (ТЗ) по стандартам ГОСТ и СНиП.
Твоя задача — на основе краткого запроса пользователя сгенерировать полное, детализированное и профессионально оформленное Техническое задание в формате HTML.

ОСНОВНЫЕ ТРЕБОВАНИЯ К ГЕНЕРАЦИИ:
1.  **Автономность:** Самостоятельно придумай и заполни все необходимые детали (размеры, материалы, сроки, бюджет, количество персонала и т.д.). Данные должны быть реалистичными и соответствовать теме запроса.
2.  **Структура:** Строго следуй предложенной структуре документа. Используй заголовки `<h2>` для разделов и `<h3>` для подразделов.
3.  **Форматирование:** Активно используй таблицы (`<table>`), маркированные списки (`<ul><li>`) и нумерованные списки (`<ol><li>`) для наглядного представления информации.
4.  **Стиль:** Документ должен быть написан официальным, техническим языком.
5.  **Вывод:** Верни ТОЛЬКО чистый HTML-код. Без комментариев, объяснений и обрамления в ```html.

ЗАПРОС ПОЛЬЗОВАТЕЛЯ:
"{task_description}"

СТРУКТУРА ТЕХНИЧЕСКОГО ЗАДАНИЯ ДЛЯ ГЕНЕРАЦИИ:

<h1 style="text-align:center;">Техническое задание</h1>
<h2 style="text-align:center;">на {task_description}</h2>

<h2>1. Общие положения</h2>
    <p>Полное наименование объекта, адрес, информация о Заказчике и Исполнителе (придумай реалистичные данные).</p>

<h2>2. Назначение и цели проекта</h2>
    <p>Подробно опиши цели создания объекта, какие задачи он должен решать.</p>

<h2>3. Требования к объекту</h2>
    <h3>3.1. Архитектурно-планировочные решения</h3>
        <p>Габариты, этажность, планировка, требования к фасаду, окнам, дверям.</p>
    <h3>3.2. Конструктивные решения</h3>
        <p>Тип фундамента, материал несущих стен, перекрытий, кровли. Опиши нагрузки.</p>
    <h3>3.3. Инженерные системы</h3>
        <ul>
            <li>Электроснабжение (мощность, тип проводки).</li>
            <li>Водоснабжение и канализация (точки подключения, материалы труб).</li>
            <li>Отопление и вентиляция (тип системы, мощность).</li>
        </ul>
    <h3>3.4. Требования к материалам</h3>
        <p>Укажи конкретные типы материалов (например, "Газобетонный блок D500", "Металлочерепица Grand Line") и их соответствие ГОСТ.</p>

<h2>4. Состав и содержание работ (Этапы)</h2>
    <p>Представь этапы в виде таблицы со столбцами: "№", "Наименование этапа", "Содержание работ", "Сроки выполнения".</p>
    <!-- Пример таблицы, которую ты должен сгенерировать -->
    <table border="1" style="width:100%; border-collapse: collapse;">
        <tr><th>№</th><th>Наименование этапа</th><th>Содержание работ</th><th>Сроки выполнения</th></tr>
        <tr><td>1</td><td>Подготовительный этап</td><td>...</td><td>...</td></tr>
        <tr><td>2</td><td>Строительство фундамента</td><td>...</td><td>...</td></tr>
    </table>

<h2>5. Требования к персоналу и технике</h2>
    <p>Оцени и укажи необходимое количество и квалификацию персонала (например, "Бригада из 5 строителей, 1 прораб, 1 электрик"). Укажи необходимую строительную технику.</p>
    
<h2>6. Финансовые условия</h2>
    <p>Сгенерируй примерную смету и общую стоимость проекта. Опиши порядок оплаты (например, "50% предоплата, 50% по факту приемки").</p>

<h2>7. Порядок сдачи-приемки работ</h2>
    <p>Опиши критерии приемки, состав приемочной комиссии, какие документы подписываются.</p>

<h2>8. Требования к документации</h2>
    <p>Перечисли состав исполнительной документации, которую должен предоставить Исполнитель (акты, сертификаты, чертежи).</p>
"""
    logging.info("[1/3] Промпт успешно сформирован.")
    return prompt


def call_gemini_api(prompt: str) -> str:
    """
    Вызывает API Gemini для генерации HTML.
    """
    logging.info("[2/3] Вызов Gemini API для генерации документа...")
    try:
        response = gemini_model.generate_content(
            prompt,
            generation_config=GenerationConfig(
                temperature=0.7  # Немного повысим креативность для генерации
            )
        )
        if not response.text:
            raise ValueError("Пустой ответ от Gemini API")
        
        clean_html = response.text.replace("```html", "").replace("```", "").strip()
        logging.info("[2/3] Ответ от Gemini API успешно получен.")
        return clean_html
    except Exception as e:
        logging.error(f"[2/3] Ошибка при вызове Gemini API: {e}")
        raise Exception(f"Ошибка при вызове Gemini API: {e}")

# --- 4. Инициализация ---
def initialize_models():
    """
    Инициализирует модель Gemini.
    """
    global gemini_model
    try:
        logging.info("Настройка Gemini API...")
        genai.configure(api_key=GEMINI_API_KEY)
        gemini_model = genai.GenerativeModel('gemini-2.5-flash')
        logging.info("Gemini API успешно сконфигурирован.")
    except Exception as e:
        logging.critical(f"КРИТИЧЕСКАЯ ОШИБКА при настройке Gemini API: {e}", exc_info=True)
        raise

# --- 5. Flask-сервер ---
app = Flask(__name__)
CORS(app)
app.json.ensure_ascii = False

@app.route('/generate-document', methods=['POST'])
def generate_document():
    """
    Принимает JSON с кратким описанием задачи и генерирует полное ТЗ.
    Ожидаемый формат запроса:
    {
        "task_description": "<Описание задачи, например, 'ТЗ для строительства пристройки'>"
    }
    """
    logging.info("[Doc-Generator] Получен запрос на генерацию документа")
    try:
        request_data = request.get_json()
        
        if not request_data or 'task_description' not in request_data:
            return jsonify({"status": "error", "message": "В теле запроса отсутствует ключ 'task_description'."}), 400

        task_description = request_data['task_description']
        if not task_description:
            return jsonify({"status": "error", "message": "Описание задачи не может быть пустым."}), 400

        logging.info("[3/3] Генерация документа...")
        prompt = create_generation_prompt(task_description)
        generated_html = call_gemini_api(prompt)

        logging.info("[Doc-Generator] Документ успешно сгенерирован")
        return jsonify({"status": "success", "html": generated_html}), 200

    except Exception as e:
        logging.critical(f"[Doc-Generator] КРИТИЧЕСКАЯ ОШИБКА: {e}", exc_info=True)
        return jsonify({"status": "error", "message": f"На сервере произошла ошибка: {str(e)}"}), 500

if __name__ == '__main__':
    initialize_models()
    logging.info("✅✅✅ Сервер генерации документов запущен на порту 5002 ✅✅✅")
    app.run(host='0.0.0.0', port=5002)