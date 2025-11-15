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

const Step1ReactFlowBuilder: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([
    {
      id: '1',
      type: 'input',
      position: { x: 100, y: 100 },
      data: { label: '📥 Input Source' },
    },
    {
      id: '2',
      type: 'output',
      position: { x: 400, y: 100 },
      data: { label: '📤 Output Destination' },
    },
  ]);

  const [edges, setEdges, onEdgesChange] = useEdgesState([
    {
      id: 'e1-2',
      source: '1',
      target: '2',
    },
  ]);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge(params, eds));
  }, [setEdges]);

  const addNode = (label: string, type: string) => {
    const newNode: Node = {
      id: `node-${Date.now()}`,
      type: type as any,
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
          Step 1: Add Nodes
        </h3>
        
        <button
          onClick={() => addNode('📥 New Input', 'input')}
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
          onClick={() => addNode('📤 New Output', 'output')}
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
          <h4 style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>
            Step 1 Features:
          </h4>
          <ul style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0, paddingLeft: '1rem' }}>
            <li>✅ Add nodes</li>
            <li>✅ Drag nodes</li>
            <li>✅ Connect nodes</li>
            <li>✅ Zoom & pan</li>
            <li>✅ Minimap</li>
          </ul>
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

export default Step1ReactFlowBuilder;
