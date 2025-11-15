import React, { useState, useCallback } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  BackgroundVariant,
  MiniMap,
  NodeTypes,
  EdgeTypes,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/base.css';

// Custom Node Components
const InputNode = ({ data, selected }: any) => (
  <div
    style={{
      background: '#dbeafe',
      border: `2px solid ${selected ? '#1e40af' : '#3b82f6'}`,
      borderRadius: '8px',
      padding: '12px',
      minWidth: '150px',
      textAlign: 'center',
      boxShadow: selected ? '0 4px 12px rgba(59, 130, 246, 0.3)' : '0 2px 4px rgba(0,0,0,0.1)',
    }}
  >
    <div style={{ fontWeight: '600', color: '#1e40af', marginBottom: '4px' }}>
      {data.label}
    </div>
    <div style={{ fontSize: '12px', color: '#3b82f6' }}>
      {data.config?.inputType || 'Input Source'}
    </div>
  </div>
);

const FilterNode = ({ data, selected }: any) => (
  <div
    style={{
      background: '#d1fae5',
      border: `2px solid ${selected ? '#047857' : '#10b981'}`,
      borderRadius: '8px',
      padding: '12px',
      minWidth: '150px',
      textAlign: 'center',
      boxShadow: selected ? '0 4px 12px rgba(16, 185, 129, 0.3)' : '0 2px 4px rgba(0,0,0,0.1)',
    }}
  >
    <div style={{ fontWeight: '600', color: '#047857', marginBottom: '4px' }}>
      {data.label}
    </div>
    <div style={{ fontSize: '12px', color: '#10b981' }}>
      {data.config?.filterType || 'Filter'}
    </div>
  </div>
);

const TransformNode = ({ data, selected }: any) => (
  <div
    style={{
      background: '#ffedd5',
      border: `2px solid ${selected ? '#92400e' : '#f59e0b'}`,
      borderRadius: '8px',
      padding: '12px',
      minWidth: '150px',
      textAlign: 'center',
      boxShadow: selected ? '0 4px 12px rgba(245, 158, 11, 0.3)' : '0 2px 4px rgba(0,0,0,0.1)',
    }}
  >
    <div style={{ fontWeight: '600', color: '#92400e', marginBottom: '4px' }}>
      {data.label}
    </div>
    <div style={{ fontSize: '12px', color: '#f59e0b' }}>
      {data.config?.transformType || 'Transform'}
    </div>
  </div>
);

const OutputNode = ({ data, selected }: any) => (
  <div
    style={{
      background: '#fee2e2',
      border: `2px solid ${selected ? '#991b1b' : '#ef4444'}`,
      borderRadius: '8px',
      padding: '12px',
      minWidth: '150px',
      textAlign: 'center',
      boxShadow: selected ? '0 4px 12px rgba(239, 68, 68, 0.3)' : '0 2px 4px rgba(0,0,0,0.1)',
    }}
  >
    <div style={{ fontWeight: '600', color: '#991b1b', marginBottom: '4px' }}>
      {data.label}
    </div>
    <div style={{ fontSize: '12px', color: '#ef4444' }}>
      {data.config?.outputType || 'Output'}
    </div>
  </div>
);

const nodeTypes: NodeTypes = {
  input: InputNode,
  filter: FilterNode,
  transform: TransformNode,
  output: OutputNode,
};

