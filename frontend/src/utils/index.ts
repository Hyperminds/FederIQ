// Utility functions for the LogFlow UI

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

export const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return `${diffInSeconds}s ago`;
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}m ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours}h ago`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days}d ago`;
  }
};

export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

export const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'completed':
    case 'success':
      return 'text-success-600 bg-success-100';
    case 'processing':
    case 'running':
      return 'text-primary-600 bg-primary-100';
    case 'failed':
    case 'error':
      return 'text-danger-600 bg-danger-100';
    case 'pending':
    case 'waiting':
      return 'text-warning-600 bg-warning-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

export const getStatusIcon = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'completed':
    case 'success':
      return '✓';
    case 'processing':
    case 'running':
      return '⟳';
    case 'failed':
    case 'error':
      return '✗';
    case 'pending':
    case 'waiting':
      return '⏳';
    default:
      return '?';
  }
};

export const generateSampleData = (type: 'web' | 'app' | 'system' | 'csv' | 'log') => {
  const timestamp = new Date().toISOString();
  
  switch (type) {
    case 'web':
      return {
        timestamp,
        ip: '192.168.1.100',
        method: 'GET',
        path: '/api/products',
        status: '200',
        response_time: Math.floor(Math.random() * 500) + 50,
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      };
    
    case 'app':
      return {
        timestamp,
        level: 'INFO',
        service: 'user-service',
        message: 'User authentication successful',
        user_id: Math.floor(Math.random() * 10000).toString(),
        session_id: Math.random().toString(36).substring(7),
        request_id: `req-${Math.random().toString(36).substring(7)}`,
        duration_ms: Math.floor(Math.random() * 200) + 10,
      };
    
    case 'system':
      return {
        timestamp,
        hostname: 'web-server-01',
        cpu_usage: (Math.random() * 100).toFixed(1),
        memory_usage: (Math.random() * 100).toFixed(1),
        disk_usage: (Math.random() * 100).toFixed(1),
        network_in: Math.floor(Math.random() * 10000),
        network_out: Math.floor(Math.random() * 10000),
      };
    
    case 'csv':
      return `timestamp,ip,method,path,status,response_time
${timestamp},192.168.1.100,GET,/api/products,200,${Math.floor(Math.random() * 500) + 50}
${timestamp},192.168.1.101,POST,/api/orders,201,${Math.floor(Math.random() * 500) + 50}
${timestamp},192.168.1.102,DELETE,/api/users/123,204,${Math.floor(Math.random() * 500) + 50}`;
    
    case 'log':
      return `${timestamp} INFO User login successful for user_id=${Math.floor(Math.random() * 10000)}
${timestamp} ERROR Database connection timeout after 30s
${timestamp} WARN High memory usage detected: ${Math.floor(Math.random() * 20) + 80}%
${timestamp} INFO API request completed in ${Math.floor(Math.random() * 200) + 50}ms`;
    
    default:
      return {};
  }
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy text: ', err);
    return false;
  }
};

export const downloadFile = (content: string, filename: string, type: string = 'text/plain') => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};




