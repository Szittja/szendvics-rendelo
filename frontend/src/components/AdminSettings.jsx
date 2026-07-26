import React from 'react';

function AdminSettings({ isVacationMode, toggleVacationMode }) {
  return (
    <div className="p-6 sm:p-8 rounded-[2rem] shadow-sm border mb-8 bg-[var(--bg-card)] border-[var(--border-color)] text-left">              
      {/* Szabadság mód */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <strong className="block text-xl font-extrabold mb-2 text-[var(--text-main)]">🏖️ Szabadság üzemmód</strong>
          <span className="text-base font-medium text-[var(--text-muted)]">
            Ha bekapcsolod, a felhasználók nem látják a kínálatot és nem tudnak rendelni.
          </span>
        </div>
        <button 
          onClick={toggleVacationMode} 
          className={`px-6 py-4 rounded-xl font-bold text-white transition-colors shadow-sm ${isVacationMode ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}
        >
          {isVacationMode ? '🔒 Kikapcsolás' : '🏖️ Szabadság bekapcsolása'}
        </button>
      </div>
    </div>
  );
}

export default AdminSettings;