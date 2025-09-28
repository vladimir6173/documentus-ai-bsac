import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Nav() {
    const [isOpen, setIsOpen] = useState(false); // Состояние для бургер-меню
    

    return (
        <nav className="bg-indigo-600 p-4 shadow-md h-18 flex items-center ">
            <div className="container mx-auto flex justify-between items-center">
                {/* Логотип или название сайта (можно добавить Link) */}
                <Link to="/" className="text-white text-2xl font-bold lg:hidden">
                    My App
                </Link>

                {/* Кнопка бургер-меню - видна только на мобильных (меньше md) */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="text-white lg:hidden focus:outline-none focus:ring-2 focus:ring-blue-400 p-2 rounded-md"
                    aria-label="Toggle navigation"
                >
                    <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        {isOpen ? (
                            // Иконка "X" когда меню открыто
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M6 18L18 6M6 6l12 12"
                            />
                        ) : (
                            // Иконка бургер-меню когда меню закрыто
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M4 6h16M4 12h16M4 18h16"
                            />
                        )}
                    </svg>
                </button>

                {/* Навигационные ссылки - скрыты на мобильных, пока меню не открыто */}
                <ul
                    className={`
                        ${isOpen ? 'block' : 'hidden'}
                        lg:flex lg:justify-center lg:space-x-8 lg:items-center
                        absolute lg:static top-16 left-0 w-full lg:w-auto
                        bg-gray-800 lg:bg-transparent
                        p-4 lg:p-0
                        flex flex-col lg:flex-row space-y-4 lg:space-y-0
                        items-center
                        justify-center
                        transition-all duration-300 ease-in-out
                        z-10
                    `}
                >
                    <li>
                        <Link
                            to="/"
                            className="block text-white hover:text-blue-400 text-lg font-medium transition duration-200 py-2 lg:py-0"
                            onClick={() => setIsOpen(false)} // Закрыть меню при клике
                        >
                            Главная
                        </Link>
                    </li>
                    <li>
                        <Link
                            to="/docs"
                            className="block text-white hover:text-blue-400 text-lg font-medium transition duration-200 py-2 lg:py-0"
                            onClick={() => setIsOpen(false)}
                        >
                            Документы
                        </Link>
                    </li>
                </ul>
            </div>
        </nav>
    );
}