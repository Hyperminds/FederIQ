import React from 'react';
import { MetricCard } from './MetricCard';
import { useDashboard } from '../hooks/useDashboard';

export const Dashboard: React.FC = () => {
  const {
    pipelineCount,
    loadingPipelines,
    jobCount,
    loadingJobs,
    recordsCount,
    loadingRecords,
    loadAllData
  } = useDashboard();

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <MetricCard
          title="Total Pipelines"
          value={pipelineCount}
          loading={loadingPipelines}
          color="#3b82f6"
        />
        <MetricCard
          title="Active Jobs"
          value={jobCount}
          loading={loadingJobs}
          color="#10b981"
        />
        <MetricCard
          title="Processed Records"
          value={recordsCount}
          loading={loadingRecords}
          color="#f59e0b"
        />
      </div>

      <div style={{
        background: 'white',
        padding: '1.5rem',
        borderRadius: '0.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ color: '#1f2937', marginTop: 0 }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button 
            onClick={loadAllData}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.5rem',
              cursor: 'pointer'
            }}
          >
            Load Data
          </button>
          <button style={{
            background: '#10b981',
            color: 'white',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '0.5rem',
            cursor: 'pointer'
          }}>
            Upload Data
          </button>
          <button style={{
            background: '#f59e0b',
            color: 'white',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '0.5rem',
            cursor: 'pointer'
          }}>
            View Jobs
          </button>
        </div>
      </div>
    </div>
  );
};




