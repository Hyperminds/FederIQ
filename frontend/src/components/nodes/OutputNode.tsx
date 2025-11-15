import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

interface OutputNodeData {
  label: string;
  type: string;
  config: {
    destination?: string;
    table?: string;
    url?: string;
    format?: string;
  };
}

export const OutputNode: React.FC<NodeProps<OutputNodeData>> = ({ data, selected }) => {
  return (
    <div
      style={{
        background: selected ? '#fee2e2' : '#fef2f2',
        border: selected ? '2px solid #ef4444' : '2px solid #fca5a5',
        borderRadius: '8px',
        padding: '12px',
        minWidth: '150px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        transition: 'all 0.2s'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <div style={{ fontSize: '16px' }}>📤</div>
        <div style={{ fontSize: '12px', fontWeight: '600', color: '#991b1b' }}>
          {data.label}
        </div>
      </div>
      
      <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '4px' }}>
        Type: {data.type}
      </div>
      
      {data.config.destination && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          Destination: {data.config.destination}
        </div>
      )}
      
      {data.config.table && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          Table: {data.config.table}
        </div>
      )}
      
      {data.config.url && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          URL: {data.config.url}
        </div>
      )}
      
      {data.config.format && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          Format: {data.config.format}
        </div>
      )}
      
      <Handle
        type="target"
        position={Position.Left}
        style={{
          background: '#ef4444',
          width: '8px',
          height: '8px',
          border: '2px solid white'
        }}
      />
    </div>
  );
};
