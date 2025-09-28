import React, { useState, useEffect } from 'react';

// --- CSS for the component (embedded for single-file requirement) ---
// ВНИМАНИЕ: Все селекторы теперь явно начинаются с .tz-generator-wrapper для ограничения области видимости.
const styles = `
    /* Применяем сброс стилей только внутри компонента */
    .tz-generator-wrapper * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }
    
    .tz-generator-wrapper .container {
        background: white;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        width: 100%;
        max-width: 900px;
        overflow: hidden;
    }
    
    .tz-generator-wrapper header {
        background: #2c3e50;
        color: white;
        padding: 20px;
        text-align: center;
    }
    
    .tz-generator-wrapper h1 {
        font-size: 24px;
        margin-bottom: 10px;
    }
    
    .tz-generator-wrapper .subtitle {
        font-size: 14px;
        opacity: 0.8;
    }
    
    .tz-generator-wrapper .content {
        padding: 30px;
    }
    
    .tz-generator-wrapper .form-section {
        display: flex;
        flex-direction: column;
    }
    
    .tz-generator-wrapper .form-group {
        margin-bottom: 20px;
    }
    
    .tz-generator-wrapper label {
        display: block;
        margin-bottom: 8px;
        font-weight: 600;
        color: #2c3e50;
        font-size: 14px;
    }
    
    .tz-generator-wrapper input, 
    .tz-generator-wrapper textarea, 
    .tz-generator-wrapper select {
        width: 100%;
        padding: 12px;
        border: 1px solid #ddd;
        border-radius: 5px;
        font-size: 14px;
        transition: border 0.3s;
    }

    /* Применяем фокус только к элементам внутри компонента */
    .tz-generator-wrapper input:focus, 
    .tz-generator-wrapper textarea:focus, 
    .tz-generator-wrapper select:focus {
        outline: none;
        border-color: #3498db;
    }
    
    .tz-generator-wrapper textarea {
        min-height: 120px;
        resize: vertical;
        font-family: monospace;
    }
    
    .tz-generator-wrapper .buttons {
        display: flex;
        justify-content: center;
        gap: 15px;
        margin-top: 30px;
    }
    
    .tz-generator-wrapper button {
        padding: 12px 25px;
        border: none;
        border-radius: 5px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s;
    }
    
    .tz-generator-wrapper .btn-generate {
        background: #3498db;
        color: white;
    }

    .tz-generator-wrapper .btn-generate:hover {
        background: #2980b9;
        transform: translateY(-2px);
    }
    
    .tz-generator-wrapper .btn-reset {
        background: #e74c3c;
        color: white;
    }
    
    .tz-generator-wrapper .btn-reset:hover {
        background: #c0392b;
        transform: translateY(-2px);
    }
    
    .tz-generator-wrapper .instructions {
        background: #f8f9fa;
        padding: 15px;
        border-radius: 5px;
        margin-top: 30px;
        font-size: 14px;
    }
    
    .tz-generator-wrapper .instructions h3 {
        margin-bottom: 10px;
        color: #2c3e50;
    }
    
    .tz-generator-wrapper .instructions ol {
        padding-left: 20px;
    }
    
    .tz-generator-wrapper .instructions li {
        margin-bottom: 8px;
    }
    
    .tz-generator-wrapper .tab-info {
        font-size: 12px;
        color: #666;
        margin-top: 5px;
    }
    
    @media (max-width: 768px) {
        .tz-generator-wrapper .buttons {
            flex-direction: column;
        }
    }
`;
// --- END CSS ---


