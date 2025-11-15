import React, { useState, useCallback, useRef } from 'react';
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
} from 'reactflow';
import 'reactflow/dist/base.css';

// Import our custom node components
import { InputNode } from './nodes/InputNode';
import { FilterNode } from './nodes/FilterNode';
import { TransformNode } from './nodes/TransformNode';
import { EnrichmentNode } from './nodes/EnrichmentNode';
import { OutputNode } from './nodes/OutputNode';

// Import our custom edge component
import { CustomEdge } from './edges/CustomEdge';

// Define node types
const nodeTypes: NodeTypes = {
  input: InputNode,
  filter: FilterNode,
  transform: TransformNode,
  enrichment: EnrichmentNode,
  output: OutputNode,
};

// Define edge types
const edgeTypes: EdgeTypes = {
  custom: CustomEdge,
};

// Initial nodes
const initialNodes: Node[] = [
  {
    id: '1',
    type: 'input',
    position: { x: 100, y: 100 },
    data: { 
      label: 'API Input',
      type: 'api',
      config: { format: 'json', endpoint: '/api/logs' }
    },
  },
  {
    id: '2',
    type: 'output',
    position: { x: 800, y: 100 },
    data: { 
      label: 'Database Output',
      type: 'database',
      config: { table: 'processed_logs' }
    },
  },
];

// Initial edges
const initialEdges: Edge[] = [
  {
    id: 'e1-2',
    source: '1',
    target: '2',
    type: 'custom',
    animated: true,
  },
];

interface PipelineBuilderProps {
  onSave: (pipeline: any) => void;
  onCancel: () => void;
  initialPipeline?: any;
}

