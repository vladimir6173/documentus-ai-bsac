// src/components/ChatMessages.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { getChatMessages, sendMessage } from '../api/api';

const ChatMessages = () => {
  const { id: chatId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const data = await getChatMessages(chatId);
      setMessages(data);
    } catch (err) {
      setError('Не удалось загрузить сообщения.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim()) return;
    try {
      const sentMessage = await sendMessage(chatId, newMessageText);
      setMessages([...messages, sentMessage]);
      setNewMessageText('');
    } catch (err) {
      setError('Не удалось отправить сообщение.');
      console.error(err);
    }
  };

  if (loading) return <div className="text-center p-4">Загрузка сообщений...</div>;
  if (error) return <div className="text-center p-4 text-red-500">{error}</div>;

  return (
    <div className="container mx-auto p-4 max-w-xl flex flex-col h-screen">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Чат #{chatId}</h2>

      <div className="flex-1 bg-white shadow-md rounded-lg p-4 overflow-y-auto mb-4">
        {messages.length === 0 ? (
          <p className="text-center text-gray-600">В этом чате пока нет сообщений.</p>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div key={message.id} className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-200 rounded-full flex items-center justify-center text-blue-800 font-semibold text-sm">
                  U
                </div> {/* Placeholder for user avatar/initial */}
                <div className="flex-1 bg-gray-100 rounded-xl p-3 shadow-sm">
                  <p className="text-gray-800">{message.text}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(message.timecreated * 1000).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <form onSubmit={handleSendMessage} className="bg-white shadow-md rounded-lg p-4 flex items-center">
        <input
          type="text"
          value={newMessageText}
          onChange={(e) => setNewMessageText(e.target.value)}
          placeholder="Введите ваше сообщение..."
          className="flex-1 p-3 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-r-md transition duration-300"
        >
          Отправить
        </button>
      </form>
    </div>
  );
};

export default ChatMessages;