import React from 'react';
import { useDashboardMetrics, useRealTimeData } from '../hooks';
import { formatNumber, formatRelativeTime } from '../utils';
import {
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowTrendingUpIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline';

const DashboardPage: React.FC = () => {
  const { metrics, isLoading, error } = useDashboardMetrics();
  const { isConnected, lastUpdate } = useRealTimeData();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-danger-50 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <XCircleIcon className="h-5 w-5 text-danger-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-danger-800">
              Failed to load dashboard metrics
            </h3>
            <div className="mt-2 text-sm text-danger-700">
              {error}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      name: 'Total Pipelines',
      value: metrics?.totalPipelines || 0,
      icon: ChartBarIcon,
      color: 'text-primary-600',
      bgColor: 'bg-primary-100',
    },
    {
      name: 'Active Pipelines',
      value: metrics?.activePipelines || 0,
      icon: CheckCircleIcon,
      color: 'text-success-600',
      bgColor: 'bg-success-100',
    },
    {
      name: 'Total Jobs',
      value: metrics?.totalJobs || 0,
      icon: ClockIcon,
      color: 'text-warning-600',
      bgColor: 'bg-warning-100',
    },
    {
      name: 'Completed Jobs',
      value: metrics?.completedJobs || 0,
      icon: CheckCircleIcon,
      color: 'text-success-600',
      bgColor: 'bg-success-100',
    },
    {
      name: 'Failed Jobs',
      value: metrics?.failedJobs || 0,
      icon: XCircleIcon,
      color: 'text-danger-600',
      bgColor: 'bg-danger-100',
    },
    {
      name: 'Total Records',
      value: formatNumber(metrics?.totalRecords || 0),
      icon: ArrowTrendingUpIcon,
      color: 'text-primary-600',
      bgColor: 'bg-primary-100',
    },
    {
      name: 'Avg Processing Time',
      value: `${metrics?.avgProcessingTime || 0}ms`,
      icon: CpuChipIcon,
      color: 'text-warning-600',
      bgColor: 'bg-warning-100',
    },
    {
      name: 'Throughput/Min',
      value: formatNumber(metrics?.throughputPerMinute || 0),
      icon: ArrowTrendingUpIcon,
      color: 'text-success-600',
      bgColor: 'bg-success-100',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Real-time overview of your LogFlow platform
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <div className={`h-2 w-2 rounded-full mr-2 ${isConnected ? 'bg-success-400' : 'bg-danger-400'}`}></div>
            <span className="text-sm text-gray-500">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          {lastUpdate && (
            <div className="text-sm text-gray-500">
              Last update: {formatRelativeTime(lastUpdate.toISOString())}
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center">
              <div className={`flex-shrink-0 p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <div className="flex items-center">
                <div className="h-2 w-2 bg-success-400 rounded-full mr-3"></div>
                <span className="text-sm text-gray-700">Pipeline "E-commerce Web Logs" processed 1 record</span>
              </div>
              <span className="text-xs text-gray-500">2m ago</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <div className="flex items-center">
                <div className="h-2 w-2 bg-primary-400 rounded-full mr-3"></div>
                <span className="text-sm text-gray-700">New job started for pipeline ID 6</span>
              </div>
              <span className="text-xs text-gray-500">5m ago</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center">
                <div className="h-2 w-2 bg-success-400 rounded-full mr-3"></div>
                <span className="text-sm text-gray-700">Data successfully routed to database</span>
              </div>
              <span className="text-xs text-gray-500">8m ago</span>
            </div>
          </div>
        </div>

        {/* System Status */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">System Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">API Server</span>
              <div className="flex items-center">
                <div className="h-2 w-2 bg-success-400 rounded-full mr-2"></div>
                <span className="text-sm text-success-600">Healthy</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Database</span>
              <div className="flex items-center">
                <div className="h-2 w-2 bg-success-400 rounded-full mr-2"></div>
                <span className="text-sm text-success-600">Connected</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Redis</span>
              <div className="flex items-center">
                <div className="h-2 w-2 bg-success-400 rounded-full mr-2"></div>
                <span className="text-sm text-success-600">Connected</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Celery Workers</span>
              <div className="flex items-center">
                <div className="h-2 w-2 bg-success-400 rounded-full mr-2"></div>
                <span className="text-sm text-success-600">Running</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Flower Dashboard</span>
              <div className="flex items-center">
                <div className="h-2 w-2 bg-success-400 rounded-full mr-2"></div>
                <span className="text-sm text-success-600">Available</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/ingestion"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex-shrink-0 p-2 bg-primary-100 rounded-lg">
              <ArrowTrendingUpIcon className="h-5 w-5 text-primary-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">Send Data</p>
              <p className="text-xs text-gray-500">Ingest new log data</p>
            </div>
          </a>
          <a
            href="/pipelines"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex-shrink-0 p-2 bg-warning-100 rounded-lg">
              <ChartBarIcon className="h-5 w-5 text-warning-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">Manage Pipelines</p>
              <p className="text-xs text-gray-500">Configure processing rules</p>
            </div>
          </a>
          <a
            href="/data"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex-shrink-0 p-2 bg-success-100 rounded-lg">
              <CpuChipIcon className="h-5 w-5 text-success-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">Browse Data</p>
              <p className="text-xs text-gray-500">View processed records</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;




