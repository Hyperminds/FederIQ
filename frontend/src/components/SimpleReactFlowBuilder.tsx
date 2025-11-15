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

const SimpleReactFlowBuilder: React.FC = () => {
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

  const addNode = (type: string, label: string) => {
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
      {/* Component Palette */}
      <div style={{ 
        width: '200px', 
        padding: '1rem', 
        borderRight: '1px solid #e5e7eb', 
        background: '#f9fafb'
      }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>
          Components
        </h3>
        
        <button
          onClick={() => addNode('input', '📥 New Input')}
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
          Add Input
        </button>
        
        <button
          onClick={() => addNode('output', '📤 New Output')}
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
          Add Output
        </button>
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

export default SimpleReactFlowBuilder;




