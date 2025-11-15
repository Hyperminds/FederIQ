import React from 'react';
import ReactFlowDebugTest from '../components/ReactFlowDebugTest';

const ReactFlowTestPage: React.FC = () => {
  return (
    <div style={{ height: '100%', width: '100%' }}>
      <div style={{ marginBottom: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>
          ReactFlow Debug Test
        </h1>
        <p style={{ 
          marginTop: '0.25rem', 
          fontSize: '0.875rem', 
          color: '#6b7280', 
          marginBottom: '1rem' 
        }}>
          This will test ReactFlow loading and show any errors.
        </p>
      </div>
      <ReactFlowDebugTest />
    </div>
  );
};

export default ReactFlowTestPage;
