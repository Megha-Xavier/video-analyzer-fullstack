import { useState } from 'react';
import UploadPage from './pages/UploadPage';
import ResultsPage from './pages/ResultsPage';

export default function App() {
  const [page, setPage]   = useState('upload');
  const [data, setData]   = useState(null);

  return page === 'upload'
    ? <UploadPage onComplete={d => { setData(d); setPage('results'); }} />
    : <ResultsPage data={data} onReset={() => { setData(null); setPage('upload'); }} />;
}
