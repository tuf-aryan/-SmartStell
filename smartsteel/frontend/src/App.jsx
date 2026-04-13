import React, { useState } from 'react';
import CompositionCard from './components/CompositionCard';
import HeatTreatmentCard from './components/HeatTreatmentCard';
import CorrosionCard from './components/CorrosionCard';
import ResultsPanel from './components/ResultsPanel';

const defaultForm = {
  carbon: '0.45', chromium: '1.0', nickel: '0.5', manganese: '0.8',
  heat_temp: '900', cooling_rate: 'medium', duration: '60',
  exposure_time: '90', env_type: 'humid', ph: '6.5', env_temp: '35',
};

export default function App() {
  const [form, setForm] = useState(defaultForm);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const predict = async () => {
    setLoading(true); setError(''); setResults(null);
    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
      setResults(await res.json());
    } catch (e) {
      setError(e.message || 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-100 px-6 py-4 flex items-center gap-3">
        <div className="w-9 h-9 bg-orange-500 rounded-lg flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-white stroke-2">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <h1 className="font-bold text-gray-900 text-lg leading-tight">SmartSteel Lite+</h1>
          <p className="text-xs text-gray-500">Mechanical property prediction with corrosion factors</p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        <CompositionCard form={form} update={update} />
        <HeatTreatmentCard form={form} update={update} />
        <CorrosionCard form={form} update={update} />

        <button
          onClick={predict}
          disabled={loading}
          className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 text-white font-bold rounded-xl transition-colors text-sm tracking-wide"
        >
          {loading ? 'Running Model…' : '🔬 Predict Mechanical Properties'}
        </button>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">{error}</div>
        )}
        {results && <ResultsPanel results={results} />}
      </main>
    </div>
  );
}
