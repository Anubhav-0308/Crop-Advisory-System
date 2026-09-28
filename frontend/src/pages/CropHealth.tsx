import React, { useState, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Upload, Leaf, CheckCircle, AlertTriangle, Clock, ImageIcon } from 'lucide-react';
import { diseaseApi, DiseaseAnalysis } from '../api/diseaseApi';
import { farmerApi } from '../api/farmerApi';
import { useToast } from '../components/ui/Toast';

const CROPS = ['Wheat', 'Rice', 'Maize', 'Cotton', 'Groundnut', 'Mustard', 'Tomato', 'Potato', 'Onion', 'Chili', 'Sugarcane', 'Soybean'];

export default function CropHealth() {
  const { success, error } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [fieldId, setFieldId] = useState('');
  const [result, setResult] = useState<DiseaseAnalysis | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: fields = [] } = useQuery({ queryKey: ['fields'], queryFn: farmerApi.getFields });
  const { data: history = [], refetch: refetchHistory } = useQuery({ queryKey: ['disease-history'], queryFn: diseaseApi.getHistory });

  const analyzeMut = useMutation({
    mutationFn: async () => {
      if (!selectedFile || !selectedCrop) throw new Error('Please select a crop and upload an image');
      const fd = new FormData();
      fd.append('crop', selectedCrop);
      fd.append('file', selectedFile);
      if (fieldId) fd.append('field_id', fieldId);
      return diseaseApi.analyze(fd);
    },
    onSuccess: (data) => { setResult(data); refetchHistory(); success('Analysis complete!'); },
    onError: (err: any) => error(err.message || 'Analysis failed.'),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  const severityClass = (s?: string) => {
    if (!s || s === 'None') return 'badge-green';
    if (s === 'Low') return 'badge-amber';
    if (s === 'Moderate') return 'badge-amber';
    return 'badge-red';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Crop Health Analysis</h1>
        <p className="page-description">Upload a crop image to detect diseases and get treatment recommendations</p>
      </div>

      <div className="grid-2" style={{ gap: '1.5rem' }}>
        {/* Upload Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: '1rem' }}>Upload Crop Image</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div className="form-group">
                <label className="form-label">Select Crop</label>
                <select className="form-select" value={selectedCrop} onChange={e => setSelectedCrop(e.target.value)}>
                  <option value="">Choose crop...</option>
                  {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Field <span style={{ color: '#a8a29e' }}>(optional)</span></label>
                <select className="form-select" value={fieldId} onChange={e => setFieldId(e.target.value)}>
                  <option value="">Select field...</option>
                  {fields.map((f: any) => <option key={f.id} value={f.id}>{f.field_name}</option>)}
                </select>
              </div>

              {/* Drop zone */}
              <div
                onClick={() => fileRef.current?.click()}
                style={{
                  border: `2px dashed ${preview ? '#22c55e' : '#d6d3d1'}`,
                  borderRadius: 12,
                  padding: '2rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: preview ? '#f0fdf4' : '#fafaf9',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {preview ? (
                  <img src={preview} alt="Preview" style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 8, objectFit: 'contain' }} />
                ) : (
                  <>
                    <Upload size={36} color="#a8a29e" style={{ margin: '0 auto 0.75rem' }} />
                    <p style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#57534e' }}>Click to upload image</p>
                    <p style={{ fontSize: '0.8125rem', color: '#a8a29e', marginTop: '0.25rem' }}>JPG, PNG, WEBP up to 10MB</p>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />

              {preview && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setPreview(null); setSelectedFile(null); setResult(null); }}>
                    Remove Image
                  </button>
                  <span style={{ fontSize: '0.8125rem', color: '#78716c', alignSelf: 'center' }}>{selectedFile?.name}</span>
                </div>
              )}

              <button
                className="btn btn-primary"
                disabled={!selectedFile || !selectedCrop || analyzeMut.isPending}
                onClick={() => analyzeMut.mutate()}
                style={{ justifyContent: 'center' }}
              >
                {analyzeMut.isPending ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.5)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    Analyzing...
                  </span>
                ) : <><Leaf size={16} /> Analyze Crop Health</>}
              </button>
            </div>
          </div>

          {/* Info Card */}
          <div className="card" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#15803d', marginBottom: '0.5rem' }}>
              💡 How It Works
            </div>
            <ul style={{ fontSize: '0.8125rem', color: '#166534', lineHeight: 1.8, paddingLeft: '1rem', margin: 0 }}>
              <li>Upload a clear, well-lit photo of affected plant leaves or stems</li>
              <li>Our AI analyzes patterns, color changes, and textures</li>
              <li>Get diagnosis with confidence score and treatment plan</li>
              <li>All analyses are saved to your crop health history</li>
            </ul>
          </div>
        </div>

        {/* Results Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {result ? (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div className="card-title">Analysis Result</div>
                <span className={`badge ${severityClass(result.severity)}`}>{result.severity} Severity</span>
              </div>

              <div style={{
                padding: '1rem',
                borderRadius: 10,
                background: result.severity === 'None' ? '#f0fdf4' : result.severity === 'Low' ? '#fffbeb' : '#fef2f2',
                marginBottom: '1rem',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.8125rem', color: '#78716c' }}>Detected Disease</span>
                  <span style={{ fontSize: '0.8125rem', color: '#78716c' }}>Confidence</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#1c1917' }}>{result.predicted_disease}</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#16a34a' }}>{((result.confidence || 0) * 100).toFixed(0)}%</span>
                </div>
                {/* Confidence bar */}
                <div style={{ height: 6, background: '#e7e5e4', borderRadius: 3, marginTop: '0.75rem' }}>
                  <div style={{ height: '100%', width: `${(result.confidence || 0) * 100}%`, background: '#22c55e', borderRadius: 3 }} />
                </div>
              </div>

              {result.symptoms && (
                <div style={{ marginBottom: '0.875rem' }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#57534e', marginBottom: '0.375rem' }}>🔍 Symptoms Observed</div>
                  <p style={{ fontSize: '0.875rem', color: '#44403c', lineHeight: 1.6 }}>{result.symptoms}</p>
                </div>
              )}

              {result.recommendation && (
                <div style={{ padding: '0.875rem', background: '#f0fdf4', borderRadius: 8, borderLeft: '3px solid #22c55e' }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#15803d', marginBottom: '0.375rem' }}>✅ Recommendation</div>
                  <p style={{ fontSize: '0.875rem', color: '#166534', lineHeight: 1.6 }}>{result.recommendation}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="card">
              <div className="empty-state">
                <div className="empty-state-icon"><ImageIcon size={28} /></div>
                <p className="empty-state-title">No analysis yet</p>
                <p className="empty-state-description">Upload a crop image to detect diseases and get treatment recommendations</p>
              </div>
            </div>
          )}

          {/* History */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: '0.875rem' }}>Recent Analyses</div>
            {history.length === 0 ? (
              <p style={{ fontSize: '0.8125rem', color: '#a8a29e', textAlign: 'center', padding: '1rem' }}>No analyses yet</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 300, overflowY: 'auto' }}>
                {history.map((h: DiseaseAnalysis) => (
                  <div key={h.id} style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    padding: '0.625rem', borderRadius: 8, background: '#fafaf9',
                  }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 8,
                      background: h.severity === 'None' ? '#dcfce7' : h.severity === 'High' ? '#fee2e2' : '#fef3c7',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      {h.severity === 'None' ? <CheckCircle size={16} color="#16a34a" /> : <AlertTriangle size={16} color={h.severity === 'High' ? '#dc2626' : '#d97706'} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{h.crop} — {h.predicted_disease}</div>
                      <div style={{ fontSize: '0.6875rem', color: '#a8a29e' }}>
                        <Clock size={10} style={{ display: 'inline', marginRight: 3 }} />
                        {new Date(h.created_at).toLocaleDateString('en-IN')}
                      </div>
                    </div>
                    <span className={`badge ${severityClass(h.severity)}`}>{h.severity}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
