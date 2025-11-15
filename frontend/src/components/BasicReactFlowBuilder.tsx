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

const BasicReactFlowBuilder: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([
    {
      id: '1',
      type: 'input',
      position: { x: 100, y: 100 },
      data: { label: '📥 Input Source' },
    },
    {
      id: '2',
      type: 'default',
      position: { x: 400, y: 100 },
      data: { label: '🔍 Filter' },
    },
    {
      id: '3',
      type: 'default',
      position: { x: 700, y: 100 },
      data: { label: '🔄 Transform' },
    },
    {
      id: '4',
      type: 'output',
      position: { x: 1000, y: 100 },
      data: { label: '📤 Output' },
    },
  ]);

  const [edges, setEdges, onEdgesChange] = useEdgesState([
    {
      id: 'e1-2',
      source: '1',
      target: '2',
    },
    {
      id: 'e2-3',
      source: '2',
      target: '3',
    },
    {
      id: 'e3-4',
      source: '3',
      target: '4',
    },
  ]);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge(params, eds));
  }, [setEdges]);

  const addNode = (label: string) => {
    const newNode: Node = {
      id: `node-${Date.now()}`,
      type: 'default',
      position: { 
        x: Math.random() * 400 + 200, 
        y: Math.random() * 300 + 200 
      },
      data: { label },
    };
    setNodes((nds) => nds.concat(newNode));
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 200px)' }}>
      {/* Simple Sidebar */}
      <div style={{ 
        width: '200px', 
        padding: '1rem', 
        borderRight: '1px solid #e5e7eb', 
        background: '#f9fafb'
      }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>
          Add Components
        </h3>
        
        <button
          onClick={() => addNode('📥 New Input')}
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
          📥 Add Input
        </button>
        
        <button
          onClick={() => addNode('🔍 New Filter')}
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
          🔍 Add Filter
        </button>
        
        <button
          onClick={() => addNode('🔄 New Transform')}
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
          🔄 Add Transform
        </button>
        
        <button
          onClick={() => addNode('📤 New Output')}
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
          📤 Add Output
        </button>
        
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#f3f4f6', borderRadius: '0.5rem' }}>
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
      </div>

      {/* ReactFlow Canvas */}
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

export default BasicReactFlowBuilder;




