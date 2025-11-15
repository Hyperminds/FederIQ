import React, { useState } from 'react';

export interface PipelineFormData {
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

interface PipelineFormProps {
  onSubmit: (data: PipelineFormData) => void;
  loading?: boolean;
  onCancel?: () => void;
}

export const PipelineForm: React.FC<PipelineFormProps> = ({ onSubmit, loading = false, onCancel }) => {
  const [formData, setFormData] = useState<PipelineFormData>({
    name: '',
    description: '',
    is_active: true,
    input_config: {
      type: 'api',
      format: 'json'
    },
    processing_config: {
      filters: [],
      transformations: [],
      enrichments: []
    },
    output_config: {
      destinations: []
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const addFilter = () => {
    setFormData(prev => ({
      ...prev,
      processing_config: {
        ...prev.processing_config,
        filters: [...prev.processing_config.filters, { field: '', operator: 'equals', value: '' }]
      }
    }));
  };

  const removeFilter = (index: number) => {
    setFormData(prev => ({
      ...prev,
      processing_config: {
        ...prev.processing_config,
        filters: prev.processing_config.filters.filter((_, i) => i !== index)
      }
    }));
  };

  const addTransformation = () => {
    setFormData(prev => ({
      ...prev,
      processing_config: {
        ...prev.processing_config,
        transformations: [...prev.processing_config.transformations, { type: 'rename', from: '', to: '' }]
      }
    }));
  };

  const removeTransformation = (index: number) => {
    setFormData(prev => ({
      ...prev,
      processing_config: {
        ...prev.processing_config,
        transformations: prev.processing_config.transformations.filter((_, i) => i !== index)
      }
    }));
  };

  const addDestination = () => {
    setFormData(prev => ({
      ...prev,
      output_config: {
        ...prev.output_config,
        destinations: [...prev.output_config.destinations, { type: 'webhook', name: '', url: '' }]
      }
    }));
  };

  const removeDestination = (index: number) => {
    setFormData(prev => ({
      ...prev,
      output_config: {
        ...prev.output_config,
        destinations: prev.output_config.destinations.filter((_, i) => i !== index)
      }
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pipeline Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="input-field"
              placeholder="Enter pipeline name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="input-field"
              rows={3}
              placeholder="Describe what this pipeline does"
            />
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
              Active Pipeline
            </label>
          </div>
        </div>
      </div>

      {/* Input Configuration */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Input Configuration</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Input Type</label>
            <select
              value={formData.input_config.type}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                input_config: { ...prev.input_config, type: e.target.value as any }
              }))}
              className="input-field"
            >
              <option value="api">API Endpoint</option>
              <option value="file">File Upload</option>
              <option value="webhook">Webhook</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data Format</label>
            <select
              value={formData.input_config.format}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                input_config: { ...prev.input_config, format: e.target.value as any }
              }))}
              className="input-field"
            >
              <option value="json">JSON</option>
              <option value="csv">CSV</option>
              <option value="log">Log Format</option>
              <option value="xml">XML</option>
            </select>
          </div>
        </div>
      </div>

      {/* Processing Configuration */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Processing Configuration</h3>
        
        {/* Filters */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-md font-medium text-gray-800">Filters</h4>
            <button
              type="button"
              onClick={addFilter}
              className="btn-secondary text-sm"
            >
              Add Filter
            </button>
          </div>
          {formData.processing_config.filters.map((filter, index) => (
            <div key={index} className="flex gap-2 mb-2 p-3 bg-gray-50 rounded">
              <input
                type="text"
                placeholder="Field name"
                value={filter.field}
                onChange={(e) => {
                  const newFilters = [...formData.processing_config.filters];
                  newFilters[index].field = e.target.value;
                  setFormData(prev => ({
                    ...prev,
                    processing_config: { ...prev.processing_config, filters: newFilters }
                  }));
                }}
                className="input-field flex-1"
              />
              <select
                value={filter.operator}
                onChange={(e) => {
                  const newFilters = [...formData.processing_config.filters];
                  newFilters[index].operator = e.target.value as any;
                  setFormData(prev => ({
                    ...prev,
                    processing_config: { ...prev.processing_config, filters: newFilters }
                  }));
                }}
                className="input-field"
              >
                <option value="equals">Equals</option>
                <option value="contains">Contains</option>
                <option value="regex">Regex</option>
                <option value="greater_than">Greater Than</option>
                <option value="less_than">Less Than</option>
              </select>
              <input
                type="text"
                placeholder="Value"
                value={filter.value}
                onChange={(e) => {
                  const newFilters = [...formData.processing_config.filters];
                  newFilters[index].value = e.target.value;
                  setFormData(prev => ({
                    ...prev,
                    processing_config: { ...prev.processing_config, filters: newFilters }
                  }));
                }}
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={() => removeFilter(index)}
                className="text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {/* Transformations */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-md font-medium text-gray-800">Transformations</h4>
            <button
              type="button"
              onClick={addTransformation}
              className="btn-secondary text-sm"
            >
              Add Transformation
            </button>
          </div>
          {formData.processing_config.transformations.map((transformation, index) => (
            <div key={index} className="flex gap-2 mb-2 p-3 bg-gray-50 rounded">
              <select
                value={transformation.type}
                onChange={(e) => {
                  const newTransformations = [...formData.processing_config.transformations];
                  newTransformations[index].type = e.target.value as any;
                  setFormData(prev => ({
                    ...prev,
                    processing_config: { ...prev.processing_config, transformations: newTransformations }
                  }));
                }}
                className="input-field"
              >
                <option value="rename">Rename Field</option>
                <option value="add">Add Field</option>
                <option value="remove">Remove Field</option>
                <option value="format">Format Field</option>
              </select>
              {transformation.type === 'rename' && (
                <>
                  <input
                    type="text"
                    placeholder="From"
                    value={transformation.from || ''}
                    onChange={(e) => {
                      const newTransformations = [...formData.processing_config.transformations];
                      newTransformations[index].from = e.target.value;
                      setFormData(prev => ({
                        ...prev,
                        processing_config: { ...prev.processing_config, transformations: newTransformations }
                      }));
                    }}
                    className="input-field flex-1"
                  />
                  <input
                    type="text"
                    placeholder="To"
                    value={transformation.to || ''}
                    onChange={(e) => {
                      const newTransformations = [...formData.processing_config.transformations];
                      newTransformations[index].to = e.target.value;
                      setFormData(prev => ({
                        ...prev,
                        processing_config: { ...prev.processing_config, transformations: newTransformations }
                      }));
                    }}
                    className="input-field flex-1"
                  />
                </>
              )}
              <button
                type="button"
                onClick={() => removeTransformation(index)}
                className="text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Output Configuration */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Output Configuration</h3>
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-md font-medium text-gray-800">Destinations</h4>
          <button
            type="button"
            onClick={addDestination}
            className="btn-secondary text-sm"
          >
            Add Destination
          </button>
        </div>
        {formData.output_config.destinations.map((destination, index) => (
          <div key={index} className="flex gap-2 mb-2 p-3 bg-gray-50 rounded">
            <select
              value={destination.type}
              onChange={(e) => {
                const newDestinations = [...formData.output_config.destinations];
                newDestinations[index].type = e.target.value as any;
                setFormData(prev => ({
                  ...prev,
                  output_config: { ...prev.output_config, destinations: newDestinations }
                }));
              }}
              className="input-field"
            >
              <option value="webhook">Webhook</option>
              <option value="database">Database</option>
              <option value="file">File</option>
              <option value="kafka">Kafka</option>
            </select>
            <input
              type="text"
              placeholder="Destination name"
              value={destination.name}
              onChange={(e) => {
                const newDestinations = [...formData.output_config.destinations];
                newDestinations[index].name = e.target.value;
                setFormData(prev => ({
                  ...prev,
                  output_config: { ...prev.output_config, destinations: newDestinations }
                }));
              }}
              className="input-field flex-1"
            />
            {destination.type === 'webhook' && (
              <input
                type="url"
                placeholder="Webhook URL"
                value={destination.url || ''}
                onChange={(e) => {
                  const newDestinations = [...formData.output_config.destinations];
                  newDestinations[index].url = e.target.value;
                  setFormData(prev => ({
                    ...prev,
                    output_config: { ...prev.output_config, destinations: newDestinations }
                  }));
                }}
                className="input-field flex-1"
              />
            )}
            <button
              type="button"
              onClick={() => removeDestination(index)}
              className="text-red-600 hover:text-red-800"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          {loading ? 'Creating...' : 'Create Pipeline'}
        </button>
      </div>
    </form>
  );
};




