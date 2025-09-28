import React, { useState } from 'react';
import { saveAs } from 'file-saver'; // Импортируем saveAs из file-saver

function DocumentGeneratorForm() {
  const [taskDescription, setTaskDescription] = useState('');
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResponse(null);
    setError(null);

    try {
      const res = await fetch('https://bf617308537e.ngrok-free.app/api/generate-document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ task_description: taskDescription }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      setResponse(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (response && response.html) {
      // Создаем Blob с HTML-содержимым
      // Заголовок 'application/msword' или 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      // подсказывает браузеру, что это документ Word.
      // Важно: это не полноценная конвертация, а скорее "упаковка" HTML в файл,
      // который Word попытается открыть. Форматирование может отличаться.
      const htmlContent = response.html;

      // Добавляем мета-теги для корректного отображения в Word (базовый уровень)
      const fullHtml = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
          <head>
            <meta charset='utf-8'>
            <title>Документ</title>
            <!-- Здесь можно добавить стили для Word, если необходимо -->
            <style>
              body { font-family: 'Times New Roman', serif; font-size: 12pt; }
              h1 { text-align: center; font-size: 24pt; }
              h2 { text-align: center; font-size: 18pt; }
              h3 { font-size: 14pt; }
              p { margin-bottom: 8pt; line-height: 1.5; }
              ol, ul { margin-left: 20pt; margin-bottom: 8pt; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 8pt; }
              th, td { border: 1px solid black; padding: 8pt; text-align: left; }
            </style>
          </head>
          <body>
            ${htmlContent}
          </body>
        </html>
      `;

      const blob = new Blob([fullHtml], {
        type: 'application/msword;charset=utf-8', // Тип для doc
        // Для docx можно попробовать 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      });

      // Используем file-saver для скачивания файла
      saveAs(blob, 'Техническое_задание.doc');
    }
  };

  return (
    <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Генератор Документов
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="task-description" className="sr-only">
                Описание задачи
              </label>
              <textarea
                id="task-description"
                name="task-description"
                rows="4"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Напишите описание задачи, например: 'напиши ТЗ для строительства дома в Сибирском лесу'"
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? (
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : null}
              {loading ? 'Отправка...' : 'Сгенерировать документ'}
            </button>
          </div>
        </form>

        {response && response.status === 'success' && (
            <button
              onClick={handleDownload}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Скачать документ (.doc)
            </button>
        )}

        {error && (
          <div className="mt-8 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
            <h3 className="text-lg font-medium">Ошибка:</h3>
            <p className="text-sm">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default DocumentGeneratorForm;