import React from 'react';

export default function HeatTreatmentCard({ form, update }) {
  return (
    <div className="border border-gray-100 rounded-xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">🔥</span>
        <h2 className="font-bold text-gray-800">Heat Treatment</h2>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Temperature (°C)</label>
          <input type="number" value={form.heat_temp} onChange={e => update('heat_temp', e.target.value)}
            min="700" max="1200" placeholder="900"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Cooling Rate</label>
          <select value={form.cooling_rate} onChange={e => update('cooling_rate', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent">
            <option value="slow">Slow (Annealing)</option>
            <option value="medium">Medium (Normalizing)</option>
            <option value="fast">Fast (Quenching)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Duration (min)</label>
          <input type="number" value={form.duration} onChange={e => update('duration', e.target.value)}
            min="10" max="180" placeholder="60"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
        </div>
      </div>
    </div>
  );
}
