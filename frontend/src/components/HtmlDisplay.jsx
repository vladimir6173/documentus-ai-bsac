// src/components/HtmlDisplay.jsx
import React, { useState, useEffect, useRef } from 'react';

function HtmlDisplay({ docName, highlightLine }) {
    const [htmlContent, setHtmlContent] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const contentRef = useRef(null); // Создаем ref для div-контейнера

    useEffect(() => {
        fetch(`/${docName}.html`)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.text();
            })
            .then(data => {
                const parser = new DOMParser();
                const doc = parser.parseFromString(data, 'text/html');
                setHtmlContent(doc.body.innerHTML);
            })
            .catch(err => {
                console.error("Failed to load HTML:", err);
                setError(err);
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, [docName]);

    // Эффект для выделения после рендеринга
    useEffect(() => {
        if (!isLoading && !error && htmlContent && contentRef.current && highlightLine) {
            // Разделяем innerHTML по строкам
            const lines = contentRef.current.innerHTML.split('\n');

            if (highlightLine > 0 && highlightLine <= lines.length) {
                // ВАЖНО: Это очень хрупкий подход.
                // Если строка содержит открывающие/закрывающие теги,
                // или является частью сложного элемента, простое оборачивание
                // может нарушить DOM.
                lines[highlightLine - 1] = `<span style="background-color: yellow;">${lines[highlightLine - 1]}</span>`;

                // Обновляем innerHTML, что вызовет повторный ре-рендер
                // Это может быть неэффективно и потенциально опасно.
                contentRef.current.innerHTML = lines.join('\n');
            }
        }
    }, [isLoading, error, htmlContent, highlightLine]); // Зависимости

    if (isLoading) {
        return <div>Загрузка контента...</div>;
    }

    if (error) {
        return <div>Ошибка при загрузке контента: {error.message}</div>;
    }

    return (
        <div>
            {/* Прикрепляем ref к div, куда вставляется HTML */}
            <div ref={contentRef} dangerouslySetInnerHTML={{ __html: htmlContent }} />
        </div>
    );
}

export default HtmlDisplay;