const getDefaultValues = () => ({
    objectName: `"Модернизация торгового павильона, расположенного по адресу: г. Минск, пр. правды, 24", расположенному по адресу: г.
Минск, пр. Правды, 24, принадлежащему на праве собственности заказчику.`,
    proposalDeadline: 'до 13.06.2022г.',
    workList: `1.
Изготовления торгового павильона согласно архитектурного проекта 19-08/21.
2. Демонтаж (разборка) существующего торгового павильона.
3. Погрузка разобранных конструкций на транспорт заказчика.
4. Доставка и монтаж торгового павильона в границах участка согласно схемы размещения на бетонный ленточный фундамент.
5. Утилизация строительных отходов.
6. Изделие (торговый павильон) передается Заказчику по ТТН, с предоставлением документов о качестве, 
паспортом изделия.`,
    paymentTerms: 'Оплата осуществляется путем перечисления денежных средств со счета Заказчика на расчетный счет подрядчика согласно графику платежей, который прилагается к договору подряда.',
    requirements: `Опыт работы в строительстве не менее 5 лет.
К участию в переговорах допускаются претенденты, имеющие специальное разрешение (лицензию) на выполнение всех работ, являющихся предметом заказа, если на выполнение предмета заказа (работ) необходимо наличие такого документа.
Документы, удостоверяющие финансово-экономическую состоятельность претендента:
Перед заключением договора Заказчик оставляет за собой право затребовать справки налоговых органов об уплате соответствующих налоговых платежей за календарный год для определения экономического состояния претендента.
Документы, удостоверяющие технические возможности претендента:
список договоров, заключенных за последние три года, с указанием периода их действия и цен, сроков и объемов выполнения работ, а также заказчиков, относящихся к предмету процедуры переговоров;
cписок сходных объектов, выполненных претендентом с указанием адреса и заказчика.
не менее трех отзывов от заказчиков работ, относящихся к предмету заказа, о качестве выполненных работ по договорам, заключенным за последние три года;
соответствующие удостоверения и (или) сертификаты, выданные и подтвержденные уполномоченным государственным органом Республики Беларусь, если это требуется в соответствии с законодательством Республики Беларусь;
Заказчик оставляет за собой право по результатам представленной информации проверить ее подлинность путем официального обращения к заказчикам работ, относящихся к предмету заказа.
Документы, подтверждающие правовой статус претендента:
- копия свидетельства о государственной регистрации, заверенная печатью и подписью уполномоченного лица претендента;`,
});

// Функции-утилиты (логика не меняется)

const shouldJustifyText = (text, lineLength = 75) => {
    const lines = text.split('\n');
    return lines.map(line => {
        if (line.length === 0) return { text: line, justify: false };
        
        const isListItem = /^[•\d\-].*/.test(line.trim());
        const hasTab = line.includes('    ');
        const isShortLine = line.length < lineLength * 0.75;
        
        return {
            text: line,
            justify: !isListItem && !hasTab && !isShortLine
        };

    });
};

const processTextForWord = (text) => {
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
};


