import React from 'react';
import EnhancedPipelineBuilder from '../components/EnhancedPipelineBuilder';

const SimplePipelineBuilderPage: React.FC = () => {
  return (
    <div style={{ height: '100%', width: '100%' }}>
      <div style={{ marginBottom: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>
          Visual Pipeline Builder
        </h1>
        <p style={{ 
          marginTop: '0.25rem', 
          fontSize: '0.875rem', 
          color: '#6b7280', 
          marginBottom: '1rem' 
        }}>
          Working version with drag-and-drop, connections, and configuration.
        </p>
      </div>
      <EnhancedPipelineBuilder />
    </div>
  );
};

export default SimplePipelineBuilderPage;
