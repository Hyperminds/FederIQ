import { io, Socket } from 'socket.io-client';
import { RealTimeEvent } from '../types';

class WebSocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  connect() {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io('http://localhost:8000', {
      transports: ['websocket'],
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.emit('connected');
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      this.emit('disconnected');
    });

    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
      this.emit('error', error);
    });

    // Listen for real-time events
    this.socket.on('job_completed', (data) => {
      this.emit('job_completed', data);
    });

    this.socket.on('job_failed', (data) => {
      this.emit('job_failed', data);
    });

    this.socket.on('data_processed', (data) => {
      this.emit('data_processed', data);
    });

    this.socket.on('pipeline_updated', (data) => {
      this.emit('pipeline_updated', data);
    });

    this.socket.on('metrics_updated', (data) => {
      this.emit('metrics_updated', data);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Event subscription
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      const index = eventListeners.indexOf(callback);
      if (index > -1) {
        eventListeners.splice(index, 1);
      }
    }
  }

  private emit(event: string, data?: any) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => callback(data));
    }
  }

  // Send events to server
  emitJobStatus(jobId: number, status: string) {
    if (this.socket?.connected) {
      this.socket.emit('job_status', { jobId, status });
    }
  }

  emitPipelineUpdate(pipelineId: number, action: string) {
    if (this.socket?.connected) {
      this.socket.emit('pipeline_update', { pipelineId, action });
    }
  }

  // Subscribe to specific pipeline updates
  subscribeToPipeline(pipelineId: number) {
    if (this.socket?.connected) {
      this.socket.emit('subscribe_pipeline', { pipelineId });
    }
  }

  unsubscribeFromPipeline(pipelineId: number) {
    if (this.socket?.connected) {
      this.socket.emit('unsubscribe_pipeline', { pipelineId });
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

// Create singleton instance
export const wsService = new WebSocketService();
export default wsService;




