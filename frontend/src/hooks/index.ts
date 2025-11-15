import { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';
import { wsService } from '../services/websocket';
import { Pipeline, ProcessingJob, ProcessedData, DashboardMetrics } from '../types';

// Hook for managing authentication state
export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(apiService.isAuthenticated());
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(async (username: string, password: string) => {
    setIsLoading(true);
    try {
      await apiService.login({ username, password });
      const userData = await apiService.getCurrentUser();
      setUser(userData);
      setIsAuthenticated(true);
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    apiService.logout();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  useEffect(() => {
    if (isAuthenticated && !user) {
      apiService.getCurrentUser()
        .then(setUser)
        .catch(() => logout());
    }
  }, [isAuthenticated, user, logout]);

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
  };
};

// Hook for real-time data updates
export const useRealTimeData = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    wsService.connect();

    const handleConnected = () => setIsConnected(true);
    const handleDisconnected = () => setIsConnected(false);
    const handleDataUpdate = () => setLastUpdate(new Date());

    wsService.on('connected', handleConnected);
    wsService.on('disconnected', handleDisconnected);
    wsService.on('data_processed', handleDataUpdate);
    wsService.on('job_completed', handleDataUpdate);
    wsService.on('metrics_updated', handleDataUpdate);

    return () => {
      wsService.off('connected', handleConnected);
      wsService.off('disconnected', handleDisconnected);
      wsService.off('data_processed', handleDataUpdate);
      wsService.off('job_completed', handleDataUpdate);
      wsService.off('metrics_updated', handleDataUpdate);
    };
  }, []);

  return {
    isConnected,
    lastUpdate,
  };
};

// Hook for pipelines data
export const usePipelines = () => {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPipelines = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.getPipelines();
      setPipelines(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch pipelines');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createPipeline = useCallback(async (pipeline: Omit<Pipeline, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newPipeline = await apiService.createPipeline(pipeline);
      setPipelines(prev => [...prev, newPipeline]);
      return newPipeline;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create pipeline');
      throw err;
    }
  }, []);

  const updatePipeline = useCallback(async (id: number, updates: Partial<Pipeline>) => {
    try {
      const updatedPipeline = await apiService.updatePipeline(id, updates);
      setPipelines(prev => prev.map(p => p.id === id ? updatedPipeline : p));
      return updatedPipeline;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update pipeline');
      throw err;
    }
  }, []);

  const deletePipeline = useCallback(async (id: number) => {
    try {
      await apiService.deletePipeline(id);
      setPipelines(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete pipeline');
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchPipelines();
  }, [fetchPipelines]);

  return {
    pipelines,
    isLoading,
    error,
    fetchPipelines,
    createPipeline,
    updatePipeline,
    deletePipeline,
  };
};

// Hook for jobs data
export const useJobs = () => {
  const [jobs, setJobs] = useState<ProcessingJob[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.getJobs();
      setJobs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch jobs');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const retryJob = useCallback(async (id: number) => {
    try {
      const updatedJob = await apiService.retryJob(id);
      setJobs(prev => prev.map(j => j.id === id ? updatedJob : j));
      return updatedJob;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to retry job');
      throw err;
    }
  }, []);

  const deleteJob = useCallback(async (id: number) => {
    try {
      await apiService.deleteJob(id);
      setJobs(prev => prev.filter(j => j.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete job');
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  return {
    jobs,
    isLoading,
    error,
    fetchJobs,
    retryJob,
    deleteJob,
  };
};

// Hook for processed data
export const useProcessedData = (params?: {
  pipeline_id?: number;
  limit?: number;
  offset?: number;
}) => {
  const [data, setData] = useState<ProcessedData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const fetchData = useCallback(async (reset = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await apiService.getProcessedData(params);
      if (reset) {
        setData(result);
      } else {
        setData(prev => [...prev, ...result]);
      }
      setHasMore(result.length === (params?.limit || 50));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setIsLoading(false);
    }
  }, [params]);

  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      fetchData(false);
    }
  }, [isLoading, hasMore, fetchData]);

  useEffect(() => {
    fetchData(true);
  }, [fetchData]);

  return {
    data,
    isLoading,
    error,
    hasMore,
    fetchData,
    loadMore,
  };
};

// Hook for dashboard metrics
export const useDashboardMetrics = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.getDashboardMetrics();
      setMetrics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch metrics');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [fetchMetrics]);

  return {
    metrics,
    isLoading,
    error,
    fetchMetrics,
  };
};

// Hook for data ingestion
export const useDataIngestion = () => {
  const [isIngesting, setIsIngesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ingestData = useCallback(async (pipelineId: number, data: string, format: string = 'json') => {
    setIsIngesting(true);
    setError(null);
    try {
      const result = await apiService.ingestData(pipelineId, { data, format });
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to ingest data';
      setError(errorMessage);
      throw err;
    } finally {
      setIsIngesting(false);
    }
  }, []);

  const uploadFile = useCallback(async (pipelineId: number, file: File, format: string = 'json') => {
    setIsIngesting(true);
    setError(null);
    try {
      const result = await apiService.uploadFile(pipelineId, file, format);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload file';
      setError(errorMessage);
      throw err;
    } finally {
      setIsIngesting(false);
    }
  }, []);

  return {
    isIngesting,
    error,
    ingestData,
    uploadFile,
  };
};




