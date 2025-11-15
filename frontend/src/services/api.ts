import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  User,
  Pipeline,
  ProcessingJob,
  ProcessedData,
  LogData,
  ProcessingResult,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  DashboardMetrics,
} from '../types';

class ApiService {
  private api: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.api = axios.create({
      baseURL: 'http://localhost:8000/api/v1',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Load token from localStorage
    this.token = localStorage.getItem('auth_token');
    if (this.token) {
      this.setAuthToken(this.token);
    }

    // Add response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.logout();
        }
        return Promise.reject(error);
      }
    );
  }

  private setAuthToken(token: string) {
    this.token = token;
    this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('auth_token', token);
  }

  private clearAuthToken() {
    this.token = null;
    delete this.api.defaults.headers.common['Authorization'];
    localStorage.removeItem('auth_token');
  }

  // Authentication
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const formData = new FormData();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);

    const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    this.setAuthToken(response.data.access_token);
    return response.data;
  }

  async register(userData: RegisterRequest): Promise<User> {
    const response: AxiosResponse<User> = await this.api.post('/auth/register', userData);
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response: AxiosResponse<User> = await this.api.get('/auth/me');
    return response.data;
  }

  logout() {
    this.clearAuthToken();
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  // Pipelines
  async getPipelines(): Promise<Pipeline[]> {
    const response: AxiosResponse<Pipeline[]> = await this.api.get('/pipelines/');
    return response.data;
  }

  async getPipeline(id: number): Promise<Pipeline> {
    const response: AxiosResponse<Pipeline> = await this.api.get(`/pipelines/${id}`);
    return response.data;
  }

  async createPipeline(pipeline: Omit<Pipeline, 'id' | 'created_at' | 'updated_at'>): Promise<Pipeline> {
    const response: AxiosResponse<Pipeline> = await this.api.post('/pipelines/', pipeline);
    return response.data;
  }

  async updatePipeline(id: number, pipeline: Partial<Pipeline>): Promise<Pipeline> {
    const response: AxiosResponse<Pipeline> = await this.api.put(`/pipelines/${id}`, pipeline);
    return response.data;
  }

  async deletePipeline(id: number): Promise<void> {
    await this.api.delete(`/pipelines/${id}`);
  }

  async activatePipeline(id: number): Promise<Pipeline> {
    const response: AxiosResponse<Pipeline> = await this.api.post(`/pipelines/${id}/activate`);
    return response.data;
  }

  async deactivatePipeline(id: number): Promise<Pipeline> {
    const response: AxiosResponse<Pipeline> = await this.api.post(`/pipelines/${id}/deactivate`);
    return response.data;
  }

  // Data Ingestion
  async ingestData(pipelineId: number, logData: LogData): Promise<ProcessingResult> {
    const response: AxiosResponse<ProcessingResult> = await this.api.post(
      `/ingestion/ingest/${pipelineId}`,
      logData
    );
    return response.data;
  }

  async uploadFile(pipelineId: number, file: File, format: string = 'json'): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('data_format', format);

    const response = await this.api.post(`/ingestion/upload/${pipelineId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async getTaskStatus(taskId: string): Promise<any> {
    const response = await this.api.get(`/ingestion/status/${taskId}`);
    return response.data;
  }

  // Jobs
  async getJobs(): Promise<ProcessingJob[]> {
    const response: AxiosResponse<ProcessingJob[]> = await this.api.get('/jobs/');
    return response.data;
  }

  async getJob(id: number): Promise<ProcessingJob> {
    const response: AxiosResponse<ProcessingJob> = await this.api.get(`/jobs/${id}`);
    return response.data;
  }

  async retryJob(id: number): Promise<ProcessingJob> {
    const response: AxiosResponse<ProcessingJob> = await this.api.post(`/jobs/${id}/retry`);
    return response.data;
  }

  async deleteJob(id: number): Promise<void> {
    await this.api.delete(`/jobs/${id}`);
  }

  // Processed Data (Custom endpoint - you might need to create this)
  async getProcessedData(params?: {
    pipeline_id?: number;
    limit?: number;
    offset?: number;
    start_date?: string;
    end_date?: string;
  }): Promise<ProcessedData[]> {
    const response: AxiosResponse<ProcessedData[]> = await this.api.get('/processed-data/', {
      params,
    });
    return response.data;
  }

  // Dashboard Metrics (Custom endpoint - you might need to create this)
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const response: AxiosResponse<DashboardMetrics> = await this.api.get('/dashboard/metrics');
    return response.data;
  }

  // Health Check
  async healthCheck(): Promise<any> {
    const response = await this.api.get('/health');
    return response.data;
  }
}

// Create singleton instance
export const apiService = new ApiService();
export default apiService;