const FormTechSpec = () => {
    const defaultValues = getDefaultValues();
    const [formData, setFormData] = useState(defaultValues);
    
    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleResetForm = () => {
        if (window.confirm('Вы уверены, что хотите сбросить все поля?')) {
            setFormData(defaultValues);
        }
    };

    const handleTabKey = (event) => {
        if (event.key === 'Tab') {
            event.preventDefault();
            const textarea = event.target;
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const newValue = textarea.value.substring(0, start) + '    ' + textarea.value.substring(end);
            
            setFormData(prev => ({ ...prev, [textarea.id]: newValue }));

            setTimeout(() => {
                textarea.selectionStart = textarea.selectionEnd = start + 4;
            }, 0);
        }
    };

    // Логика Word не меняется, только используется обновленный formData
    const generateWordDocument = () => {
        const { objectName, proposalDeadline, workList, paymentTerms, requirements } = formData;
        const currentDate = new Date().toLocaleDateString('ru-RU');
        
        const htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" 
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta charset="utf-8">
    <title>Техническое задание</title>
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
        
        /* Styles for Word (не влияют на заголовок сайта) */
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
        
        .object-info {
            margin-bottom: 15pt;
        }
        
        .deadlines {
            margin-bottom: 15pt;
        }
        
        .section {
            margin-bottom: 15pt;
        }
        
        .section-title {
            font-weight: bold;
            margin-bottom: 5pt;
        }
        
        .work-list {
            margin-left: 20pt;
        }
        
        p {
            margin: 0;
            padding: 0;
            text-align: justify;
        }
        
        /* Отменяем выравнивание по ширине для коротких строк */
        p[style*="text-align: left"] {
            text-align: left !important;
        }
        
        .footer {
            margin-top: 30pt;
            text-align: right;
            font-size: 10pt;
            color: #666;
        }
    </style>
</head>
<body>
    <div class="title">ТЕХНИЧЕСКОЕ ЗАДАНИЕ</div>
    
    <div class="object-info">
        <p>На выполнение работ по объекту: ${objectName}</p>
    </div>
    
    <div class="deadlines">
        <p>Срок предоставления предложений: ${proposalDeadline}</p>
    </div>
    
    <div class="section">
        <div class="section-title">1. Перечень работ:</div>
        <div class="work-list">
            ${processTextForWord(workList)}
        </div>
    </div>
    
    <div class="section">
        <div class="section-title">2. Условия оплаты:</div>
        ${processTextForWord(paymentTerms)}
    </div>
    
    <div class="section">
        <div class="section-title">3. Требования к претендентам:</div>
        ${processTextForWord(requirements)}
    </div>
    
    <div class="footer">
        <p>Дата составления: ${currentDate}</p>
    </div>
</body>
</html>`;
        
        // Create Blob and download
        const blob = new Blob([htmlContent], { 
            type: 'application/msword' 
        });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `Техническое задание ${currentDate}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(link.href);
        window.alert(`Техническое задание успешно сгенерировано и скачано!`);
    };

    return (
        <>
            {/* 1. Вставляем стили с ограниченной областью видимости */}
            <style dangerouslySetInnerHTML={{ __html: styles }} />

            {/* 2. Применяем стили фона и позиционирования инлайн к корневому div, 
                 чтобы они не влияли на <body> всей страницы. */}
            <div 
                className="tz-generator-wrapper"
                style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    minHeight: '100vh',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: '20px',
                    width: '100%' // Гарантируем, что компонент занимает всю ширину
                }}
            >
                <div className="container">
                    <header>
                        <h1>Генератор технического задания</h1>
                        <div className="subtitle">Создание документа по шаблону без внешних библиотек</div>
                    </header>
                    
                    <div className="content">
                        <div className="form-section">
                
                            <div className="form-group">
                                <label htmlFor="objectName">Наименование объекта и адрес:</label>
                                <textarea 
                                    id="objectName" 
                                    value={formData.objectName} 
                                    onChange={handleChange}
                                    onKeyDown={handleTabKey}
                                />
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="proposalDeadline">Срок предоставления предложений:</label>
                                <input 
                                    type="text" 
                                    id="proposalDeadline" 
                                    value={formData.proposalDeadline}
                                    onChange={handleChange} 
                                />
                            </div>
                        
                            <div className="form-group">
                                <label htmlFor="workList">Перечень работ:</label>
                                <textarea 
                                    id="workList" 
                                    value={formData.workList}
                                    onChange={handleChange}
                                    onKeyDown={handleTabKey}
                                />
                                <div className="tab-info">Для табуляции используйте клавишу Tab</div>
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="paymentTerms">Условия оплаты:</label>
                                <textarea 
                                    id="paymentTerms" 
                                    value={formData.paymentTerms}
                                    onChange={handleChange}
                                    onKeyDown={handleTabKey}
                                />
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="requirements">Требования к претендентам:</label>
                                <textarea 
                                    id="requirements" 
                                    value={formData.requirements}
                                    onChange={handleChange}
                                    onKeyDown={handleTabKey}
                                />
                            </div>
                        
                            <div className="buttons">
                                <button className="btn-generate" onClick={generateWordDocument}>
                                    Сгенерировать техническое задание
                                </button>
                                <button className="btn-reset" onClick={handleResetForm}>
                                    Сбросить форму
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default FormTechSpec;