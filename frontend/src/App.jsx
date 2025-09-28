// src/App.jsx
import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ChatList from './components/ChatList';
import ChatMessages from './components/ChatMessages';
import Docs from './components/Docs';
import DocDetail from './components/DocDetail';
import ChatAsk from './pages/ChatAsk';
import Nav from './components/Nav';
import ChatGenerate from './pages/ChatGenerate';
import Home from './pages/Home';
import { getFiles } from './api/api';

function App() {

	useEffect(() => {
		const fetchData = async () => {

			const data = await fetch('https://bf617308537e.ngrok-free.app/api/files', {
				method: 'GET',
				headers: {
					'ngrok-skip-browser-warning': 'true' // Можно использовать любое значение, например '69420'
				}
			})
				.then(response => response.json())
				.then((data) => {
					console.log(data)
				})
				.catch(error => console.error('Ошибка:', error));
		};


		fetchData();
	}, []);

	return (
		<div className='min-h-screen'>
			<Nav />
			<Routes>
				<Route path="/" element={<Home />} />
				<Route path="/chats" element={<ChatList />} />
				<Route path="/chats/:id" element={<ChatMessages />} /> {/* Маршрут для сообщений конкретного чата */}
				<Route path="/docs" element={<Docs />} />
				<Route path="/docs/:id/:scrollnumber" element={<DocDetail/>} />
				<Route path="/chats/ask/:id" element={<ChatAsk />} />
				<Route path="/chats/generate/:id" element={<ChatGenerate />} />
			</Routes>
		</div>
	);
}

export default App;
