import React from 'react';

interface MetricCardProps {
  title: string;
  value: number | string;
  loading: boolean;
  color: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({ title, value, loading, color }) => (
  <div style={{
    background: 'white',
    padding: '1.5rem',
    borderRadius: '0.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  }}>
    <h3 style={{ color: '#1f2937', marginTop: 0 }}>{title}</h3>
    <div style={{ fontSize: '2rem', fontWeight: 'bold', color }}>
      {loading ? '...' : value}
    </div>
  </div>
);