export const PipelineBuilder: React.FC<PipelineBuilderProps> = ({
  onSave,
  onCancel,
  initialPipeline
}) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isValid, setIsValid] = useState(true);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Handle connections between nodes
  const onConnect = useCallback(
    (params: Connection) => {
      const newEdge = {
        ...params,
        id: `e${params.source}-${params.target}`,
        type: 'custom',
        animated: true,
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  // Handle node selection
  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  // Validate pipeline
  const validatePipeline = useCallback(() => {
    const errors: string[] = [];
    
    // Check if there's at least one input and one output
    const inputNodes = nodes.filter(node => node.type === 'input');
    const outputNodes = nodes.filter(node => node.type === 'output');
    
    if (inputNodes.length === 0) {
      errors.push('Pipeline must have at least one input source');
    }
    
    if (outputNodes.length === 0) {
      errors.push('Pipeline must have at least one output destination');
    }
    
    // Check if all nodes are connected
    const connectedNodes = new Set();
    edges.forEach(edge => {
      connectedNodes.add(edge.source);
      connectedNodes.add(edge.target);
    });
    
    const isolatedNodes = nodes.filter(node => 
      !connectedNodes.has(node.id) && 
      !(node.type === 'input' && outputNodes.length > 0) &&
      !(node.type === 'output' && inputNodes.length > 0)
    );
    
    if (isolatedNodes.length > 0) {
      errors.push('All nodes must be connected in the pipeline');
    }
    
    setValidationErrors(errors);
    setIsValid(errors.length === 0);
    
    return errors.length === 0;
  }, [nodes, edges]);

  // Update node data
  const updateNodeData = useCallback((nodeId: string, newData: any) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...newData } }
          : node
      )
    );
  }, [setNodes]);

  // Add new node
  const addNode = useCallback((type: string, position: { x: number; y: number }) => {
    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type,
      position,
      data: { 
        label: `${type.charAt(0).toUpperCase() + type.slice(1)} Node`,
        type,
        config: {}
      },
    };
    setNodes((nds) => [...nds, newNode]);
  }, [setNodes]);

  // Delete selected node
  const deleteSelectedNode = useCallback(() => {
    if (selectedNode) {
      setNodes((nds) => nds.filter((node) => node.id !== selectedNode.id));
      setEdges((eds) => eds.filter((edge) => 
        edge.source !== selectedNode.id && edge.target !== selectedNode.id
      ));
      setSelectedNode(null);
    }
  }, [selectedNode, setNodes, setEdges]);

  // Save pipeline
  const handleSave = useCallback(() => {
    if (validatePipeline()) {
      const pipeline = {
        name: 'Visual Pipeline',
        description: 'Pipeline created with visual builder',
        nodes,
        edges,
        is_active: true,
        input_config: nodes.find(n => n.type === 'input')?.data || {},
        output_config: nodes.filter(n => n.type === 'output').map(n => n.data),
        processing_config: {
          filters: nodes.filter(n => n.type === 'filter').map(n => n.data),
          transformations: nodes.filter(n => n.type === 'transform').map(n => n.data),
          enrichments: nodes.filter(n => n.type === 'enrichment').map(n => n.data),
        }
      };
      onSave(pipeline);
    }
  }, [nodes, edges, validatePipeline, onSave]);

  // Component palette
  const ComponentPalette = () => (
    <div style={{
      position: 'absolute',
      left: '20px',
      top: '20px',
      background: 'white',
      borderRadius: '8px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      padding: '16px',
      zIndex: 1000,
      minWidth: '200px'
    }}>
      <h3 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
        Components
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>INPUTS</span>
          <button
            onClick={() => addNode('input', { x: 200, y: 200 })}
            style={{
              padding: '8px 12px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📥 API Input
          </button>
          <button
            onClick={() => addNode('input', { x: 200, y: 250 })}
            style={{
              padding: '8px 12px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📁 File Input
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>PROCESSING</span>
          <button
            onClick={() => addNode('filter', { x: 400, y: 200 })}
            style={{
              padding: '8px 12px',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            🔍 Filter
          </button>
          <button
            onClick={() => addNode('transform', { x: 400, y: 250 })}
            style={{
              padding: '8px 12px',
              background: '#f59e0b',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            🔄 Transform
          </button>
          <button
            onClick={() => addNode('enrichment', { x: 400, y: 300 })}
            style={{
              padding: '8px 12px',
              background: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📊 Enrichment
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>OUTPUTS</span>
          <button
            onClick={() => addNode('output', { x: 600, y: 200 })}
            style={{
              padding: '8px 12px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📤 Database
          </button>
          <button
            onClick={() => addNode('output', { x: 600, y: 250 })}
            style={{
              padding: '8px 12px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            🔗 Webhook
          </button>
        </div>
      </div>
    </div>
  );

  // Properties panel
  const PropertiesPanel = () => (
    <div style={{
      position: 'absolute',
      right: '20px',
      top: '20px',
      background: 'white',
      borderRadius: '8px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      padding: '16px',
      zIndex: 1000,
      minWidth: '300px',
      maxHeight: '80vh',
      overflow: 'auto'
    }}>
      <h3 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
        Properties
      </h3>
      
      {selectedNode ? (
        <div>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '4px' }}>
              Node Label
            </label>
            <input
              type="text"
              value={selectedNode.data.label}
              onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '12px'
              }}
            />
          </div>
          
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '4px' }}>
              Node Type
            </label>
            <input
              type="text"
              value={selectedNode.data.type}
              disabled
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '12px',
                background: '#f9fafb',
                color: '#6b7280'
              }}
            />
          </div>

          <button
            onClick={deleteSelectedNode}
            style={{
              width: '100%',
              padding: '8px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              marginTop: '8px'
            }}
          >
            Delete Node
          </button>
        </div>
      ) : (
        <p style={{ color: '#6b7280', fontSize: '12px', margin: 0 }}>
          Select a node to edit its properties
        </p>
      )}
    </div>
  );

  // Validation panel
  const ValidationPanel = () => (
    <div style={{
      position: 'absolute',
      bottom: '20px',
      left: '20px',
      right: '20px',
      background: 'white',
      borderRadius: '8px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      padding: '16px',
      zIndex: 1000
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
            Pipeline Validation
          </h3>
          {validationErrors.length > 0 ? (
            <div style={{ color: '#ef4444', fontSize: '12px' }}>
              {validationErrors.map((error, index) => (
                <div key={index}>• {error}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#10b981', fontSize: '12px' }}>
              ✅ Pipeline is valid and ready to save
            </div>
          )}
        </div>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={onCancel}
            style={{
              padding: '8px 16px',
              background: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!isValid}
            style={{
              padding: '8px 16px',
              background: isValid ? '#3b82f6' : '#9ca3af',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: isValid ? 'pointer' : 'not-allowed'
            }}
          >
            Save Pipeline
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative' }}>
      <ComponentPalette />
      <PropertiesPanel />
      <ValidationPanel />
      
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        attributionPosition="bottom-left"
      >
        <Controls />
        <MiniMap />
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
      </ReactFlow>
    </div>
  );
};