const ReactFlowPipelineBuilder: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([
    {
      id: '1',
      type: 'input',
      position: { x: 100, y: 100 },
      data: { 
        label: '📥 File Upload',
        config: { inputType: 'file', format: 'json', path: '/uploads' }
      },
    },
    {
      id: '2',
      type: 'filter',
      position: { x: 400, y: 100 },
      data: { 
        label: '🔍 Status Filter',
        config: { filterType: 'status', condition: 'equals', value: 'success' }
      },
    },
    {
      id: '3',
      type: 'transform',
      position: { x: 700, y: 100 },
      data: { 
        label: '🔄 Add Timestamp',
        config: { transformType: 'add_field', field: 'processed_at', value: 'now()' }
      },
    },
    {
      id: '4',
      type: 'output',
      position: { x: 1000, y: 100 },
      data: { 
        label: '📤 Database',
        config: { outputType: 'database', table: 'processed_logs', connection: 'postgres' }
      },
    },
  ]);

  const [edges, setEdges, onEdgesChange] = useEdgesState([
    {
      id: 'e1-2',
      source: '1',
      target: '2',
      type: 'smoothstep',
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: '#6b7280',
      },
    },
    {
      id: 'e2-3',
      source: '2',
      target: '3',
      type: 'smoothstep',
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: '#6b7280',
      },
    },
    {
      id: 'e3-4',
      source: '3',
      target: '4',
      type: 'smoothstep',
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: '#6b7280',
      },
    },
  ]);

  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge({
      ...params,
      type: 'smoothstep',
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: '#6b7280',
      },
    }, eds));
  }, [setEdges]);

  const addNode = (type: string, label: string, config: any) => {
    const newNode: Node = {
      id: `node-${Date.now()}`,
      type: type as any,
      position: { 
        x: Math.random() * 400 + 200, 
        y: Math.random() * 300 + 200 
      },
      data: { label, config },
    };
    setNodes((nds) => nds.concat(newNode));
  };

  const deleteSelectedNodes = () => {
    if (selectedNode) {
      setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id));
      setEdges((eds) => eds.filter((e) => e.source !== selectedNode.id && e.target !== selectedNode.id));
      setSelectedNode(null);
    }
  };

  const onNodeClick = (event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  };

  const onPaneClick = () => {
    setSelectedNode(null);
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 200px)' }}>
      {/* Component Palette */}
      <div style={{ 
        width: '250px', 
        padding: '1rem', 
        borderRight: '1px solid #e5e7eb', 
        background: '#f9fafb',
        overflowY: 'auto'
      }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: '#1f2937' }}>
          Pipeline Components
        </h3>
        
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
            Input Sources
          </h4>
          <button
            onClick={() => addNode('input', '📥 File Upload', { inputType: 'file', format: 'json', path: '/uploads' })}
            style={{
              width: '100%',
              padding: '0.75rem',
              marginBottom: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              background: '#dbeafe',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#1e40af'
            }}
          >
            📥 File Upload (JSON)
          </button>
          <button
            onClick={() => addNode('input', '🌐 HTTP API', { inputType: 'http', endpoint: '/api/ingest', method: 'POST' })}
            style={{
              width: '100%',
              padding: '0.75rem',
              marginBottom: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              background: '#dbeafe',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#1e40af'
            }}
          >
            🌐 HTTP API Endpoint
          </button>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
            Filters
          </h4>
          <button
            onClick={() => addNode('filter', '🔍 Status Filter', { filterType: 'status', condition: 'equals', value: 'success' })}
            style={{
              width: '100%',
              padding: '0.75rem',
              marginBottom: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              background: '#d1fae5',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#047857'
            }}
          >
            🔍 Status = Success
          </button>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
            Transformations
          </h4>
          <button
            onClick={() => addNode('transform', '🔄 Add Timestamp', { transformType: 'add_field', field: 'processed_at', value: 'now()' })}
            style={{
              width: '100%',
              padding: '0.75rem',
              marginBottom: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              background: '#ffedd5',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#92400e'
            }}
          >
            🔄 Add Timestamp
          </button>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
            Output Destinations
          </h4>
          <button
            onClick={() => addNode('output', '📤 Database', { outputType: 'database', table: 'processed_logs', connection: 'postgres' })}
            style={{
              width: '100%',
              padding: '0.75rem',
              marginBottom: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              background: '#fee2e2',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#991b1b'
            }}
          >
            📤 PostgreSQL Database
          </button>
        </div>

        <div style={{ marginTop: '2rem', padding: '1rem', background: '#f3f4f6', borderRadius: '0.5rem' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: '#1f2937' }}>
            Actions
          </h4>
          <button
            onClick={() => {
              console.log('Pipeline nodes:', nodes);
              console.log('Pipeline edges:', edges);
              alert('Pipeline saved! Check console for details.');
            }}
            style={{
              width: '100%',
              padding: '0.5rem',
              marginBottom: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              background: '#3b82f6',
              color: 'white',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            💾 Save Pipeline
          </button>
          {selectedNode && (
            <button
              onClick={deleteSelectedNodes}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #dc2626',
                borderRadius: '0.375rem',
                background: '#dc2626',
                color: 'white',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              🗑️ Delete Selected
            </button>
          )}
        </div>
      </div>

      {/* Configuration Panel */}
      {selectedNode && (
        <div style={{ 
          width: '300px', 
          padding: '1rem', 
          borderRight: '1px solid #e5e7eb', 
          background: '#f9fafb',
          overflowY: 'auto'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937', margin: 0 }}>
              Configure {selectedNode.data.label}
            </h3>
            <button
              onClick={() => setSelectedNode(null)}
              style={{
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '0.25rem',
                padding: '0.25rem 0.5rem',
                cursor: 'pointer',
                fontSize: '0.75rem'
              }}
            >
              ✕
            </button>
          </div>
          
          <div style={{ marginBottom: '1rem' }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
              Configuration
            </h4>
            {Object.entries(selectedNode.data.config || {}).map(([key, value]) => (
              <div key={key} style={{ marginBottom: '0.75rem' }}>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.75rem', 
                  fontWeight: '500', 
                  color: '#6b7280', 
                  marginBottom: '0.25rem',
                  textTransform: 'capitalize'
                }}>
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </label>
                <input
                  type="text"
                  value={String(value)}
                  onChange={(e) => {
                    const updatedNode = {
                      ...selectedNode,
                      data: {
                        ...selectedNode.data,
                        config: {
                          ...selectedNode.data.config,
                          [key]: e.target.value
                        }
                      }
                    };
                    setSelectedNode(updatedNode);
                    setNodes(nodes.map(n => n.id === selectedNode.id ? updatedNode : n));
                  }}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    background: 'white'
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ReactFlow Canvas */}
      <div style={{ flexGrow: 1, height: '100%' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          fitView
          attributionPosition="bottom-left"
        >
          <Controls />
          <MiniMap 
            nodeColor={(node) => {
              switch (node.type) {
                case 'input': return '#dbeafe';
                case 'filter': return '#d1fae5';
                case 'transform': return '#ffedd5';
                case 'output': return '#fee2e2';
                default: return '#f3f4f6';
              }
            }}
            style={{
              background: '#f8fafc',
              border: '1px solid #e5e7eb',
            }}
          />
          <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
        </ReactFlow>
      </div>
    </div>
  );
};

export default ReactFlowPipelineBuilder;




