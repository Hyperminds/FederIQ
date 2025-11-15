import { useState, useEffect } from 'react';

export const useDashboard = () => {
  const [pipelineCount, setPipelineCount] = useState(0);
  const [loadingPipelines, setLoadingPipelines] = useState(false);
  const [jobCount, setJobCount] = useState(0);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [recordsCount, setRecordsCount] = useState(0);
  const [loadingRecords, setLoadingRecords] = useState(false);

  const fetchPipelines = async () => {
    setLoadingPipelines(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('http://localhost:8000/api/v1/pipelines/', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        const pipelines = await response.json();
        setPipelineCount(pipelines.length);
      }
    } catch (error) {
      console.error('Failed to fetch pipelines:', error);
    } finally {
      setLoadingPipelines(false);
    }
  };

  const fetchJobs = async () => {
    setLoadingJobs(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('http://localhost:8000/api/v1/jobs/', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        const jobs = await response.json();
        setJobCount(jobs.length);
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoadingJobs(false);
    }
  };

  const fetchRecords = async () => {
    setLoadingRecords(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('http://localhost:8000/api/v1/data/', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        const records = await response.json();
        setRecordsCount(records.length);
      }
    } catch (error) {
      console.error('Failed to fetch records:', error);
    } finally {
      setLoadingRecords(false);
    }
  };

  const loadAllData = async () => {
    await Promise.all([
      fetchPipelines(),
      fetchJobs(),
      fetchRecords()
    ]);
  };

  return {
    pipelineCount,
    loadingPipelines,
    jobCount,
    loadingJobs,
    recordsCount,
    loadingRecords,
    loadAllData
  };
};
