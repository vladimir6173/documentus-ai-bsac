import { Link } from 'react-router-dom';
import { DOCS_ARR, GENERATE_DOCS_TYPES } from '../constants/constants';
import FormatedMessage from '../components/FormatedMessage';

export default function Home() {

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center py-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-6 text-center">Добро пожаловать к AI-ассистенту Документус!</h1>
      <p className="text-lg text-gray-600 mb-10 text-center">Начните работу, выбрав необходимый раздел:</p>

      {/* Секция для вопросов */}
      <div className="bg-white p-8 rounded-lg shadow-lg mb-8 w-11/12 md:w-3/4 lg:w-2/3 max-w-2xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Вопросы по документам</h2>
        <p className="text-md text-gray-700 mb-6 text-center">Выберите документ, чтобы задать по нему вопрос:</p>
        <div className="flex flex-col space-y-4 items-center">
          {
            DOCS_ARR.map((doc, id) => 
              <Link key={`${id}-doc-buttont`} to={`/chats/ask/${doc.db_name}`} className="px-8 py-4 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition duration-300 w-full md:w-3/4 lg:w-2/3 text-center text-lg font-semibold">
                {doc.title}
              </Link>
            )
          }
        </div>
      </div>

      {/* Секция для генерации */}
      <div className="bg-white p-8 rounded-lg shadow-lg w-11/12 md:w-3/4 lg:w-2/3 max-w-2xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Создание документа</h2>
        <p className="text-md text-gray-700 mb-6 text-center">Документус может помочь вам в создании документов</p>
        <div className="flex flex-col space-y-4 items-center">
          {
            GENERATE_DOCS_TYPES.map((docType, id) => 
              <Link key={`${id}-docs-types`} to={`/chats/generate/${docType.db_name}`} className={`px-8 py-4 ${docType.bgColor} hover:${docType.bgColorHover} text-white rounded-lg shadow-md transition duration-300 w-full md:w-3/4 lg:w-2/3 text-center text-lg font-semibold`}>
                {docType.title}
              </Link>
            )
          }

          {/* <Link to="/chats/generate/protocol" className="px-8 py-4 bg-teal-600 text-white rounded-lg shadow-md hover:bg-teal-700 transition duration-300 w-full md:w-3/4 lg:w-2/3 text-center text-lg font-semibold">
            Протокол согласования
          </Link> */}
        </div>
      </div>
    </div>
  );
}
