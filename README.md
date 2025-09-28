# Documentus AI - Intelligent Document Processing System

## 📋 Project Description

**Documentus AI** is a comprehensive system for working with legal documents that combines RAG (Retrieval-Augmented Generation) capabilities and AI-powered document generation. The system allows users to ask questions about legal documents and automatically generate technical specifications.

## 🏗️ System Architecture

The project is built using a microservices architecture and consists of three main components:

### 1. **Frontend (React + Vite + TailwindCSS)**
- **Port**: 3000 (development)
- **Technologies**: React 19, Vite, TailwindCSS 4, React Router
- **Features**: 
  - Chat interface for document interaction
  - Technical specification generator
  - Document viewing and navigation

### 2. **Backend API Gateway (Flask)**
- **Port**: 5000
- **Technologies**: Flask, Flask-CORS
- **Features**: 
  - Request routing between services
  - Frontend API request handling
  - Available documents list management

### 3. **RAG Service (Python + AI)**
- **Port**: 5001
- **Technologies**: Flask, SentenceTransformers, Google Gemini API
- **Features**: 
  - Document search using RAG
  - Natural language query processing
  - Answer generation based on found information

### 4. **Document Generator Service (Python + AI)**
- **Port**: 5002
- **Technologies**: Flask, Google Gemini API
- **Features**: 
  - Technical specification generation
  - HTML document creation from task descriptions

## 🤖 AI Models and Approaches Used

### **Embedding Models**
- **SentenceTransformers**: `multi-qa-mpnet-base-dot-v1`
  - Multilingual model for creating vector representations of text
  - Optimized for question-answer search
  - Supports Russian language

### **Language Models**
- **Google Gemini 2.5 Flash**: Primary model for answer generation
- **Google Gemini 2.5 Flash Lite**: Model for query expansion

### **Search Algorithms**
- **BM25**: Classical ranking algorithm for text search
- **Hybrid Search**: Combination of BM25 + semantic search
- **Lemmatization**: PyMorphy3 for Russian word processing

### **RAG Pipeline**
1. **Query Expansion**: Generation of 5 query variants through Gemini
2. **Multi-Search**: Search across all query variants
3. **Result Aggregation**: Combining results from different queries
4. **Re-ranking**: Semantic ranking of candidates
5. **Context Assembly**: Including parent and child chunks
6. **Answer Generation**: Creating final answer with source citations

## 📊 Database

### **MySQL Structure**
- **Vector Index Tables**: `vector_index_{doc_name}`
  - Storage of document embeddings
  - Chunk indices and their relationships
- **Relational Tables**: `relational_chunks_{doc_name}`
  - Text content of chunks
  - Page and index information

### **Documents in System**
1. **Education Code of the Republic of Belarus** (`codex_education`)
2. **Constitution of the Republic of Belarus** (`constitution`)
3. **Tax Code of the Republic of Belarus** (`tax_code`)

## 🚀 Installation and Setup

### **Requirements**
- Python 3.8+
- Node.js 18+
- MySQL 8.0+
- Google Gemini API key

### **Backend Installation**
```bash
cd backend
pip install -r requirements.txt
```

### **Frontend Installation**
```bash
cd frontend
npm install
```

### **Environment Variables Setup**
In `rag_service.py` and `doc_generator.py` files, specify:
- `GEMINI_API_KEY`: Your Google Gemini API key
- `db_password`: MySQL password (if required)

### **Service Launch**

1. **RAG Service**:
```bash
cd backend
python rag_service.py
```

2. **Document Generator**:
```bash
cd backend
python doc_generator.py
```

3. **API Gateway**:
```bash
cd backend
python backend.py
```

4. **Frontend**:
```bash
cd frontend
npm run dev
```

## 🔧 API Endpoints

### **Main API (port 5000)**

#### `POST /api/message`
Send message for document search
```json
{
  "message": "What is an applicant?",
  "file_name": "codex_education"
}
```

#### `POST /api/generate-document`
Generate technical specification
```json
{
  "task_description": "Technical specification for house construction"
}
```

#### `GET /api/files`
Get list of available documents

### **RAG Service (port 5001)**

#### `POST /process`
Process RAG requests
```json
{
  "message": "User question",
  "file_name": "document_name"
}
```

### **Document Generator (port 5002)**

#### `POST /generate-document`
Generate HTML document
```json
{
  "task_description": "Task description"
}
```

## 🎯 Key Features

### **1. Intelligent Document Search**
- Natural language queries in Russian
- Automatic query expansion
- Hybrid search (BM25 + semantic)
- Source citations with page numbers

