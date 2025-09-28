import { useParams, useNavigate } from 'react-router-dom';
import IframeDocument from './IframeDocument';

const DocDetail = () => {
  const { id, scrollnumber } = useParams();
  const navigate = useNavigate();

  return (
    <div className="container mx-auto height-[60vh] p-4">
      <button
        onClick={() => navigate('/docs')}
        className="mb-3 inline-flex items-center text-blue-600 hover:text-blue-800 transition duration-200"
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
        </svg>
        Вернуться к документации
      </button>

      <div className=" mb-12 rounded-lg">
        <IframeDocument docName={id} scrollNumber={scrollnumber} />
      </div>
    </div>
  );
};

export default DocDetail;
