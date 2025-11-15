import React, { useState, useEffect } from 'react';

interface ProcessedDataRecord {
  id: number;
  pipeline_id: number;
  job_id: number;
  data: any;
  timestamp: string | null;
  client_ip: string | null;
  method: string | null;
  status: string | null;
  path: string | null;
  response_time: number | null;
  environment: string | null;
  data_source: string | null;
  category: string | null;
  processed_at: string;
  created_at: string;
}

const DataBrowserPage: React.FC = () => {
  const [records, setRecords] = useState<ProcessedDataRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<ProcessedDataRecord | null>(null);

  const fetchRecords = async () => {
    setLoading(true);
    setError(null);
    try {
      // Get auth token from localStorage
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setError('No authentication token found');
        return;
      }

      // Call the real API endpoint
      const response = await fetch('http://localhost:8000/api/v1/data/', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setRecords(data);
    } catch (err) {
      console.error('Error fetching records:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>Data Browser</h1>
          <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#6b7280' }}>
            Browse and analyze processed data
          </p>
        </div>
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{ height: '2rem', background: '#e5e7eb', borderRadius: '0.5rem', width: '100%', marginBottom: '1rem' }}></div>
          <p style={{ color: '#6b7280' }}>Loading processed data...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>Data Browser</h1>
          <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#6b7280' }}>
            Browse and analyze processed data
          </p>
        </div>
        <button
          onClick={fetchRecords}
          style={{
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          Refresh Data
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          background: '#fef2f2',
          border: '1px solid #fecaca',
          padding: '1rem',
          borderRadius: '0.5rem'
        }}>
          <div style={{ color: '#991b1b' }}>
            <strong>Error:</strong> {error}
          </div>
        </div>
      )}

      {/* Records List */}
      {records.length === 0 ? (
        <div style={{
          background: 'white',
          padding: '3rem',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{ color: '#9ca3af', marginBottom: '1rem' }}>
            <svg style={{ margin: '0 auto', height: '3rem', width: '3rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', marginBottom: '0.5rem' }}>No Processed Data</h3>
          <p style={{ color: '#6b7280' }}>
            No processed data found. Send some data through a pipeline to see results here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '1rem' }}>
          {/* Records List */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {records.map((record) => (
              <div
                key={record.id}
                onClick={() => setSelectedRecord(record)}
                style={{
                  background: selectedRecord?.id === record.id ? '#eff6ff' : 'white',
                  border: selectedRecord?.id === record.id ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                  padding: '1rem',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                    Record #{record.id}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                    {formatDate(record.processed_at)}
                  </div>
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  {record.method} {record.path} - {record.status} ({record.response_time}ms)
                </div>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                  IP: {record.client_ip} | Pipeline: {record.pipeline_id} | Job: {record.job_id}
                </div>
              </div>
            ))}
          </div>

          {/* Record Details */}
          {selectedRecord && (
            <div style={{
              flex: 1,
              background: 'white',
              padding: '1.5rem',
              borderRadius: '0.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', marginBottom: '1rem', marginTop: 0 }}>
                Record Details
              </h3>
              
              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>Metadata</h4>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', lineHeight: '1.5' }}>
                  <div><strong>ID:</strong> {selectedRecord.id}</div>
                  <div><strong>Pipeline ID:</strong> {selectedRecord.pipeline_id}</div>
                  <div><strong>Job ID:</strong> {selectedRecord.job_id}</div>
                  <div><strong>Processed At:</strong> {formatDate(selectedRecord.processed_at)}</div>
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>Request Details</h4>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', lineHeight: '1.5' }}>
                  <div><strong>Method:</strong> {selectedRecord.method}</div>
                  <div><strong>Path:</strong> {selectedRecord.path}</div>
                  <div><strong>Status:</strong> {selectedRecord.status}</div>
                  <div><strong>Response Time:</strong> {selectedRecord.response_time}ms</div>
                  <div><strong>Client IP:</strong> {selectedRecord.client_ip}</div>
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>Raw Data</h4>
                <pre style={{
                  background: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  padding: '1rem',
                  fontSize: '0.75rem',
                  color: '#374151',
                  overflow: 'auto',
                  maxHeight: '200px'
                }}>
                  {JSON.stringify(selectedRecord.data, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DataBrowserPage;