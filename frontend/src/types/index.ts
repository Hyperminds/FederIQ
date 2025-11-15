// Types based on your FastAPI schemas
export interface User {
  id: number;
  email: string;
  username: string;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
  updated_at?: string;
}

export interface Pipeline {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  owner_id: number;
  input_config: any;
  processing_config: ProcessingConfig;
  output_config: OutputConfig;
  created_at: string;
  updated_at?: string;
}

export interface ProcessingConfig {
  filters?: FilterRule[];
  transformations?: TransformationRule[];
  enrichments?: EnrichmentRule[];
}

export interface FilterRule {
  field: string;
  operator: 'equals' | 'contains' | 'regex';
  value: string;
}

export interface TransformationRule {
  type: 'rename' | 'extract' | 'format';
  from?: string;
  to?: string;
  field?: string;
  pattern?: string;
  format?: 'uppercase' | 'lowercase';
}

export interface EnrichmentRule {
  type: 'static' | 'lookup';
  field: string;
  value?: string;
  lookup_table?: Record<string, string>;
}

export interface OutputConfig {
  destinations: Destination[];
}

export interface Destination {
  type: 'webhook' | 'file' | 'database' | 'kafka';
  name: string;
  url?: string;
  method?: string;
  headers?: Record<string, string>;
  file_path?: string;
  format?: string;
  batch_size?: number;
  table?: string;
  connection?: string;
}

export interface ProcessingJob {
  id: number;
  pipeline_id: number;
  celery_task_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  input_data_size: number;
  processed_records: number;
  failed_records: number;
  error_message?: string;
  retry_count: number;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

export interface ProcessedData {
  id: number;
  pipeline_id: number;
  job_id: number;
  data: any;
  timestamp?: string;
  client_ip?: string;
  method?: string;
  status?: string;
  path?: string;
  response_time?: number;
  environment?: string;
  data_source?: string;
  category?: string;
  processed_at: string;
  created_at: string;
}

export interface LogData {
  data: string;
  format?: 'json' | 'csv' | 'log';
  source?: string;
}

export interface ProcessingResult {
  processed_records: number;
  failed_records: number;
  output_data?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
}

// Dashboard specific types
export interface DashboardMetrics {
  totalPipelines: number;
  activePipelines: number;
  totalJobs: number;
  completedJobs: number;
  failedJobs: number;
  totalRecords: number;
  avgProcessingTime: number;
  throughputPerMinute: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: number;
  }[];
}

export interface RealTimeEvent {
  type: 'job_completed' | 'job_failed' | 'data_processed' | 'pipeline_updated';
  data: any;
  timestamp: string;
}




