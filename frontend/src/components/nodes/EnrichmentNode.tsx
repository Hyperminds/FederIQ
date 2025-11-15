import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

interface EnrichmentNodeData {
  label: string;
  type: string;
  config: {
    enrichmentType?: string;
    field?: string;
    source?: string;
    mapping?: string;
  };
}

export const EnrichmentNode: React.FC<NodeProps<EnrichmentNodeData>> = ({ data, selected }) => {
  return (
    <div
      style={{
        background: selected ? '#f3e8ff' : '#faf5ff',
        border: selected ? '2px solid #8b5cf6' : '2px solid #c4b5fd',
        borderRadius: '8px',
        padding: '12px',
        minWidth: '150px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        transition: 'all 0.2s'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <div style={{ fontSize: '16px' }}>📊</div>
        <div style={{ fontSize: '12px', fontWeight: '600', color: '#6b21a8' }}>
          {data.label}
        </div>
      </div>
      
      <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '4px' }}>
        Type: {data.type}
      </div>
      
      {data.config.enrichmentType && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          Enrichment: {data.config.enrichmentType}
        </div>
      )}
      
      {data.config.field && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          Field: {data.config.field}
        </div>
      )}
      
      {data.config.source && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          Source: {data.config.source}
        </div>
      )}
      
      {data.config.mapping && (
        <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '2px' }}>
          Mapping: {data.config.mapping}
        </div>
      )}
      
      <Handle
        type="target"
        position={Position.Left}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white'
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white'
        }}
      />
    </div>
  );
};
