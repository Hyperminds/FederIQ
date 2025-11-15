import React from 'react';

interface Pipeline {
  id: number;
  name: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface PipelineListProps {
  pipelines: Pipeline[];
  loading: boolean;
  onEdit?: (pipeline: Pipeline) => void;
  onDelete?: (pipeline: Pipeline) => void;
  onToggleActive?: (pipeline: Pipeline) => void;
}

export const PipelineList: React.FC<PipelineListProps> = ({
  pipelines,
  loading,
  onEdit,
  onDelete,
  onToggleActive
}) => {
  if (loading) {
    return (
      <div style={{
        background: 'white',
        padding: '1.5rem',
        borderRadius: '0.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
          <div style={{
            width: '2rem',
            height: '2rem',
            border: '2px solid #e5e7eb',
            borderTop: '2px solid #3b82f6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto'
          }}></div>
          <p style={{ marginTop: '0.5rem', color: '#6b7280' }}>Loading pipelines...</p>
        </div>
      </div>
    );
  }

  if (pipelines.length === 0) {
    return (
      <div style={{
        background: 'white',
        padding: '1.5rem',
        borderRadius: '0.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ textAlign: 'center', padding: '3rem 0' }}>
          <div style={{ color: '#9ca3af', marginBottom: '1rem' }}>
            <svg style={{ margin: '0 auto', height: '3rem', width: '3rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', marginBottom: '0.5rem' }}>No Pipelines Found</h3>
          <p style={{ color: '#6b7280' }}>
            Create your first pipeline to start processing data.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {pipelines.map((pipeline) => (
        <div key={pipeline.id} style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', margin: 0 }}>{pipeline.name}</h3>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                  backgroundColor: pipeline.is_active ? '#dcfce7' : '#fef3c7',
                  color: pipeline.is_active ? '#166534' : '#92400e'
                }}>
                  {pipeline.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              {pipeline.description && (
                <p style={{ color: '#4b5563', marginBottom: '0.5rem' }}>{pipeline.description}</p>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.875rem', color: '#6b7280' }}>
                <span>Created: {new Date(pipeline.created_at).toLocaleDateString()}</span>
                <span>Updated: {new Date(pipeline.updated_at).toLocaleDateString()}</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                onClick={() => onToggleActive?.(pipeline)}
                style={{
                  background: '#f3f4f6',
                  color: pipeline.is_active ? '#d97706' : '#059669',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                {pipeline.is_active ? 'Deactivate' : 'Activate'}
              </button>
              <button
                onClick={() => onEdit?.(pipeline)}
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
                Edit
              </button>
              <button
                onClick={() => onDelete?.(pipeline)}
                style={{
                  background: '#f3f4f6',
                  color: '#dc2626',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
