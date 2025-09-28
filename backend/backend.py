# web_server.py

import os
from flask import Flask, jsonify, request
from flask_cors import CORS
import requests

# --- 1. Настройки (без изменений) ---
app = Flask(__name__)
CORS(app)
app.json.ensure_ascii = False

RAG_SERVICE_URL = "http://127.0.0.1:5001/process"
DOC_GENERATOR_URL = "http://127.0.0.1:5002/generate-document"

# --- 2. Маршруты API ---

@app.route('/api/generate-document', methods=['POST'])
def generate_document():
    """
    Перенаправляет запрос на генерацию документа в сервис на порту 5002
    """
    try:
        request_data = request.get_json()
        if not request_data or 'task_description' not in request_data:
            return jsonify({
                "status": "error",
                "message": "В теле запроса отсутствуют ключи 'task_description'."
            }), 400

        print(f"[Веб-сервер] Перенаправление запроса на генерацию документа...")

        response = requests.post(DOC_GENERATOR_URL, json=request_data, timeout=300)
        response.raise_for_status()
        response_data = response.json()

        if response_data.get("status") == "success":
            print(f"[Веб-сервер] Документ успешно сгенерирован")
            return jsonify(response_data), 200
        else:
            error_message = response_data.get("message", "Ошибка в сервисе генерации документов")
            print(f"[Веб-сервер] Ошибка сервиса генерации: {error_message}")
            return jsonify(response_data), response.status_code

    except requests.exceptions.RequestException as e:
        print(f"[Веб-сервер] Не удалось подключиться к сервису генерации документов: {e}")
        return jsonify({
            "error": e,
            "status": "error",
            "message": "Сервис генерации документов недоступен."
        }), 503

    except Exception as e:
        print(f"[Веб-сервер] Произошла ошибка: {e}")
        return jsonify({
            "status": "error",
            "message": f"На сервере произошла ошибка: {str(e)}"
        }), 500

@app.route('/api/files', methods=['GET'])
def get_files():
    # Этот эндпоинт уже отдает правильные имена в поле 'db_name',
    # которые мы будем использовать как 'file_name'.
    # Ничего менять не нужно.
    hardcoded_file_list = [
        {
            "db_name": "codex_education",
            "title": "Кодекс Республики Беларусь об образовании",
            "summary": "Кодекс Республики Беларусь об образовании регулирует всю сферу образования в стране",
        },
        {
            "db_name": "constitution",
            "title": "Конституция Республики Беларусь",
            "summary": "Основной Закон Республики Беларусь",
        },
        {
            "db_name": "tax_code",
            "title": "Налоговый кодекс Республики Беларусь",
            "summary": "Налоговый кодекс устанавливает систему налогов, сборов (пошлин), взимаемых в республиканский и местные бюджеты",
        }
    ]
    return jsonify({"status": "success", "files": hardcoded_file_list})

@app.route('/api/message', methods=['POST'])
def handle_message():
    """
    Принимает запрос от пользователя и перенаправляет его в ML-сервис,
    указывая, какой файл использовать.
    """
    request_data = request.get_json()
    # НОВИНКА: Проверяем наличие обоих ключей
    if not request_data or 'message' not in request_data or 'file_name' not in request_data:
        return jsonify({"status": "error", "message": "В теле запроса отсутствуют ключи 'message' или 'file_name'."}), 400

    user_message = request_data['message']
    file_name = request_data['file_name']
    
    if not file_name:
         return jsonify({"status": "error", "message": "Ключ 'file_name' не может быть пустым."}), 400

    print(f"\n[Веб-сервер] Получен запрос для файла '{file_name}': '{user_message}'")

    available_files = [f["db_name"] for f in get_files().get_json()["files"]]
    if file_name not in available_files:
        return jsonify({"status": "error", "message": f"Файл с именем '{file_name}' не найден."}), 404

    print(f"[Веб-сервер] Перенаправление в ML-сервис...")

    try:
        # НОВИНКА: Отправляем оба поля в ML-сервис
        payload = {'message': user_message, 'file_name': file_name}
        response_from_rag = requests.post(RAG_SERVICE_URL, json=payload, timeout=120)
        
        response_from_rag.raise_for_status()
        rag_data = response_from_rag.json()

        if rag_data.get("status") == "success":
            final_response = rag_data.get("response", "Нет ответа от модели.")
            print(f"[Веб-сервер] Получен успешный ответ от ML-сервиса.")
            return jsonify({"status": "success", "message": final_response})
        else:
            # Передаем ошибку от ML-сервиса клиенту
            error_message = rag_data.get("message", "Неизвестная ошибка в ML-сервисе.")
            print(f"[Веб-сервер] ML-сервис вернул ошибку: {error_message}")
            # Используем код ответа от ML-сервиса, если он есть, иначе 500
            status_code = response_from_rag.status_code if response_from_rag.status_code >= 400 else 500
            return jsonify({"status": "error", "message": error_message}), status_code

    except requests.exceptions.RequestException as e:
        print(f"[Веб-сервер] КРИТИЧЕСКАЯ ОШИБКА: Не удалось подключиться к ML-сервису: {e}")
        return jsonify({"status": "error", "message": "Сервис обработки запросов недоступен."}), 503

    except Exception as e:
        print(f"[Веб-сервер] Произошла непредвиденная ошибка: {e}")
        return jsonify({"status": "error", "message": f"На сервере произошла внутренняя ошибка: {e}"}), 500

if __name__ == '__main__':
    print("✅✅✅ Веб-сервер запущен и готов к приему внешних запросов. ✅✅✅\n")
    app.run(host='0.0.0.0', port=5000)