import { useState, useEffect } from 'react';

export interface PipelineConfig {
  name: string;
  description: string;
  is_active: boolean;
  input_config: {
    type: 'api' | 'file' | 'webhook';
    format: 'json' | 'csv' | 'log' | 'xml';
  };
  processing_config: {
    filters: Array<{
      field: string;
      operator: 'equals' | 'contains' | 'regex' | 'greater_than' | 'less_than';
      value: string;
    }>;
    transformations: Array<{
      type: 'rename' | 'add' | 'remove' | 'format';
      from?: string;
      to?: string;
      field?: string;
      value?: string;
    }>;
    enrichments: Array<{
      type: 'lookup' | 'geoip' | 'timestamp';
      field: string;
      source?: string;
    }>;
  };
  output_config: {
    destinations: Array<{
      type: 'webhook' | 'database' | 'file' | 'kafka';
      name: string;
      url?: string;
      table?: string;
      topic?: string;
    }>;
  };
}

export const usePipelines = () => {
  const [pipelines, setPipelines] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPipelines = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('http://localhost:8000/api/v1/pipelines/', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setPipelines(data);
      } else {
        setError('Failed to fetch pipelines');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const createPipeline = async (config: PipelineConfig) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('http://localhost:8000/api/v1/pipelines/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });
      if (response.ok) {
        const newPipeline = await response.json();
        setPipelines(prev => [...prev, newPipeline]);
        return newPipeline;
      } else {
        const errorData = await response.text();
        setError(`Failed to create pipeline: ${errorData}`);
        return null;
      }
    } catch (err) {
      setError('Network error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updatePipeline = async (id: number, config: Partial<PipelineConfig>) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:8000/api/v1/pipelines/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });
      if (response.ok) {
        const updatedPipeline = await response.json();
        setPipelines(prev => prev.map(p => p.id === id ? updatedPipeline : p));
        return updatedPipeline;
      } else {
        const errorData = await response.text();
        setError(`Failed to update pipeline: ${errorData}`);
        return null;
      }
    } catch (err) {
      setError('Network error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deletePipeline = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:8000/api/v1/pipelines/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        setPipelines(prev => prev.filter(p => p.id !== id));
        return true;
      } else {
        setError('Failed to delete pipeline');
        return false;
      }
    } catch (err) {
      setError('Network error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPipelines();
  }, []);

  return {
    pipelines,
    loading,
    error,
    fetchPipelines,
    createPipeline,
    updatePipeline,
    deletePipeline,
  };
};




