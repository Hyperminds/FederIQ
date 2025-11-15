import React, { useState } from 'react';
import { Dashboard } from './Dashboard';
import PipelinesPage from '../pages/PipelinesPage';
import DataIngestionPage from '../pages/DataIngestionPage';
import JobsPage from '../pages/JobsPage';
import DataBrowserPage from '../pages/DataBrowserPage';
import ReactFlowTestPage from '../pages/ReactFlowTestPage';

interface DashboardViewProps {
  user: any;
  onLogout: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ user, onLogout }) => {
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'pipelines' | 'ingestion' | 'jobs' | 'data' | 'test'>('dashboard');

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#f8fafc',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: 'white',
        padding: '1rem 2rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <h1 style={{ color: '#1f2937', margin: 0 }}>LogFlow Dashboard</h1>
          <nav style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => setCurrentPage('dashboard')}
              style={{
                padding: '0.5rem 0.75rem',
                borderRadius: '0.5rem',
                border: 'none',
                background: currentPage === 'dashboard' ? '#3b82f6' : 'transparent',
                color: currentPage === 'dashboard' ? 'white' : '#6b7280',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '0.875rem'
              }}
            >
              Dashboard
            </button>
            <button
              onClick={() => setCurrentPage('pipelines')}
              style={{
                padding: '0.5rem 0.75rem',
                borderRadius: '0.5rem',
                border: 'none',
                background: currentPage === 'pipelines' ? '#3b82f6' : 'transparent',
                color: currentPage === 'pipelines' ? 'white' : '#6b7280',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '0.875rem'
              }}
            >
              Pipelines
            </button>
            <button
              onClick={() => setCurrentPage('ingestion')}
              style={{
                padding: '0.5rem 0.75rem',
                borderRadius: '0.5rem',
                border: 'none',
                background: currentPage === 'ingestion' ? '#3b82f6' : 'transparent',
                color: currentPage === 'ingestion' ? 'white' : '#6b7280',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '0.875rem'
              }}
            >
              Ingestion
            </button>
            <button
              onClick={() => setCurrentPage('jobs')}
              style={{
                padding: '0.5rem 0.75rem',
                borderRadius: '0.5rem',
                border: 'none',
                background: currentPage === 'jobs' ? '#3b82f6' : 'transparent',
                color: currentPage === 'jobs' ? 'white' : '#6b7280',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '0.875rem'
              }}
            >
              Jobs
            </button>
            <button
              onClick={() => setCurrentPage('data')}
              style={{
                padding: '0.5rem 0.75rem',
                borderRadius: '0.5rem',
                border: 'none',
                background: currentPage === 'data' ? '#3b82f6' : 'transparent',
                color: currentPage === 'data' ? 'white' : '#6b7280',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '0.875rem'
              }}
            >
              Data Browser
            </button>
            <button
              onClick={() => setCurrentPage('visual')}
              style={{
                padding: '0.5rem 0.75rem',
                borderRadius: '0.5rem',
                border: 'none',
                background: currentPage === 'visual' ? '#3b82f6' : 'transparent',
                color: currentPage === 'visual' ? 'white' : '#6b7280',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '0.875rem'
              }}
            >
              Visual Builder
            </button>
            <button
              onClick={() => setCurrentPage('test')}
              style={{
                padding: '0.5rem 0.75rem',
                borderRadius: '0.5rem',
                border: 'none',
                background: currentPage === 'test' ? '#3b82f6' : 'transparent',
                color: currentPage === 'test' ? 'white' : '#6b7280',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '0.875rem'
              }}
            >
              ReactFlow Test
            </button>
          </nav>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: '#6b7280' }}>Welcome, {user?.username}</span>
          <button 
            onClick={onLogout}
            style={{
              background: '#ef4444',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              cursor: 'pointer'
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ padding: '2rem' }}>
        {currentPage === 'dashboard' ? <Dashboard /> : 
         currentPage === 'pipelines' ? <PipelinesPage /> : 
         currentPage === 'ingestion' ? <DataIngestionPage /> :
         currentPage === 'jobs' ? <JobsPage /> :
         currentPage === 'data' ? <DataBrowserPage /> :
         <ReactFlowTestPage />}
      </div>
    </div>
  );
};
