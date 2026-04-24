import { useState } from 'react';

function App() {
  const [inputData, setInputData] = useState('[\n  "A->B", \n  "A->C", \n  "B->D", \n  "C->E", \n  "X->Y", \n  "Y->X", \n  "1->2", \n  "A->A"\n]');
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setResponse(null);
    setLoading(true);
    try {
      const parsedData = JSON.parse(inputData);
      
      // IMPORTANT: Change this to your live Render backend URL before deploying to Vercel!
      const res = await fetch('https://srm-bfhl-challenge-9bb3.onrender.com/bfhl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: parsedData })
      });

      if (!res.ok) throw new Error('API call failed. Check if backend is running.');
      const result = await res.json();
      setResponse(result);
    } catch (err) {
      setError(err.message || "Invalid JSON format");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={{ margin: 0, fontSize: '24px' }}>SRM Full Stack Challenge</h1>
        <p style={{ margin: '5px 0 0 0', opacity: 0.8 }}>Node Relationship Analyzer</p>
      </header>

      <main style={styles.main}>
        <div style={styles.inputSection}>
          <label style={styles.label}>Enter Node Array (JSON format):</label>
          <textarea 
            style={styles.textarea}
            value={inputData} 
            onChange={(e) => setInputData(e.target.value)} 
          />
          <button 
            onClick={handleSubmit} 
            style={styles.button}
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Analyze Nodes'}
          </button>
          
          {error && <div style={styles.errorCard}>⚠️ {error}</div>}
        </div>

        {response && (
          <div style={styles.resultsSection}>
            
            {/* Student Identity Banner */}
            <div style={styles.identityBanner}>
              <div><strong>User ID:</strong> {response.user_id}</div>
              <div><strong>Email:</strong> {response['email id']}</div>
              <div><strong>Roll No:</strong> {response['college roll number']}</div>
            </div>

            <h2 style={{ marginTop: 0, color: '#333' }}>Analysis Summary</h2>
            
            {/* Dashboard Cards for Summary */}
            <div style={styles.cardContainer}>
              <div style={styles.card}>
                <div style={styles.cardTitle}>Total Trees</div>
                <div style={styles.cardValue}>{response.summary.total_trees}</div>
              </div>
              <div style={styles.card}>
                <div style={styles.cardTitle}>Total Cycles</div>
                <div style={styles.cardValue}>{response.summary.total_cycles}</div>
              </div>
              <div style={styles.card}>
                <div style={styles.cardTitle}>Largest Tree Root</div>
                <div style={styles.cardValue}>{response.summary.largest_tree_root || 'N/A'}</div>
              </div>
            </div>

            {/* Error / Duplicate Warnings */}
            {(response['invalid entries'].length > 0 || response['duplicate edges'].length > 0) && (
              <div style={styles.warningsContainer}>
                {response['invalid entries'].length > 0 && (
                  <p style={styles.warningText}><strong>Invalid Entries:</strong> {response['invalid entries'].join(', ')}</p>
                )}
                {response['duplicate edges'].length > 0 && (
                  <p style={styles.warningText}><strong>Duplicate Edges:</strong> {response['duplicate edges'].join(', ')}</p>
                )}
              </div>
            )}

            {/* Structured JSON Response */}
            <h3 style={{ color: '#333', marginTop: '20px' }}>Detailed Hierarchies</h3>
            <div style={styles.jsonBlock}>
              <pre style={{ margin: 0 }}>{JSON.stringify(response.hierarchies, null, 2)}</pre>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// Minimal CSS-in-JS for a clean, modern look
const styles = {
  container: { fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f9fafb', minHeight: '100vh', padding: '20px' },
  header: { backgroundColor: '#1e3a8a', color: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' },
  main: { display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1000px', margin: '0 auto' },
  inputSection: { backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  label: { display: 'block', fontWeight: 'bold', marginBottom: '10px', color: '#374151' },
  textarea: { width: '100%', height: '150px', padding: '12px', borderRadius: '6px', border: '1px solid #d1d5db', fontFamily: 'monospace', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical' },
  button: { marginTop: '15px', padding: '12px 24px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', transition: 'background-color 0.2s', width: '100%' },
  errorCard: { marginTop: '15px', padding: '12px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px', border: '1px solid #f87171' },
  resultsSection: { backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  
  // New Identity Banner Style
  identityBanner: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', backgroundColor: '#eff6ff', color: '#1e40af', padding: '15px', borderRadius: '8px', marginBottom: '25px', border: '1px solid #bfdbfe', fontSize: '15px' },
  
  cardContainer: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginBottom: '20px' },
  card: { backgroundColor: '#f3f4f6', padding: '15px', borderRadius: '8px', textAlign: 'center', border: '1px solid #e5e7eb' },
  cardTitle: { fontSize: '14px', color: '#6b7280', textTransform: 'uppercase', fontWeight: 'bold', marginBottom: '5px' },
  cardValue: { fontSize: '28px', fontWeight: '900', color: '#111827' },
  warningsContainer: { padding: '12px', backgroundColor: '#fffbeb', borderLeft: '4px solid #f59e0b', marginBottom: '20px' },
  warningText: { margin: '5px 0', color: '#b45309', fontSize: '14px' },
  jsonBlock: { backgroundColor: '#1f2937', color: '#e5e7eb', padding: '15px', borderRadius: '8px', overflowX: 'auto', fontSize: '14px' }
};

export default App;