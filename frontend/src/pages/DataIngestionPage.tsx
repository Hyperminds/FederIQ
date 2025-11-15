import React, { useState } from 'react';
import { usePipelines } from '../hooks/usePipelines';

const DataIngestionPage: React.FC = () => {
  const [selectedPipeline, setSelectedPipeline] = useState<number | null>(null);
  const [inputData, setInputData] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { pipelines, loading: pipelinesLoading } = usePipelines();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPipeline || !inputData.trim()) {
      setMessage('Please select a pipeline and enter data');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:8000/api/v1/ingestion/ingest/${selectedPipeline}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: inputData }),
      });

      if (response.ok) {
        const result = await response.json();
        setMessage(`✅ Data sent successfully! Job ID: ${result.job_id}`);
        setInputData('');
      } else {
        const error = await response.text();
        setMessage(`❌ Failed to send data: ${error}`);
      }
    } catch (error) {
      setMessage(`❌ Network error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const generateSampleData = () => {
    const sampleData = {
      timestamp: new Date().toISOString(),
      ip: '192.168.1.100',
      method: 'GET',
      path: '/api/products',
      status: '200',
      response_time: Math.floor(Math.random() * 500) + 50,
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    };
    setInputData(JSON.stringify(sampleData, null, 2));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>Data Ingestion</h1>
        <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#6b7280' }}>
          Send log data to your pipelines for processing
        </p>
      </div>

      {/* Pipeline Selection */}
      <div style={{
        background: 'white',
        padding: '1.5rem',
        borderRadius: '0.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', marginBottom: '1rem', marginTop: 0 }}>Select Pipeline</h3>
        {pipelinesLoading ? (
          <div style={{ height: '2.5rem', background: '#e5e7eb', borderRadius: '0.5rem', width: '100%' }}></div>
        ) : (
          <select
            value={selectedPipeline || ''}
            onChange={(e) => setSelectedPipeline(Number(e.target.value) || null)}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              boxSizing: 'border-box'
            }}
          >
            <option value="">Select a pipeline...</option>
            {pipelines.map((pipeline) => (
              <option key={pipeline.id} value={pipeline.id}>
                {pipeline.name} ({pipeline.is_active ? 'Active' : 'Inactive'})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Data Input */}
      <div style={{
        background: 'white',
        padding: '1.5rem',
        borderRadius: '0.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', margin: 0 }}>Input Data</h3>
          <button
            type="button"
            onClick={generateSampleData}
            style={{
              background: '#f3f4f6',
              color: '#374151',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              cursor: 'pointer'
            }}
          >
            Generate Sample
          </button>
        </div>
        
        <textarea
          value={inputData}
          onChange={(e) => setInputData(e.target.value)}
          placeholder="Enter your log data here (JSON format)..."
          rows={10}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            fontFamily: 'monospace',
            boxSizing: 'border-box',
            resize: 'vertical'
          }}
        />
      </div>

      {/* Message */}
      {message && (
        <div style={{
          padding: '0.75rem',
          borderRadius: '0.5rem',
          backgroundColor: message.includes('✅') ? '#d1fae5' : '#fee2e2',
          color: message.includes('✅') ? '#065f46' : '#991b1b',
          fontSize: '0.875rem'
        }}>
          {message}
        </div>
      )}

      {/* Submit Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || !selectedPipeline || !inputData.trim()}
          style={{
            background: loading || !selectedPipeline || !inputData.trim() ? '#9ca3af' : '#3b82f6',
            color: 'white',
            border: 'none',
            padding: '0.75rem 2rem',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            fontWeight: '500',
            cursor: loading || !selectedPipeline || !inputData.trim() ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Sending...' : 'Send Data'}
        </button>
      </div>
    </div>
  );
};

export default DataIngestionPage;