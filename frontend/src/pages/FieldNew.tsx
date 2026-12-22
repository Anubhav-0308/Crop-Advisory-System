import React, { useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Map } from 'lucide-react';
import { farmerApi } from '../api/farmerApi';
import { useToast } from '../components/ui/Toast';

const CROPS = ['Wheat', 'Rice', 'Maize', 'Cotton', 'Groundnut', 'Mustard', 'Sugarcane', 'Tomato', 'Onion', 'Potato', 'Chili', 'Soybean', 'Other'];
const SOILS = ['Loamy', 'Clay', 'Sandy', 'Sandy Loam', 'Clay Loam', 'Black', 'Red', 'Silt Loam', 'Other'];
const IRRIGATION = ['Canal', 'Drip', 'Sprinkler', 'Borewell', 'Rainfed', 'Flood', 'Other'];
const STATUSES = ['active', 'fallow', 'harvested', 'planned'];

export default function FieldNew() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const qc = useQueryClient();
  const { success, error } = useToast();

  const { data: existingField } = useQuery({
    queryKey: ['field', editId],
    queryFn: () => farmerApi.getField(editId as string),
    enabled: !!editId,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { field_name: '', crop: '', acreage: '', soil_type: '', irrigation_type: '', status: 'active', planting_date: '', latitude: '', longitude: '' }
  });

  useEffect(() => {
    if (existingField) {
      reset({
        field_name: existingField.field_name || '',
        crop: existingField.crop || '',
        acreage: existingField.acreage !== undefined ? String(existingField.acreage) : '',
        soil_type: existingField.soil_type || '',
        irrigation_type: existingField.irrigation_type || '',
        status: existingField.status || 'active',
        planting_date: existingField.planting_date ? existingField.planting_date.split('T')[0] : '',
        latitude: existingField.latitude !== undefined ? String(existingField.latitude) : '',
        longitude: existingField.longitude !== undefined ? String(existingField.longitude) : '',
      });
    }
  }, [existingField, reset]);

  const saveMut = useMutation({
    mutationFn: (data: any) => (editId ? farmerApi.updateField(editId, data) : farmerApi.createField(data)),
    onSuccess: (field) => {
      qc.invalidateQueries({ queryKey: ['fields'] });
      if (editId) {
        qc.invalidateQueries({ queryKey: ['field', editId] });
        success(`Field "${field.field_name}" updated successfully!`);
        navigate(`/fields/${editId}`);
      } else {
        success(`Field "${field.field_name}" created successfully!`);
        navigate('/fields');
      }
    },
    onError: () => error(editId ? 'Failed to update field.' : 'Failed to create field.'),
  });

  const onSubmit = (data: any) => {
    saveMut.mutate({
      ...data,
      acreage: data.acreage ? parseFloat(data.acreage) : undefined,
      latitude: data.latitude ? parseFloat(data.latitude) : undefined,
      longitude: data.longitude ? parseFloat(data.longitude) : undefined,
    });
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to={editId ? `/fields/${editId}` : '/fields'} className="btn btn-sm btn-secondary" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
          <ArrowLeft size={14} /> {editId ? 'Back to Field' : 'Back to Fields'}
        </Link>
        <h1 className="page-title">{editId ? 'Edit Field' : 'Add New Field'}</h1>
        <p className="page-description">
          {editId ? 'Update agricultural land and crop details' : 'Register your agricultural land to start tracking crops and getting insights'}
        </p>
      </div>

      <div className="card" style={{ maxWidth: 700 }}>
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Field Name *</label>
              <input {...register('field_name', { required: 'Field name is required' })} className={`form-input ${errors.field_name ? 'error' : ''}`} placeholder="e.g. North Field, Plot A" />
              {errors.field_name && <span className="form-error">{errors.field_name.message as string}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Area (acres)</label>
              <input {...register('acreage')} type="number" step="0.1" className="form-input" placeholder="e.g. 3.5" />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Current Crop</label>
              <select {...register('crop')} className="form-select">
                <option value="">Select crop...</option>
                {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select {...register('status')} className="form-select">
                {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Soil Type</label>
              <select {...register('soil_type')} className="form-select">
                <option value="">Select soil type...</option>
                {SOILS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Irrigation Type</label>
              <select {...register('irrigation_type')} className="form-select">
                <option value="">Select irrigation...</option>
                {IRRIGATION.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Planting Date</label>
            <input {...register('planting_date')} type="date" className="form-input" />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Latitude <span style={{ color: '#a8a29e' }}>(optional)</span></label>
              <input {...register('latitude')} type="number" step="0.0001" className="form-input" placeholder="e.g. 31.6340" />
            </div>
            <div className="form-group">
              <label className="form-label">Longitude <span style={{ color: '#a8a29e' }}>(optional)</span></label>
              <input {...register('longitude')} type="number" step="0.0001" className="form-input" placeholder="e.g. 74.8723" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
            <Link to={editId ? `/fields/${editId}` : '/fields'} className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={saveMut.isPending}>
              {saveMut.isPending ? 'Saving...' : <><Map size={16} /> {editId ? 'Save Changes' : 'Add Field'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
