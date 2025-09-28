import React, { useState, useEffect } from 'react';

// Устанавливаем начальные значения для формы
const initialFormData = {
    ourCompany: `ООО «Ромашка»
ИНН/КПП 7726894847/772601001, ОГРН 3087726385621
Адрес: 770052, Москва г, ул Ленина, д.
3А
р/счет 407028100000000625 в ПАО Сбербанк БИК 044525225
Тел. +7(495) 684-56-10` /* [cite: 1, 2] */,
    clientAddress: `Генеральному директору ООО «Автопарк»
Козлову Льву Ивановичу` /* [cite: 2] */,
    proposalText: `ООО «Ромашка» на выгодных условиях осуществляет ремонт и обслуживание авто и спец техники.
Наша компания обладает профессиональным оборудованием, инструментом для качественного выполнения работ в кратчайшие сроки.
Мы ценим время клиентов и готовы взять на себя поиск всех запчастей по выгодным ценам для ремонта техники.` /* [cite: 2, 3, 4] */,
    signer: 'Генеральный директор ООО «Ромашка» Сидоров А.А.',
};

/**
 * Определяет, нужно ли выравнивать текст по ширине (justify).
 * @param {string} text - Входной текст.
 * @param {number} lineLength - Максимальная длина строки.
 * @returns {Array<{text: string, justify: boolean}>}
 */
const shouldJustifyText = (text, lineLength = 75) => {
    const lines = text.split('\n');
    return lines.map(line => {
        if (line.length === 0) return { text: line, justify: false };

        const isListItem = /^[•\d\-].*/.test(line.trim());
        const hasTab = line.includes('    ');
        const isShortLine = line.length < lineLength * 0.75;

        return {
            text: line,
            justify: !isListItem && !hasTab 
 && !isShortLine /* [cite: 7, 8] */
        };
    });
};

/**
 * Обрабатывает текстовые поля для вывода в Word.
 * @param {string} text - Входной текст.
 * @returns {string} HTML-разметка для Word.
 */
function processTextForWord(text) {
    const processedLines = shouldJustifyText(text);
    let wordHTML = '';

    processedLines.forEach(line => {
        if (line.text.trim() === '') {
            wordHTML += '<br>';
        } else {
            const align = line.justify ? 'justify' : 'left';
            const lineText = line.text.replace(/    /g, '&nbsp;&nbsp;&nbsp;&nbsp;');
            wordHTML += `<p style="text-align: ${align}; margin: 0; padding: 0; text-indent: 0;">${lineText}</p>`;
        }
    });
    return wordHTML;
}

