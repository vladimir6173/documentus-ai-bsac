// src/components/Docs.jsx (или где у вас компонент Docs)
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import documentsData from '../data/docs.json'; // Путь к вашему файлу docs.json
import { DOCS_ARR } from '../constants/constants';

const Docs = () => {
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    // В реальном приложении здесь был бы запрос к API, но для статических данных просто загружаем файл
    setDocuments(documentsData);
  }, []);

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">Документы</h2>

      {DOCS_ARR.length === 0 ? (
        <p className="text-center text-gray-600">Документы не найдены.</p>
      ) : (
        <ul className="bg-white shadow-lg rounded-lg divide-y divide-gray-200">
          {DOCS_ARR.map((doc, id) => (
            <li key={`${id}-doc-list`} className="p-5 hover:bg-gray-50 transition duration-150 ease-in-out">
              <Link to={`/docs/${doc.db_name}/0`} className="block">
                <h3 className="text-xl font-semibold text-blue-700 hover:text-blue-800">{doc.title}</h3>
                <p className="text-gray-600 mt-1 text-sm">{doc.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Docs;