### **2. Technical Specification Generation**
- Automatic TZ creation from brief descriptions
- Structured HTML output
- Compliance with GOST and SNiP standards
- Detailed sections (materials, timelines, budget)

### **3. Web Interface**
- Modern design with TailwindCSS
- Responsive layout
- Chat interface for document work
- Forms for document generation

## 🔍 Technical Features

### **Text Processing**
- Russian word lemmatization via PyMorphy3
- Tokenization through NLTK
- Text preprocessing for BM25

### **Vector Search**
- Embeddings via SentenceTransformers
- Cosine similarity for ranking
- Context assembly with parent/child chunks

### **Security**
- CORS settings for cross-domain requests
- Input data validation
- Error handling and logging

## 📈 Performance

- **BM25 Top N**: 10 candidates per query
- **Vector Top K**: 5 best results after re-ranking
- **Timeouts**: 120 sec for RAG, 300 sec for document generation
- **Parallel Processing**: Multi-search across expanded queries

## 🛠️ Development

### **Project Structure**
```
documentus-ai-bsac/
├── backend/
│   ├── backend.py          # API Gateway
│   ├── rag_service.py      # RAG Service
│   └── doc_generator.py    # Document Generator
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Application pages
│   │   └── api/           # API client
│   └── public/            # Static files
└── README.md
```

### **Logging**
All services use structured logging with processing stage indicators and timestamps.

## 🔮 Extension Possibilities

- Adding new document types
- Integration with other language models
- Improving ranking algorithms
- Adding user profiles
- Exporting documents to various formats

## 📞 Support

For questions and suggestions, create Issues in the project repository.

---

**Documentus AI** — a modern solution for working with legal documents, combining cutting-edge artificial intelligence technologies with a user-friendly interface.







# Documentus AI - Система интеллектуальной работы с документами

## 📋 Описание проекта

**Documentus AI** — это комплексная система для работы с юридическими документами, которая объединяет возможности RAG (Retrieval-Augmented Generation) и генерации документов на основе искусственного интеллекта. Система позволяет пользователям задавать вопросы по правовым документам и автоматически генерировать технические задания.

## 🏗️ Архитектура системы

Проект построен по микросервисной архитектуре и состоит из трех основных компонентов:

### 1. **Frontend (React + Vite + TailwindCSS)**
- **Порт**: 3000 (разработка)
- **Технологии**: React 19, Vite, TailwindCSS 4, React Router
- **Функции**: 
  - Интерфейс для чата с документами
  - Генератор технических заданий
  - Просмотр и навигация по документам

### 2. **Backend API Gateway (Flask)**
- **Порт**: 5000
- **Технологии**: Flask, Flask-CORS
- **Функции**: 
  - Маршрутизация запросов между сервисами
  - Обработка API запросов от фронтенда
  - Управление списком доступных документов

### 3. **RAG Service (Python + AI)**
- **Порт**: 5001
- **Технологии**: Flask, SentenceTransformers, Google Gemini API
- **Функции**: 
  - Поиск по документам с использованием RAG
  - Обработка естественно-языковых запросов
  - Генерация ответов на основе найденной информации

### 4. **Document Generator Service (Python + AI)**
- **Порт**: 5002
- **Технологии**: Flask, Google Gemini API
- **Функции**: 
  - Генерация технических заданий
  - Создание HTML-документов по описанию задачи

## 🤖 Используемые AI модели и подходы

### **Модели для эмбеддингов**
- **SentenceTransformers**: `multi-qa-mpnet-base-dot-v1`
  - Многоязычная модель для создания векторных представлений текста
  - Оптимизирована для поиска по вопросам и ответам
  - Поддерживает русский язык

### **Языковые модели**
- **Google Gemini 2.5 Flash**: Основная модель для генерации ответов
- **Google Gemini 2.5 Flash Lite**: Модель для расширения запросов

### **Алгоритмы поиска**
- **BM25**: Классический алгоритм ранжирования для текстового поиска
- **Гибридный поиск**: Комбинация BM25 + семантический поиск
- **Лемматизация**: PyMorphy3 для обработки русских слов

### **RAG Pipeline**
1. **Расширение запроса**: Генерация 5 вариантов запроса через Gemini
2. **Мультипоиск**: Поиск по всем вариантам запроса
3. **Агрегация результатов**: Объединение результатов от разных запросов
4. **Переранжирование**: Семантическое ранжирование кандидатов
5. **Контекстная сборка**: Включение родительских и дочерних чанков
6. **Генерация ответа**: Создание финального ответа с указанием источников

## 📊 База данных