// Компонент генератора коммерческого предложения
function FormCommercialOffer() {
    const [formData, setFormData] = useState(initialFormData);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [id]: value,
        }));
    };

    /**
     * Обработка клавиши Tab в textarea.
     */
    const handleTabKey = (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const textarea = e.target;
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const newValue = textarea.value.substring(0, start) + '    ' + textarea.value.substring(end);
            
            setFormData(prev => ({
                ...prev,
                [textarea.id]: newValue
            }));

            setTimeout(() => {
                textarea.selectionStart = textarea.selectionEnd = start + 4;
            }, 0);
        }
    };

    // Привязываем обработчик Tab ко всем textarea после рендера
    useEffect(() => {
        const textareas = document.querySelectorAll('textarea');
        textareas.forEach(textarea => {
            textarea.removeEventListener('keydown', handleTabKey);
            textarea.addEventListener('keydown', handleTabKey);
        });

        return () => {
            textareas.forEach(textarea => {
                textarea.removeEventListener('keydown', handleTabKey);
            });
        };
    }, [formData.ourCompany, formData.clientAddress, formData.proposalText]);

    /**
     * Сброс формы.
     */
    const resetForm = () => {
        if (window.confirm('Вы уверены, что хотите сбросить все поля?')) {
            setFormData(initialFormData);
        }
    };

    /**
     * Генерация Word-документа.
     */
    const generateWordDocument = () => {
        const { ourCompany, clientAddress, proposalText, signer } = formData;
        const currentDate = new Date().toLocaleDateString('ru-RU');

        // HTML-контент для Word-документа
        const htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" 
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta charset="utf-8">
    <title>Коммерческое предложение</title>
    <xml>
        <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
        </w:WordDocument>
    </xml>
    <style>
        /* Page settings */
        @page {
            size: A4;
            margin: 2cm 2cm 2cm 2cm;
            mso-page-orientation: portrait;
        }
        
        /* Styles for Word - не влияют на стили сайта */
        body {
            font-family: "Times New Roman", serif;
            font-size: 12pt;
            line-height: 1.5;
            margin: 0;
            padding: 0;
        }
        
        .title {
            font-size: 14pt;
            font-weight: bold;
            text-align: center;
            margin: 30pt 0;
            text-transform: uppercase;
        }
        
        .our-company {
            margin-bottom: 20pt;
            text-align: right;
        }
        
        .client-address {
            margin-bottom: 30pt;
        }
        
        .proposal-text {
            margin-bottom: 15pt;
            text-align: justify;
        }
        
        .signature {
            margin-top: 30pt;
            text-align: right;
        }
        
        p {
            margin: 0;
            padding: 0;
            text-align: justify;
        }
        
        p[style*="text-align: left"] {
            text-align: left !important;
        }
    </style>
</head>
<body>
    <div class="our-company">
        ${processTextForWord(ourCompany)}
    </div>
    
    <div class="client-address">
        ${processTextForWord(clientAddress)}
    </div>
    
    <div class="title">КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ</div>
    
    <div class="proposal-text">
        ${processTextForWord(proposalText)}
    </div>
    
    <div class="signature">
        <p>С уважением,</p>
        <p>${signer} 
 _______________________</p>
    </div>
    
    <div style="margin-top: 30pt; text-align: right; font-size: 10pt; color: #666;">
        <p>Дата составления: ${currentDate}</p>
    </div>
</body>
</html>`;

        // Создаем Blob и скачиваем
        const blob = new Blob([htmlContent], { type: 'application/msword' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `Коммерческое предложение ${currentDate}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(link.href);
        window.alert(`Коммерческое предложение успешно сгенерировано и скачано!`);
    };

    return (
        // Корневой div с инлайн-стилями для фона и центрирования
        <div className="commercial-offer-generator" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            minHeight: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px'
        }}>
            {/* Блок с CSS, где все селекторы ограничены классом .commercial-offer-generator */}
            <style jsx="true">{`
                .commercial-offer-generator * {
                    box-sizing: border-box; /*  */
                }
                
                .commercial-offer-generator .container {
                    background: white;
                    border-radius: 10px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
                    width: 100%;
                    max-width: 900px;
                    overflow: hidden;
                }
                
                .commercial-offer-generator header {
                    background: #2c3e50;
                    color: white;
                    padding: 20px;
                    text-align: center;
                }
                
                .commercial-offer-generator h1 {
                    font-size: 24px;
                    margin-bottom: 10px;
                }
                
                .commercial-offer-generator .subtitle {
                    font-size: 14px;
                    opacity: 0.8;
                }
                
                .commercial-offer-generator .content {
                    padding: 30px;
                }
                
                .commercial-offer-generator .form-section {
                    display: flex;
                    flex-direction: column;
                }
                
                .commercial-offer-generator .form-group {
                    margin-bottom: 20px;
                }
                
                .commercial-offer-generator label {
                    display: block;
                    margin-bottom: 8px;
                    font-weight: 600;
                    color: #2c3e50;
                    font-size: 14px;
                }
                
                .commercial-offer-generator input, 
                .commercial-offer-generator textarea {
                    width: 100%;
                    padding: 12px;
                    border: 1px solid #ddd;
                    border-radius: 5px;
                    font-size: 14px;
                    transition: border 0.3s;
                }
                
                .commercial-offer-generator input:focus, 
                .commercial-offer-generator textarea:focus {
                    outline: none;
                    border-color: #3498db;
                }
                
                .commercial-offer-generator textarea {
                    min-height: 100px;
                    resize: vertical;
                    font-family: monospace;
                }
                
                .commercial-offer-generator .form-row {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 20px;
                }
                
                @media (max-width: 768px) {
                    .commercial-offer-generator .form-row {
                        grid-template-columns: 1fr;
                    }
                }
                
                .commercial-offer-generator .buttons {
                    display: flex;
                    justify-content: center;
                    gap: 15px;
                    margin-top: 30px;
                }
                
                .commercial-offer-generator button {
                    padding: 12px 25px;
                    border: none;
                    border-radius: 5px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                }
                
                .commercial-offer-generator .btn-generate {
                    background: #3498db;
                    color: white;
                }
                
                .commercial-offer-generator .btn-generate:hover {
                    background: #2980b9;
                    transform: translateY(-2px);
                }
                
                .commercial-offer-generator .btn-reset {
                    background: #e74c3c;
                    color: white;
                }
                
                .commercial-offer-generator .btn-reset:hover {
                    background: #c0392b;
                    transform: translateY(-2px);
                }
                
                .commercial-offer-generator .instructions {
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 5px;
                    margin-top: 30px;
                    font-size: 14px;
                }
                
                .commercial-offer-generator .instructions h3 {
                    margin-bottom: 10px;
                    color: #2c3e50;
                }
                
                .commercial-offer-generator .instructions ol {
                    padding-left: 20px;
                }
                
                .commercial-offer-generator .instructions li {
                    margin-bottom: 8px;
                }
                
                @media (max-width: 768px) {
                    .commercial-offer-generator .buttons {
                        flex-direction: column;
                    }
                }
            `}</style>
            
            <div className="container">
                <header>
                    <h1>Генератор коммерческого предложения</h1>
                    <div className="subtitle">Создание документа по шаблону без внешних библиотек</div>
                </header>
                
                <div className="content">
                    <div className="form-section">
                        <div className="form-group">
                            <label htmlFor="ourCompany">Наши реквизиты (ваша компания):</label>
                            <textarea 
                                id="ourCompany" 
                                value={formData.ourCompany} 
                                onChange={handleChange}
                            />
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="clientAddress">Кому адресовано (клиент):</label>
                            <textarea 
                                id="clientAddress" 
                                value={formData.clientAddress} 
                                onChange={handleChange}
                            />
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="proposalText">Что мы предлагаем (текст предложения):</label>
                            <textarea 
                                id="proposalText" 
                                value={formData.proposalText} 
                                onChange={handleChange}
                            />
                        </div>
                        
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="signer">Кто подписывает (должность и ФИО):</label>
                                <input 
                                    type="text" 
                                    id="signer" 
                                    value={formData.signer} 
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        
                        <div className="buttons">
                            <button className="btn-generate" onClick={generateWordDocument}>Сгенерировать коммерческое предложение</button>
                            <button className="btn-reset" onClick={resetForm}>Сбросить форму</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Экспорт компонента
export default FormCommercialOffer;