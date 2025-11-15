import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PipelineNode {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  config: {
    inputType?: string;
    filterType?: string;
    transformType?: string;
    outputType?: string;
    [key: string]: any;
  };
}

interface PipelineEdge {
  id: string;
  from: string;
  to: string;
}

const EnhancedPipelineBuilder: React.FC = () => {
  const [nodes, setNodes] = useState<PipelineNode[]>([
    { 
      id: '1', 
      type: 'input', 
      label: '📥 File Upload', 
      x: 100, 
      y: 100,
      config: { inputType: 'file', format: 'json', path: '/uploads' }
    },
    { 
      id: '2', 
      type: 'filter', 
      label: '🔍 Status Filter', 
      x: 300, 
      y: 100,
      config: { filterType: 'status', condition: 'equals', value: 'success' }
    },
    { 
      id: '3', 
      type: 'transform', 
      label: '🔄 Add Timestamp', 
      x: 500, 
      y: 100,
      config: { transformType: 'add_field', field: 'processed_at', value: 'now()' }
    },
    { 
      id: '4', 
      type: 'output', 
      label: '📤 Database', 
      x: 700, 
      y: 100,
      config: { outputType: 'database', table: 'processed_logs', connection: 'postgres' }
    },
  ]);

  const [edges, setEdges] = useState<PipelineEdge[]>([
    { id: 'e1-2', from: '1', to: '2' },
    { id: 'e2-3', from: '2', to: '3' },
    { id: 'e3-4', from: '3', to: '4' },
  ]);

  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<PipelineNode | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{x: number, y: number, nodeId: string} | null>(null);

  const addNode = (type: string, label: string, config: any) => {
    const newNode: PipelineNode = {
      id: `node-${Date.now()}`,
      type,
      label,
      x: Math.random() * 400 + 100,
      y: Math.random() * 300 + 100,
      config
    };
    setNodes([...nodes, newNode]);
  };

  const deleteNode = (nodeId: string) => {
    setNodes(nodes.filter(n => n.id !== nodeId));
    setEdges(edges.filter(e => e.from !== nodeId && e.to !== nodeId));
    if (selectedNode?.id === nodeId) {
      setSelectedNode(null);
    }
  };

  const connectNodes = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    
    const existingEdge = edges.find(e => e.from === fromId && e.to === toId);
    if (existingEdge) return;
    
    const newEdge: PipelineEdge = {
      id: `edge-${fromId}-${toId}`,
      from: fromId,
      to: toId
    };
    setEdges([...edges, newEdge]);
  };

  const getNodeStyle = (type: string) => {
    switch (type) {
      case 'input':
        return { background: '#dbeafe', border: '2px solid #3b82f6', color: '#1e40af' };
      case 'filter':
        return { background: '#d1fae5', border: '2px solid #10b981', color: '#047857' };
      case 'transform':
        return { background: '#ffedd5', border: '2px solid #f59e0b', color: '#92400e' };
      case 'output':
        return { background: '#fee2e2', border: '2px solid #ef4444', color: '#991b1b' };
      default:
        return { background: '#f3f4f6', border: '2px solid #6b7280', color: '#374151' };
    }
  };

  const handleMouseDown = (nodeId: string) => {
    setDraggedNode(nodeId);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggedNode) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left - 75;
      const y = e.clientY - rect.top - 25;
      
      setNodes(nodes.map(n => 
        n.id === draggedNode ? { ...n, x: Math.max(0, Math.min(x, rect.width - 150)), y: Math.max(0, Math.min(y, rect.height - 50)) } : n
      ));
    }
  };

  const handleMouseUp = () => {
    setDraggedNode(null);
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 200px)' }}>
      {/* Component Palette */}
      <motion.aside 
        initial={{ x: -300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        style={{ 
          width: '250px', 
          padding: '1rem', 
          borderRight: '1px solid #e5e7eb', 
          background: '#f9fafb',
          overflowY: 'auto'
        }}
      >
        <motion.h3 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: '#1f2937' }}
        >
          Pipeline Components
        </motion.h3>
        
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
            Input Sources
          </h4>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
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
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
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
          </motion.button>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
            Filters
          </h4>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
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
          </motion.button>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
            Transformations
          </h4>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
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
          </motion.button>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
            Output Destinations
          </h4>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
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
          </motion.button>
        </div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          style={{ marginTop: '2rem', padding: '1rem', background: '#f3f4f6', borderRadius: '0.5rem' }}
        >
          <h4 style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: '#1f2937' }}>
            Actions
          </h4>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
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
          </motion.button>
        </motion.div>
      </motion.aside>

      {/* Configuration Panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.aside
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            style={{ 
              width: '300px', 
              padding: '1rem', 
              borderRight: '1px solid #e5e7eb', 
              background: '#f9fafb',
              overflowY: 'auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937', margin: 0 }}>
                Configure {selectedNode.label}
              </h3>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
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
              </motion.button>
            </div>
            
            <div style={{ marginBottom: '1rem' }}>
              <h4 style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                Configuration
              </h4>
              {Object.entries(selectedNode.config).map(([key, value]) => (
                <motion.div 
                  key={key} 
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  style={{ marginBottom: '0.75rem' }}
                >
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
                        config: {
                          ...selectedNode.config,
                          [key]: e.target.value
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
                </motion.div>
              ))}
            </div>
            
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              style={{ marginBottom: '1rem', padding: '1rem', background: '#f0f9ff', borderRadius: '0.5rem' }}
            >
              <h4 style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: '#0369a1' }}>
                Connections
              </h4>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setConnectingFrom(selectedNode.id)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  marginBottom: '0.5rem',
                  border: '1px solid #0ea5e9',
                  borderRadius: '0.375rem',
                  background: connectingFrom === selectedNode.id ? '#0ea5e9' : 'white',
                  color: connectingFrom === selectedNode.id ? 'white' : '#0369a1',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}
              >
                {connectingFrom === selectedNode.id ? 'Click target node' : '🔗 Connect to another node'}
              </motion.button>
              <div style={{ fontSize: '0.75rem', color: '#0369a1' }}>
                Connected to: {edges.filter(e => e.from === selectedNode.id).length} nodes<br/>
                Connected from: {edges.filter(e => e.to === selectedNode.id).length} nodes
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              style={{ marginBottom: '1rem', padding: '1rem', background: '#fef2f2', borderRadius: '0.5rem' }}
            >
              <h4 style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: '#dc2626' }}>
                Danger Zone
              </h4>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (confirm('Are you sure you want to delete this node?')) {
                    deleteNode(selectedNode.id);
                  }
                }}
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
                🗑️ Delete Node
              </motion.button>
            </motion.div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Canvas */}
      <div 
        style={{ 
          flexGrow: 1, 
          position: 'relative', 
          background: '#fafafa',
          border: '1px solid #e5e7eb',
          borderRadius: '0.5rem',
          margin: '0 1rem'
        }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Grid background */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            linear-gradient(to right, #e5e7eb 1px, transparent 1px),
            linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
          opacity: 0.3
        }} />
        
        {/* Render edges */}
        <svg style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}>
          {edges.map(edge => {
            const fromNode = nodes.find(n => n.id === edge.from);
            const toNode = nodes.find(n => n.id === edge.to);
            if (!fromNode || !toNode) return null;
            
            return (
              <motion.line
                key={edge.id}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                x1={fromNode.x + 75}
                y1={fromNode.y + 25}
                x2={toNode.x + 25}
                y2={toNode.y + 25}
                stroke="#6b7280"
                strokeWidth="2"
                markerEnd="url(#arrowhead)"
              />
            );
          })}
          
          {/* Arrow marker */}
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon
                points="0 0, 10 3.5, 0 7"
                fill="#6b7280"
              />
            </marker>
          </defs>
        </svg>
        
        {/* Render nodes */}
        <AnimatePresence>
          {nodes.map(node => (
            <motion.div
              key={node.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                position: 'absolute',
                left: node.x,
                top: node.y,
                width: '150px',
                height: '50px',
                borderRadius: '0.5rem',
                padding: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: draggedNode === node.id ? 'grabbing' : 'grab',
                fontSize: '0.875rem',
                fontWeight: '500',
                textAlign: 'center',
                userSelect: 'none',
                boxShadow: draggedNode === node.id ? '0 4px 12px rgba(0,0,0,0.15)' : '0 2px 4px rgba(0,0,0,0.1)',
                ...getNodeStyle(node.type)
              }}
              onMouseDown={() => handleMouseDown(node.id)}
              onClick={() => {
                if (connectingFrom && connectingFrom !== node.id) {
                  connectNodes(connectingFrom, node.id);
                  setConnectingFrom(null);
                } else {
                  setSelectedNode(node);
                  setConnectingFrom(null);
                }
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                setContextMenu({ x: e.clientX, y: e.clientY, nodeId: node.id });
              }}
            >
              <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                {/* Node content */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  height: '100%',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}>
                  {node.label}
                </div>
                
                {/* Node action buttons */}
                <div style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  display: 'flex',
                  gap: '4px',
                  opacity: selectedNode?.id === node.id ? 1 : 0,
                  transition: 'opacity 0.2s ease'
                }}>
                  {/* Connect button */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setConnectingFrom(node.id);
                    }}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      border: 'none',
                      background: connectingFrom === node.id ? '#0ea5e9' : '#10b981',
                      color: 'white',
                      cursor: 'pointer',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}
                    title={connectingFrom === node.id ? 'Click target node to connect' : 'Connect to another node'}
                  >
                    {connectingFrom === node.id ? '✓' : '🔗'}
                  </motion.button>
                  
                  {/* Delete button */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Are you sure you want to delete this node?')) {
                        deleteNode(node.id);
                      }
                    }}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      border: 'none',
                      background: '#ef4444',
                      color: 'white',
                      cursor: 'pointer',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}
                    title="Delete this node"
                  >
                    🗑️
                  </motion.button>
                </div>
                
                {/* Connection indicator */}
                {connectingFrom === node.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    style={{
                      position: 'absolute',
                      top: '-12px',
                      left: '-12px',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: '#0ea5e9',
                      color: 'white',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      animation: 'pulse 2s infinite'
                    }}
                  >
                    ⚡
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {/* Instructions */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'white',
            padding: '0.75rem',
            borderRadius: '0.5rem',
            border: '1px solid #e5e7eb',
            fontSize: '0.875rem',
            color: '#6b7280',
            maxWidth: '200px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}
        >
          💡 <strong>Instructions:</strong><br/>
          • Drag nodes to move them<br/>
          • Click nodes to configure<br/>
          • Right-click for quick actions<br/>
          • Use floating buttons on selected nodes<br/>
          • Add components from sidebar
        </motion.div>
      </div>
      
      {/* Context Menu */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              left: contextMenu.x,
              top: contextMenu.y,
              background: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              zIndex: 1000,
              minWidth: '150px',
              padding: '0.5rem 0'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <motion.button
              whileHover={{ background: '#f3f4f6' }}
              onClick={() => {
                setSelectedNode(nodes.find(n => n.id === contextMenu.nodeId)!);
                setContextMenu(null);
              }}
              style={{
                width: '100%',
                padding: '0.5rem 1rem',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: '0.875rem',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              ⚙️ Configure
            </motion.button>
            <motion.button
              whileHover={{ background: '#f0f9ff' }}
              onClick={() => {
                setConnectingFrom(contextMenu.nodeId);
                setContextMenu(null);
              }}
              style={{
                width: '100%',
                padding: '0.5rem 1rem',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: '0.875rem',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              🔗 Connect
            </motion.button>
            <div style={{ height: '1px', background: '#e5e7eb', margin: '0.25rem 0' }} />
            <motion.button
              whileHover={{ background: '#fef2f2' }}
              onClick={() => {
                if (confirm('Are you sure you want to delete this node?')) {
                  deleteNode(contextMenu.nodeId);
                }
                setContextMenu(null);
              }}
              style={{
                width: '100%',
                padding: '0.5rem 1rem',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: '0.875rem',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#dc2626'
              }}
            >
              🗑️ Delete
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Click outside to close context menu */}
      {contextMenu && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999
          }}
          onClick={() => setContextMenu(null)}
        />
      )}
    </div>
  );
};

export default EnhancedPipelineBuilder;
