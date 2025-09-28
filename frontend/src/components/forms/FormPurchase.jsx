import React, { useState } from 'react';

const FormPurchase = () => {
  // Состояния для всех полей формы
  const [formData, setFormData] = useState({
    requestNumber: 'ЗН-2023-001',
    customer: 'ООО "Промышленные технологии"',
    purchaseBasis: 'План закупок на 2023 год, утвержденный приказом №45-п от 15.12.2022. Необходимость обусловлена расширением производственных мощностей.',
    purchasePurpose: 'Обеспечение производственного процесса дополнительным оборудованием для увеличения выпуска продукции на 25%.',
    purchaseInfo: `Наименование: Станок токарно-винторезный
Модель: СТВ-250
Количество: 2 шт.
Технические характеристики: 
- Макс. диаметр обработки: 250 мм
- Макс. длина обработки: 750 мм
- Мощность двигателя: 5.5 кВт
- Класс точности: Н`,
    deliveryTerms: `Срок поставки: не позднее 30 календарных дней с момента заключения договора.
Место поставки: склад заказчика по юридическому адресу.
Условия оплаты: 50% предоплата, 50% после поставки и приемки оборудования.
Гарантия: 24 месяца с момента поставки.`
  });

  // Обработчик изменения полей ввода
  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [id]: value
    }));
  };

  // Обработчик нажатия Tab в textarea
  const handleTabKey = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.target;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      
      // Вставляем 4 пробела вместо табуляции
      const newValue = textarea.value.substring(0, start) + '    ' + textarea.value.substring(end);
      
      // Обновляем состояние
      setFormData(prevState => ({
        ...prevState,
        [textarea.id]: newValue
      }));
      
      // Устанавливаем курсор после вставленных пробелов
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 4;
      }, 0);
    }
  };

  // Функция для определения, нужно ли выравнивать текст по ширине
  const shouldJustifyText = (text, lineLength = 75) => {
    const lines = text.split('\n');
    return lines.map(line => {
      if (line.length === 0) return { text: line, justify: false };
      
      // Учитываем только строки с текстом (игнорируем списки, таблицы)
      const isListItem = /^[•\d\-].*/.test(line.trim());
      const hasTab = line.includes('    '); // 4 пробела вместо табуляции
      const isShortLine = line.length < lineLength * 0.75;
      
      return {
        text: line,
        justify: !isListItem && !hasTab && !isShortLine
      };
    });
  };

  // Функция генерации Word-документа
  const generateWordDocument = () => {
    const {
      requestNumber,
      customer,
      purchaseBasis,
      purchasePurpose,
      purchaseInfo,
      deliveryTerms
    } = formData;

    const currentDate = new Date().toLocaleDateString('ru-RU');
    
    // Обрабатываем все текстовые поля для Word
    const processTextForWord = (text) => {
      const processedLines = shouldJustifyText(text);
      let wordHTML = '';
      
      processedLines.forEach(line => {
        if (line.text.trim() === '') {
          wordHTML += '<br>';
        } else {
          const align = line.justify ? 'justify' : 'left';
          // Заменяем 4 пробела на неразрывные пробелы для Word
          const lineText = line.text.replace(/    /g, '&nbsp;&nbsp;&nbsp;&nbsp;');
          wordHTML += `<p style="text-align: ${align}; margin: 0; padding: 0; text-indent: 0;">${lineText}</p>`;
        }
      });
      
      return wordHTML;
    };
    
    // Создаем HTML-контент с стилями Word
    const htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" 
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta charset="utf-8">
    <title>Заявка на закупку</title>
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
        
        /* Styles for Word */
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
        
        .field {
            margin-bottom: 15pt;
        }
        
        .field-label {
            font-weight: bold;
            margin-bottom: 5pt;
        }
        
        .request-info {
            margin-bottom: 20pt;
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
        
        .signature {
            margin-top: 30pt;
            text-align: right;
        }
    </style>
</head>
<body>
    <div class="title">Заявка на закупку</div>
    
    <div class="request-info">
        <p><strong>Номер заявки:</strong> ${requestNumber} <span style="float: right;">${currentDate}</span></p>
    </div>
    
    <div class="field">
        <div class="field-label">Заказчик:</div>
        <p>${customer}</p>
    </div>
    
    <div class="field">
        <div class="field-label">Основание закупки:</div>
        ${processTextForWord(purchaseBasis)}
    </div>
    
    <div class="field">
        <div class="field-label">Цель закупки:</div>
        ${processTextForWord(purchasePurpose)}
    </div>
    
    <div class="field">
        <div class="field-label">Информация о предмете закупки:</div>
        ${processTextForWord(purchaseInfo)}
    </div>
    
    <div class="field">
        <div class="field-label">Условия поставки:</div>
        ${processTextForWord(deliveryTerms)}
    </div>
    
    <div class="signature">
        <p>_________________________ / Подпись /</p>
    </div>
</body>
</html>`;
    
    // Создаем Blob и скачиваем
    const blob = new Blob([htmlContent], { 
      type: 'application/msword' 
    });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Заявка на закупку ${requestNumber}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(link.href);
    
    // Показываем уведомление
    alert(`Заявка на закупку "${requestNumber}" успешно сгенерирована и скачана!`);
  };

  // Функция сброса формы
  const resetForm = () => {
    if (window.confirm('Вы уверены, что хотите сбросить все поля?')) {
      setFormData({
        requestNumber: 'ЗН-2023-001',
        customer: 'ООО "Промышленные технологии"',
        purchaseBasis: 'План закупок на 2023 год, утвержденный приказом №45-п от 15.12.2022. Необходимость обусловлена расширением производственных мощностей.',
        purchasePurpose: 'Обеспечение производственного процесса дополнительным оборудованием для увеличения выпуска продукции на 25%.',
        purchaseInfo: `Наименование: Станок токарно-винторезный
Модель: СТВ-250
Количество: 2 шт.
Технические характеристики: 
- Макс. диаметр обработки: 250 мм
- Макс. длина обработки: 750 мм
- Мощность двигателя: 5.5 кВт
- Класс точности: Н`,
        deliveryTerms: `Срок поставки: не позднее 30 календарных дней с момента заключения договора.
Место поставки: склад заказчика по юридическому адресу.
Условия оплаты: 50% предоплата, 50% после поставки и приемки оборудования.
Гарантия: 24 месяца с момента поставки.`
      });
    }
  };

  // Стили компонента
  const styles = {
    container: {
      background: 'white',
      borderRadius: '10px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
      width: '100%',
      maxWidth: '800px',
      overflow: 'hidden'
    },
    header: {
      background: '#2c3e50',
      color: 'white',
      padding: '20px',
      textAlign: 'center'
    },
    title: {
      fontSize: '24px',
      marginBottom: '10px'
    },
    subtitle: {
      fontSize: '14px',
      opacity: '0.8'
    },
    content: {
      padding: '30px'
    },
    formGroup: {
      marginBottom: '15px'
    },
    label: {
      display: 'block',
      marginBottom: '5px',
      fontWeight: '600',
      color: '#2c3e50',
      fontSize: '14px'
    },
    input: {
      width: '100%',
      padding: '10px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      fontSize: '14px',
      transition: 'border 0.3s'
    },
    textarea: {
      width: '100%',
      padding: '10px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      fontSize: '14px',
      transition: 'border 0.3s',
      minHeight: '80px',
      resize: 'vertical',
      fontFamily: 'monospace'
    },
    buttons: {
      display: 'flex',
      justifyContent: 'center',
      gap: '15px',
      marginTop: '30px'
    },
    button: {
      padding: '12px 25px',
      border: 'none',
      borderRadius: '5px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s'
    },
    btnGenerate: {
      background: '#3498db',
      color: 'white'
    },
    btnReset: {
      background: '#e74c3c',
      color: 'white'
    },
    instructions: {
      background: '#f8f9fa',
      padding: '15px',
      borderRadius: '5px',
      marginTop: '30px',
      fontSize: '14px'
    },
    tabInfo: {
      fontSize: '12px',
      color: '#666',
      marginTop: '5px'
    },
    formRow: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '15px'
    },
    '@media (max-width: 768px)': {
      formRow: {
        gridTemplateColumns: '1fr'
      },
      buttons: {
        flexDirection: 'column'
      }
    }
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px'
    }}>
      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>Генератор заявки на закупку</h1>
          <div style={styles.subtitle}>Создание документа по шаблону без внешних библиотек</div>
        </header>
        
        <div style={styles.content}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label htmlFor="requestNumber" style={styles.label}>Номер заявки:</label>
                <input 
                  type="text" 
                  id="requestNumber" 
                  value={formData.requestNumber}
                  onChange={handleInputChange}
                  style={styles.input}
                />
              </div>
              
              <div style={styles.formGroup}>
                <label htmlFor="customer" style={styles.label}>Заказчик:</label>
                <input 
                  type="text" 
                  id="customer" 
                  value={formData.customer}
                  onChange={handleInputChange}
                  style={styles.input}
                />
              </div>
            </div>
            
            <div style={styles.formGroup}>
              <label htmlFor="purchaseBasis" style={styles.label}>Основание закупки:</label>
              <textarea 
                id="purchaseBasis" 
                value={formData.purchaseBasis}
                onChange={handleInputChange}
                onKeyDown={handleTabKey}
                style={styles.textarea}
              />
            </div>
            
            <div style={styles.formGroup}>
              <label htmlFor="purchasePurpose" style={styles.label}>Цель закупки:</label>
              <textarea 
                id="purchasePurpose" 
                value={formData.purchasePurpose}
                onChange={handleInputChange}
                onKeyDown={handleTabKey}
                style={styles.textarea}
              />
            </div>
            
            <div style={styles.formGroup}>
              <label htmlFor="purchaseInfo" style={styles.label}>Информация о предмете закупки:</label>
              <textarea 
                id="purchaseInfo" 
                value={formData.purchaseInfo}
                onChange={handleInputChange}
                onKeyDown={handleTabKey}
                style={styles.textarea}
              />
              <div style={styles.tabInfo}>Для табуляции используйте клавишу Tab</div>
            </div>
            
            <div style={styles.formGroup}>
              <label htmlFor="deliveryTerms" style={styles.label}>Условия поставки:</label>
              <textarea 
                id="deliveryTerms" 
                value={formData.deliveryTerms}
                onChange={handleInputChange}
                onKeyDown={handleTabKey}
                style={styles.textarea}
              />
            </div>
            
            <div style={styles.buttons}>
              <button 
                style={{...styles.button, ...styles.btnGenerate}}
                onClick={generateWordDocument}
              >
                Сгенерировать заявку
              </button>
              <button 
                style={{...styles.button, ...styles.btnReset}}
                onClick={resetForm}
              >
                Сбросить форму
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormPurchase;
