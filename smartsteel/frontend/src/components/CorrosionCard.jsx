import React from 'react';

export default function CorrosionCard({ form, update }) {
  return (
    <div className="border border-orange-200 bg-orange-50 rounded-xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">🌊</span>
        <h2 className="font-bold text-orange-800">Corrosion Parameters</h2>
        <span className="ml-auto text-xs font-semibold bg-orange-200 text-orange-800 px-2 py-0.5 rounded-full">NEW</span>
      </div>
      <p className="text-xs text-orange-600 mb-4">Higher exposure + saltwater + low pH increases property degradation</p>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-orange-700 uppercase tracking-wider mb-1">Exposure Time (days)</label>
          <input type="number" value={form.exposure_time} onChange={e => update('exposure_time', e.target.value)}
            min="0" max="365" placeholder="90"
            className="w-full px-3 py-2 text-sm border border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white" />
        </div>
        <div>
          <label className="block text-xs font-medium text-orange-700 uppercase tracking-wider mb-1">Environment Type</label>
          <select value={form.env_type} onChange={e => update('env_type', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white">
            <option value="air">Air</option>
            <option value="humid">Humid</option>
            <option value="saltwater">Saltwater</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-orange-700 uppercase tracking-wider mb-1">pH Level</label>
          <input type="number" value={form.ph} onChange={e => update('ph', e.target.value)}
            min="2" max="12" step="0.1" placeholder="6.5"
            className="w-full px-3 py-2 text-sm border border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white" />
        </div>
        <div>
          <label className="block text-xs font-medium text-orange-700 uppercase tracking-wider mb-1">Env. Temperature (°C)</label>
          <input type="number" value={form.env_temp} onChange={e => update('env_temp', e.target.value)}
            min="5" max="60" placeholder="35"
            className="w-full px-3 py-2 text-sm border border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white" />
        </div>
      </div>
    </div>
  );
}