### **MySQL структура**
- **Таблицы векторных индексов**: `vector_index_{doc_name}`
  - Хранение эмбедингов документов
  - Индексы чанков и их связи
- **Реляционные таблицы**: `relational_chunks_{doc_name}`
  - Текстовое содержимое чанков
  - Информация о страницах и индексах

### **Документы в системе**
1. **Кодекс Республики Беларусь об образовании** (`codex_education`)
2. **Конституция Республики Беларусь** (`constitution`)
3. **Налоговый кодекс Республики Беларусь** (`tax_code`)

## 🚀 Установка и запуск

### **Требования**
- Python 3.8+
- Node.js 18+
- MySQL 8.0+
- Google Gemini API ключ

### **Backend установка**
```bash
cd backend
pip install -r requirements.txt
```

### **Frontend установка**
```bash
cd frontend
npm install
```

### **Настройка переменных окружения**
В файлах `rag_service.py` и `doc_generator.py` укажите:
- `GEMINI_API_KEY`: Ваш ключ Google Gemini API
- `db_password`: Пароль MySQL (если требуется)

### **Запуск сервисов**

1. **RAG Service**:
```bash
cd backend
python rag_service.py
```

2. **Document Generator**:
```bash
cd backend
python doc_generator.py
```

3. **API Gateway**:
```bash
cd backend
python backend.py
```

4. **Frontend**:
```bash
cd frontend
npm run dev
```

## 🔧 API Endpoints

### **Основной API (порт 5000)**

#### `POST /api/message`
Отправка сообщения для поиска в документах
```json
{
  "message": "Что такое абитуриент?",
  "file_name": "codex_education"
}
```

#### `POST /api/generate-document`
Генерация технического задания
```json
{
  "task_description": "ТЗ для строительства дома"
}
```

#### `GET /api/files`
Получение списка доступных документов

### **RAG Service (порт 5001)**

#### `POST /process`
Обработка RAG запросов
```json
{
  "message": "Вопрос пользователя",
  "file_name": "название_документа"
}
```

### **Document Generator (порт 5002)**

#### `POST /generate-document`
Генерация HTML документа
```json
{
  "task_description": "Описание задачи"
}
```

## 🎯 Основные функции

### **1. Интеллектуальный поиск по документам**
- Естественно-языковые запросы на русском языке
- Автоматическое расширение запросов
- Гибридный поиск (BM25 + семантический)
- Указание источников с номерами страниц

### **2. Генерация технических заданий**
- Автоматическое создание ТЗ по краткому описанию
- Структурированный HTML вывод
- Соответствие стандартам ГОСТ и СНиП
- Детализированные разделы (материалы, сроки, бюджет)

### **3. Веб-интерфейс**
- Современный дизайн с TailwindCSS
- Адаптивная верстка
- Чат-интерфейс для работы с документами
- Формы для генерации документов

## 🔍 Технические особенности

### **Обработка текста**
- Лемматизация русских слов через PyMorphy3
- Токенизация через NLTK
- Предобработка текста для BM25

### **Векторный поиск**
- Эмбединги через SentenceTransformers
- Косинусное сходство для ранжирования
- Контекстная сборка с родительскими/дочерними чанками

### **Безопасность**
- CORS настройки для кросс-доменных запросов
- Валидация входных данных
- Обработка ошибок и логирование

## 📈 Производительность

- **BM25 Top N**: 10 кандидатов на запрос
- **Vector Top K**: 5 лучших результатов после переранжирования
- **Таймауты**: 120 сек для RAG, 300 сек для генерации документов
- **Параллельная обработка**: Мультипоиск по расширенным запросам

## 🛠️ Разработка

### **Структура проекта**
```
documentus-ai-bsac/
├── backend/
│   ├── backend.py          # API Gateway
│   ├── rag_service.py      # RAG Service
│   └── doc_generator.py    # Document Generator
├── frontend/
│   ├── src/
│   │   ├── components/     # React компоненты
│   │   ├── pages/         # Страницы приложения
│   │   └── api/           # API клиент
│   └── public/            # Статические файлы
└── README.md
```

### **Логирование**
Все сервисы используют структурированное логирование с указанием этапов обработки и временных меток.

## 🔮 Возможности расширения

- Добавление новых типов документов
- Интеграция с другими языковыми моделями
- Улучшение алгоритмов ранжирования
- Добавление пользовательских профилей
- Экспорт документов в различные форматы

## 📞 Поддержка

Для вопросов и предложений создавайте Issues в репозитории проекта.

---

**Documentus AI** — современное решение для работы с юридическими документами, объединяющее передовые технологии искусственного интеллекта и удобный пользовательский интерфейс.
