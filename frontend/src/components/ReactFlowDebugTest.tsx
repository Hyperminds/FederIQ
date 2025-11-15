import React from 'react';

const ReactFlowDebugTest: React.FC = () => {
  const [error, setError] = React.useState<string | null>(null);
  const [loaded, setLoaded] = React.useState(false);
  const [showReactFlow, setShowReactFlow] = React.useState(false);
  const [ReactFlowComponent, setReactFlowComponent] = React.useState<any>(null);

  React.useEffect(() => {
    const loadReactFlow = async () => {
      try {
        console.log('Attempting to load ReactFlow...');
        const ReactFlow = await import('reactflow');
        console.log('ReactFlow loaded successfully:', Object.keys(ReactFlow));
        setLoaded(true);
        setReactFlowComponent(ReactFlow);
      } catch (err) {
        console.error('ReactFlow loading error:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    };

    loadReactFlow();
  }, []);

  const createSimpleReactFlow = () => {
    if (!ReactFlowComponent) return null;

    const { ReactFlow: RF, useNodesState, useEdgesState, addEdge, Controls, Background, BackgroundVariant, MiniMap } = ReactFlowComponent;

    const SimpleFlow = () => {
      const [nodes, setNodes, onNodesChange] = useNodesState([
        {
          id: '1',
          type: 'input',
          position: { x: 100, y: 100 },
          data: { label: 'Input Node' },
        },
        {
          id: '2',
          type: 'output',
          position: { x: 300, y: 100 },
          data: { label: 'Output Node' },
        },
      ]);

      const [edges, setEdges, onEdgesChange] = useEdgesState([
        {
          id: 'e1-2',
          source: '1',
          target: '2',
        },
      ]);

      const onConnect = (params: any) => {
        setEdges((eds: any) => addEdge(params, eds));
      };

      return (
        <div style={{ height: '400px', width: '100%', border: '1px solid #e5e7eb', borderRadius: '0.5rem' }}>
          <RF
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
          </RF>
        </div>
      );
    };

    return <SimpleFlow />;
  };

  if (error) {
    return (
      <div style={{ padding: '2rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '0.5rem' }}>
        <h2 style={{ color: '#dc2626', marginBottom: '1rem' }}>ReactFlow Error</h2>
        <p style={{ color: '#991b1b', fontFamily: 'monospace' }}>{error}</p>
        <button 
          onClick={() => window.location.reload()}
          style={{
            marginTop: '1rem',
            padding: '0.5rem 1rem',
            background: '#dc2626',
            color: 'white',
            border: 'none',
            borderRadius: '0.25rem',
            cursor: 'pointer'
          }}
        >
          Reload Page
        </button>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div style={{ padding: '2rem', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '0.5rem' }}>
        <h2 style={{ color: '#0369a1', marginBottom: '1rem' }}>Loading ReactFlow...</h2>
        <p style={{ color: '#0c4a6e' }}>Please wait while ReactFlow loads...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '0.5rem' }}>
      <h2 style={{ color: '#166534', marginBottom: '1rem' }}>ReactFlow Loaded Successfully!</h2>
      <p style={{ color: '#14532d' }}>ReactFlow is working. Check browser console for details.</p>
      
      {!showReactFlow ? (
        <button 
          onClick={() => setShowReactFlow(true)}
          style={{
            marginTop: '1rem',
            padding: '0.5rem 1rem',
            background: '#16a34a',
            color: 'white',
            border: 'none',
            borderRadius: '0.25rem',
            cursor: 'pointer'
          }}
        >
          Create ReactFlow Component
        </button>
      ) : (
        <div style={{ marginTop: '1rem' }}>
          <h3 style={{ color: '#166534', marginBottom: '0.5rem' }}>ReactFlow Component:</h3>
          {createSimpleReactFlow()}
        </div>
      )}
    </div>
  );
};

export default ReactFlowDebugTest;
