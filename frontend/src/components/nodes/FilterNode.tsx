import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

interface FilterNodeData {
  label: string;
  type: string;
  config: {
    field?: string;
    operator?: string;
    value?: string;
    condition?: string;
  };
}

export const FilterNode: React.FC<NodeProps<FilterNodeData>> = ({ data, selected }) => {
  return (
    <div
      style={{
        background: selected ? '#dcfce7' : '#f0fdf4',
        border: selected ? '2px solid #10b981' : '2px solid #86efac',
        borderRadius: '8px',
        padding: '12px',
        minWidth: '150px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        transition: 'all 0.2s'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <div style={{ fontSize: '16px' }}>🔍</div>
        <div style={{ fontSize: '12px', fontWeight: '600', color: '#065f46' }}>
          {data.label}
        </div>
      </div>
      
      <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '4px' }}>
        Type: {data.type}
      </div>
      
      {data.config.field && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          Field: {data.config.field}
        </div>
      )}
      
      {data.config.operator && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          Operator: {data.config.operator}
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
          background: '#10b981',
          width: '8px',
          height: '8px',
          border: '2px solid white'
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: '#10b981',
          width: '8px',
          height: '8px',
          border: '2px solid white'
        }}
      />
    </div>
  );
};
