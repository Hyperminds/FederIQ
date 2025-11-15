import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

interface TransformNodeData {
  label: string;
  type: string;
  config: {
    operation?: string;
    fromField?: string;
    toField?: string;
    value?: string;
    format?: string;
  };
}

export const TransformNode: React.FC<NodeProps<TransformNodeData>> = ({ data, selected }) => {
  return (
    <div
      style={{
        background: selected ? '#fef3c7' : '#fffbeb',
        border: selected ? '2px solid #f59e0b' : '2px solid #fcd34d',
        borderRadius: '8px',
        padding: '12px',
        minWidth: '150px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        transition: 'all 0.2s'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <div style={{ fontSize: '16px' }}>🔄</div>
        <div style={{ fontSize: '12px', fontWeight: '600', color: '#92400e' }}>
          {data.label}
        </div>
      </div>
      
      <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '4px' }}>
        Type: {data.type}
      </div>
      
      {data.config.operation && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          Operation: {data.config.operation}
        </div>
      )}
      
      {data.config.fromField && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          From: {data.config.fromField}
        </div>
      )}
      
      {data.config.toField && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          To: {data.config.toField}
        </div>
      )}
      
      {data.config.value && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          Value: {data.config.value}
        </div>
      )}
      
      <Handle
        type="target"
        position={Position.Left}
        style={{
          background: '#f59e0b',
          width: '8px',
          height: '8px',
          border: '2px solid white'
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: '#f59e0b',
          width: '8px',
          height: '8px',
          border: '2px solid white'
        }}
      />
    </div>
  );
};
