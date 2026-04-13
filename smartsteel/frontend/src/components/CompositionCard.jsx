import React from 'react';

const Field = ({ label, id, value, onChange, min, max, step, placeholder }) => (
  <div>
    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">{label}</label>
    <input
      type="number" id={id} value={value} onChange={e => onChange(e.target.value)}
      min={min} max={max} step={step} placeholder={placeholder}
      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
    />
  </div>
);

export default function CompositionCard({ form, update }) {
  return (
    <div className="border border-gray-100 rounded-xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">⚗️</span>
        <h2 className="font-bold text-gray-800">Chemical Composition</h2>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Carbon (%)" id="carbon" value={form.carbon} onChange={v => update('carbon', v)} min="0.05" max="1.5" step="0.01" placeholder="0.45" />
        <Field label="Chromium (%)" id="chromium" value={form.chromium} onChange={v => update('chromium', v)} min="0" max="18" step="0.1" placeholder="1.0" />
        <Field label="Nickel (%)" id="nickel" value={form.nickel} onChange={v => update('nickel', v)} min="0" max="10" step="0.1" placeholder="0.5" />
        <Field label="Manganese (%)" id="manganese" value={form.manganese} onChange={v => update('manganese', v)} min="0.2" max="2.0" step="0.1" placeholder="0.8" />
      </div>
    </div>
  );
}
