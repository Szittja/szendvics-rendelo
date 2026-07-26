import React from 'react';

function ChangelogModal({ showChangelog, setShowChangelog, changelogData }) {
  if (!showChangelog) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[1000] p-4 transition-all">
      <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto p-8 rounded-[2rem] shadow-2xl border bg-[var(--bg-card)] border-[var(--border-color)] text-left">
        
        <div className="flex justify-between items-center border-b pb-6 mb-8 border-[var(--border-color)]">
          <h2 className="m-0 text-xl sm:text-2xl font-black uppercase tracking-tight flex items-center gap-3" style={{ color: 'var(--text-main)' }}>
            ✨ Újdonságok
          </h2>
          <button 
            onClick={() => setShowChangelog(false)} 
            className="bg-[var(--bg-input)] border border-[var(--border-color)] text-[var(--text-main)] w-10 h-10 rounded-xl flex items-center justify-center text-lg cursor-pointer hover:scale-105 transition-transform p-0 shadow-sm"
            title="Bezárás"
          >
            ❌
          </button>
        </div>

        <div className="flex flex-col gap-10">
          {changelogData.map((log, index) => (
            <div key={index}>
              <div className="flex items-baseline gap-4 mb-4">
                <span className={`px-4 py-1.5 rounded-xl font-bold text-xs sm:text-sm ${index === 0 ? 'bg-[var(--brand-primary)] text-white shadow-sm' : 'bg-[var(--bg-input)] text-[var(--text-muted)] border border-[var(--border-color)]'}`}>
                  {log.version}
                </span>
                <span className="text-sm font-bold text-[var(--text-muted)]">{log.date}</span>
              </div>
              <ul className="m-0 pl-5 leading-relaxed text-[var(--text-main)] font-medium">
                {log.changes.map((change, i) => (
                  <li key={i} className="mb-2">{change}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-8 border-t text-center border-[var(--border-color)]">
          <button 
            onClick={() => setShowChangelog(false)}
            className="w-full py-4 rounded-xl font-bold transition-colors shadow-sm text-white text-lg bg-[var(--action-primary)] hover:bg-[var(--action-hover)]"
          >
            Bezárás
          </button>
        </div>

      </div>
    </div>
  );
}

export default ChangelogModal;