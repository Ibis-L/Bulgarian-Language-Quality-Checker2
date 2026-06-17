import { useState, useRef } from 'react';
import { UploadCloud, FileText, Activity, AlertCircle, CheckCircle2 } from 'lucide-react';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('text');
  const [textInput, setTextInput] = useState('');
  const [fileInput, setFileInput] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  const handleAnalyzeText = async () => {
    if (!textInput.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';
      const res = await fetch(`${apiUrl}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textInput }),
      });
      const data = await res.json();
      if (res.ok && !data.error) {
        setResult(data);
      } else {
        setError(data.error || 'Failed to analyze text');
      }
    } catch (err) {
      setError('Connection error. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeFile = async () => {
    if (!fileInput) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', fileInput);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';
      const res = await fetch(`${apiUrl}/api/analyze-file`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && !data.error) {
        setResult(data);
      } else {
        setError(data.error || 'Failed to analyze file');
      }
    } catch (err) {
      setError('Connection error. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('drag-over');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFileInput(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="app-container fade-in">
      <header className="header">
        <h1>Bulgarian Quality Checker</h1>
        <p>Professional analysis of Bulgarian text and audio.</p>
      </header>

      <main className="card">
        <div className="tabs">
          <button 
            className={`tab-btn ${activeTab === 'text' ? 'active' : ''}`}
            onClick={() => { setActiveTab('text'); setResult(null); setError(null); }}
          >
            Text Analysis
          </button>
          <button 
            className={`tab-btn ${activeTab === 'file' ? 'active' : ''}`}
            onClick={() => { setActiveTab('file'); setResult(null); setError(null); }}
          >
            File / Audio Upload
          </button>
        </div>

        <div className="input-section" style={{ marginTop: '2rem' }}>
          {activeTab === 'text' ? (
            <>
              <div className="textarea-wrapper">
                <textarea 
                  placeholder="Paste or type Bulgarian text here..." 
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                />
              </div>
              <button 
                className="btn-primary" 
                onClick={handleAnalyzeText} 
                disabled={loading || !textInput.trim()}
              >
                {loading ? <Activity className="animate-spin" /> : <FileText />}
                {loading ? 'Analyzing...' : 'Analyze Text'}
              </button>
            </>
          ) : (
            <>
              <div 
                className="file-upload-wrapper"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileRef.current.click()}
              >
                <input 
                  type="file" 
                  className="file-input" 
                  ref={fileRef}
                  onChange={(e) => setFileInput(e.target.files[0])}
                  accept=".txt,.pdf,.wav,.mp3,.ogg,.flac,.m4a"
                />
                <UploadCloud size={48} color="#aaa" style={{ margin: '0 auto' }} />
                <p>{fileInput ? fileInput.name : 'Drag & drop a file here, or click to select'}</p>
              </div>
              <button 
                className="btn-primary" 
                onClick={handleAnalyzeFile} 
                disabled={loading || !fileInput}
              >
                {loading ? <Activity className="animate-spin" /> : <UploadCloud />}
                {loading ? 'Analyzing...' : 'Analyze File'}
              </button>
            </>
          )}
        </div>

        {error && (
          <div className="error-message fade-in">
            <AlertCircle size={20} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} />
            {error}
          </div>
        )}

        {result && (
          <div className="results-container fade-in">
            {result.status === 'rejected' ? (
              <div className="error-message" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle />
                <span><strong>Analysis Rejected:</strong> {result.reason}</span>
              </div>
            ) : (
              <>
                <div className="score-card card">
                  <div className="score-label">Bulgarity Score</div>
                  <div className="score-value">{result.final_bulgarity_score}</div>
                  <p style={{ color: '#aaa', marginTop: '1rem', fontSize: '0.9rem' }}>
                    <CheckCircle2 size={16} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
                    Language Verified. Execution time: {result.execution_time_sec}s
                  </p>
                </div>

                <div className="dimensions-grid">
                  {['grammar', 'vocabulary', 'fluency', 'spelling', 'register'].map(dim => {
                    const data = result.dimension_breakdown[dim];
                    const score = data.score;
                    const color = score >= 80 ? '#4ade80' : score >= 50 ? '#facc15' : '#f87171';
                    
                    return (
                      <div className="dimension-card" key={dim}>
                        <div className="dimension-header">
                          <span className="dimension-title">{dim}</span>
                          <span className="dimension-score" style={{ color }}>{score}/100</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${score}%`, backgroundColor: color }}></div>
                        </div>
                        <p className="dimension-feedback">{data.feedback}</p>
                        {data.issues && data.issues.length > 0 && (
                          <div className="issues-list" style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#ffb3b3', background: 'rgba(255,0,0,0.05)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255,0,0,0.1)' }}>
                            <strong style={{ display: 'block', marginBottom: '0.5rem', color: '#ff8888' }}>Detected Issues:</strong>
                            <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                              {data.issues.map((issue, idx) => (
                                <li key={idx} style={{ marginBottom: '0.25rem' }}>
                                  {typeof issue === 'string' ? issue : (issue.description || issue.message || issue.error || JSON.stringify(issue))}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
