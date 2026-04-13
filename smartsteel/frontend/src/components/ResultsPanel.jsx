import React from 'react';

const PROPS = [
  { key: 'yield_strength',   label: 'Yield Strength',  icon: '💪' },
  { key: 'tensile_strength', label: 'Tensile Strength', icon: '🔩' },
  { key: 'hardness',         label: 'Hardness',         icon: '💎' },
  { key: 'ductility',        label: 'Ductility',        icon: '🌀' },
];

export default function ResultsPanel({ results }) {
  const { base, corroded, degradation_pct, units } = results;
  const maxVal = Math.max(...PROPS.map(p => base[p.key]));

  const degColor = degradation_pct < 5
    ? 'bg-green-100 text-green-800'
    : degradation_pct < 15
      ? 'bg-yellow-100 text-yellow-800'
      : 'bg-red-100 text-red-800';

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold text-gray-800 text-base">Prediction Results</h2>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${degColor}`}>
          {degradation_pct.toFixed(1)}% degradation
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {PROPS.map(p => (
          <div key={p.key} className="bg-gray-50 rounded-xl p-4">
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
              {p.icon} {p.label}
            </div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl font-semibold text-gray-900">{Math.round(base[p.key])}</span>
              <span className="text-xs text-gray-400">{units[p.key]}</span>
              <span className="text-gray-300">→</span>
              <span className="text-base font-semibold text-red-500">
                {Math.round(corroded[p.key])} {units[p.key]}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="border border-gray-100 rounded-xl p-5">
        <div className="flex items-center gap-4 mb-4">
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Before vs After Corrosion</span>
          <div className="flex gap-3 ml-auto">
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <span className="inline-block w-2 h-2 rounded-full bg-orange-500"></span> Without
            </span>
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <span className="inline-block w-2 h-2 rounded-full bg-red-400"></span> With corrosion
            </span>
          </div>
        </div>
        {PROPS.map(p => {
          const bPct = (base[p.key] / maxVal * 100).toFixed(1);
          const cPct = (corroded[p.key] / maxVal * 100).toFixed(1);
          return (
            <div key={p.key} className="mb-3">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>{p.label}</span>
                <span>
                  <span className="text-gray-700 font-medium">{Math.round(base[p.key])}</span>
                  {' → '}
                  <span className="text-red-500 font-medium">{Math.round(corroded[p.key])}</span>
                  {' '}{units[p.key]}
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden relative">
                <div className="absolute inset-y-0 left-0 bg-orange-400 rounded-full" style={{ width: `${bPct}%` }} />
                <div className="absolute inset-y-0 left-0 bg-red-400 rounded-full opacity-80" style={{ width: `${cPct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
