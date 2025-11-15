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
} from 'reactflow';
import 'reactflow/dist/base.css';

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'input',
    data: { label: '📥 Input Source' },
    position: { x: 100, y: 100 },
  },
  {
    id: '2',
    data: { label: '🔍 Filter' },
    position: { x: 300, y: 100 },
  },
  {
    id: '3',
    data: { label: '🔄 Transform' },
    position: { x: 500, y: 100 },
  },
  {
    id: '4',
    type: 'output',
    data: { label: '📤 Output' },
    position: { x: 700, y: 100 },
  },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2' },
  { id: 'e2-3', source: '2', target: '3' },
  { id: 'e3-4', source: '3', target: '4' },
];

const VisualPipelineBuilder: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback((params: Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 200px)' }}>
      {/* Component Palette */}
      <aside style={{ 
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
            Add Components
          </h4>
          <button
            onClick={() => {
              const newNode: Node = {
                id: `node-${Date.now()}`,
                type: 'input',
                data: { label: '📥 New Input' },
                position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
              };
              setNodes((nds) => nds.concat(newNode));
            }}
            style={{
              width: '100%',
              padding: '0.75rem',
              marginBottom: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              background: '#dbeafe',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            📥 Add Input
          </button>
          <button
            onClick={() => {
              const newNode: Node = {
                id: `node-${Date.now()}`,
                type: 'default',
                data: { label: '🔍 New Filter' },
                position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
              };
              setNodes((nds) => nds.concat(newNode));
            }}
            style={{
              width: '100%',
              padding: '0.75rem',
              marginBottom: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              background: '#d1fae5',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            🔍 Add Filter
          </button>
          <button
            onClick={() => {
              const newNode: Node = {
                id: `node-${Date.now()}`,
                type: 'output',
                data: { label: '📤 New Output' },
                position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
              };
              setNodes((nds) => nds.concat(newNode));
            }}
            style={{
              width: '100%',
              padding: '0.75rem',
              marginBottom: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              background: '#fee2e2',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            📤 Add Output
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
        </div>
      </aside>

      {/* React Flow Canvas */}
      <div style={{ flexGrow: 1, height: '100%' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <Controls />
          <MiniMap />
          <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
        </ReactFlow>
      </div>
    </div>
  );
};

export default VisualPipelineBuilder;