import React, { useState } from 'react';
import { PipelineForm } from '../components/PipelineForm';
import type { PipelineFormData } from '../components/PipelineForm';
import { PipelineList } from '../components/PipelineList';
import { usePipelines } from '../hooks/usePipelines';

const PipelinesPage: React.FC = () => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { pipelines, loading, error, createPipeline, deletePipeline, updatePipeline } = usePipelines();

  const handleCreatePipeline = async (data: PipelineFormData) => {
    const result = await createPipeline(data);
    if (result) {
      setShowCreateForm(false);
    }
  };

  const handleDeletePipeline = async (pipeline: any) => {
    if (window.confirm(`Are you sure you want to delete "${pipeline.name}"?`)) {
      await deletePipeline(pipeline.id);
    }
  };

  const handleToggleActive = async (pipeline: any) => {
    await updatePipeline(pipeline.id, { is_active: !pipeline.is_active });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>Pipelines</h1>
          <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#6b7280' }}>
            Manage your data processing pipelines
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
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
          Create Pipeline
        </button>
      </div>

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

      {showCreateForm ? (
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', margin: 0 }}>Create New Pipeline</h2>
            <button
              onClick={() => setShowCreateForm(false)}
              style={{ color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <svg style={{ height: '1.5rem', width: '1.5rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <PipelineForm
            onSubmit={handleCreatePipeline}
            loading={loading}
            onCancel={() => setShowCreateForm(false)}
          />
        </div>
      ) : (
        <PipelineList
          pipelines={pipelines}
          loading={loading}
          onDelete={handleDeletePipeline}
          onToggleActive={handleToggleActive}
        />
      )}
    </div>
  );
};

export default PipelinesPage;
