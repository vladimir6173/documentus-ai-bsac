import { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { sendMessage } from '../api/api';
import { Loader } from 'lucide-react';
import LoaderCustom from '../components/Loader';
import FormatedMessage from '../components/FormatedMessage';
import { DOCS_ARR } from '../constants/constants';

function ChatAsk() {
  const { id } = useParams();
  const result = DOCS_ARR.find((doc) => doc.db_name === id)
  const docName = result.title
  console.log('result', result);

  const re = 'Абитуриент – это лицо [стр. 3500], которое обратилось за получением образования в учреждение образования [стр. 2297].'


  const [scrollNumber, setScrollNumber] = useState()

  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false); // Новое состояние для отслеживания загрузки
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (inputValue.trim() === '' || isLoading) return; // Блокируем отправку, если isLoading true

    setIsLoading(true); // Устанавливаем isLoading в true перед отправкой запроса

    // Пользовательское сообщение
    const userMessage = {
      id: `${messages.length + 1}-user-message`,
      message: inputValue,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInputValue('');

    try {
      const messageWithDoc = {
        message: userMessage.message,
        file_name: id
      }
      const botResponse = await sendMessage(messageWithDoc);

      console.log('botResponse', botResponse);
      const formatedBotResponse = {}

      const botMessage = {
        ...botResponse,
        id: `${messages.length + 2}-bot-message`,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      console.log('botMessage', botMessage);

      setMessages((prevMessages) => [...prevMessages, botMessage]);
    } catch (error) {
      console.error('Ошибка при отправке сообщения:', error);
      // Опционально: можно добавить сообщение об ошибке в чат
    } finally {
      setIsLoading(false); // Устанавливаем isLoading в false после получения ответа (или ошибки)
    }
  };

  return (
    <div className="flex flex-col h-[89vh] bg-gray-900">
      {/* Шапка чата */}
      <header className="bg-blue-800 p-4 text-white shadow-md flex justify-between items-center">
        <h1 className="text-xl font-semibold">Чат:{` ${docName}`}</h1>
        {/* Можно добавить иконки или другие элементы, если нужно */}
      </header>

      {/* Область сообщений */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 md:p-6 lg:p-8">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[70%] md:max-w-[60%] lg:max-w-[50%] p-3 rounded-lg shadow-md ${message.sender === 'user'
                  ? 'bg-blue-500 text-white rounded-br-none'
                  : 'bg-gray-700 text-gray-100 rounded-bl-none'
                }`}
            >
              <FormatedMessage message={message.message} />
              <span
                className={`text-xs mt-1 block ${message.sender === 'user' ? 'text-blue-200' : 'text-gray-400'
                  }`}
              >
                {message.timestamp}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-[70%] md:max-w-[60%] lg:max-w-[50%] p-3 rounded-lg shadow-md bg-gray-700 text-gray-100 rounded-bl-none">
              <div className="flex items-center space-x-2">
                <LoaderCustom/>
                <p className="text-sm">Документус ищет...</p>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Форма для ввода сообщения */}
      <form onSubmit={handleSendMessage} className="bg-gray-800 p-4 shadow-lg flex items-center">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Сообщение..."
          className="flex-1 p-3 border min-w-32 border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-gray-100"
          disabled={isLoading} // Блокируем поле ввода
        />
        <button
          type="submit"
          className={`ml-3 px-6 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
            isLoading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
          disabled={isLoading} // Блокируем кнопку
        >
          {isLoading ? 'Отправка...' : 'Отправить'}
        </button>
      </form>
    </div>
  );
}

export default ChatAsk;
