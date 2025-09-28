import { useRef, useEffect } from 'react';

const IframeDocument = ({ docName, scrollNumber }) => {
  const iframeSrc = `/${docName}.html`;
  const iframeRef = useRef(null);

  console.log('scrollNumber IframeDocument', scrollNumber);

  useEffect(() => {
    if (Number(scrollNumber) !== 0) {
      const handleLoad = () => {
        const iframe = iframeRef.current;
        if (iframe) {
          const doc = iframe.contentDocument || iframe.contentWindow.document;
          const element = doc.querySelector(`[data="${Number(scrollNumber)}"]`);
          if (element) {
            element.style.backgroundColor = 'yellow';
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }
      };

      const iframe = iframeRef.current;
      if (iframe) {
        iframe.addEventListener('load', handleLoad);
      }

      return () => {
        if (iframe) {
          iframe.removeEventListener('load', handleLoad);
        }
      };
    }

  }, []);

  return (
    <div className="w-full h-[80vh] pt-2 pb-2">
      <iframe
        ref={iframeRef}
        src={iframeSrc}
        title="Codex Education"
        className="w-full h-full border-2 border-gray-300 rounded-lg"
      ></iframe>
    </div>
  );
};

export default IframeDocument;
