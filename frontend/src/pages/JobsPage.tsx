import React, { useState, useEffect } from 'react';

interface Job {
  id: number;
  pipeline_id: number;
  celery_task_id: string;
  status: string;
  input_data_size: number;
  processed_records: number;
  failed_records: number;
  error_message: string | null;
  retry_count: number;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

const JobsPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('http://localhost:8000/api/v1/jobs/', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setJobs(data);
      } else {
        setError('Failed to fetch jobs');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'success':
        return { bg: '#dcfce7', color: '#166534' };
      case 'processing':
      case 'running':
        return { bg: '#dbeafe', color: '#1d4ed8' };
      case 'failed':
      case 'error':
        return { bg: '#fee2e2', color: '#991b1b' };
      case 'pending':
      case 'waiting':
        return { bg: '#fef3c7', color: '#92400e' };
      default:
        return { bg: '#f3f4f6', color: '#374151' };
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>Processing Jobs</h1>
          <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#6b7280' }}>
            Monitor data processing jobs and their outcomes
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
          <p style={{ color: '#6b7280' }}>Loading jobs...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>Processing Jobs</h1>
          <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#6b7280' }}>
            Monitor data processing jobs and their outcomes
          </p>
        </div>
        <button
          onClick={fetchJobs}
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
          Refresh Jobs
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

      {/* Jobs List */}
      {jobs.length === 0 ? (
        <div style={{
          background: 'white',
          padding: '3rem',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{ color: '#9ca3af', marginBottom: '1rem' }}>
            <svg style={{ margin: '0 auto', height: '3rem', width: '3rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', marginBottom: '0.5rem' }}>No Jobs Found</h3>
          <p style={{ color: '#6b7280' }}>
            No processing jobs have been created yet. Send some data through a pipeline to see jobs here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {jobs.map((job) => {
            const statusColors = getStatusColor(job.status);
            return (
              <div key={job.id} style={{
                background: 'white',
                padding: '1.5rem',
                borderRadius: '0.5rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                        Job #{job.id}
                      </h3>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        backgroundColor: statusColors.bg,
                        color: statusColors.color
                      }}>
                        {job.status.toUpperCase()}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                      Pipeline ID: {job.pipeline_id} | Task ID: {job.celery_task_id}
                    </div>
                    {job.error_message && (
                      <div style={{
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        marginBottom: '0.5rem'
                      }}>
                        <div style={{ color: '#991b1b', fontSize: '0.875rem' }}>
                          <strong>Error:</strong> {job.error_message}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Job Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>
                      {job.processed_records}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Processed</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ef4444' }}>
                      {job.failed_records}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Failed</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#6b7280' }}>
                      {job.input_data_size}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Input Size</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
                      {job.retry_count}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Retries</div>
                  </div>
                </div>

                {/* Timestamps */}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#6b7280' }}>
                  <div>
                    <strong>Created:</strong> {formatDate(job.created_at)}
                  </div>
                  <div>
                    <strong>Started:</strong> {formatDate(job.started_at)}
                  </div>
                  <div>
                    <strong>Completed:</strong> {formatDate(job.completed_at)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JobsPage;