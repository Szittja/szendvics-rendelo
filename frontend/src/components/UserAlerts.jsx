import React from 'react';

function UserAlerts({ hasUnpaid, isOrderingOpen, isEndingSoon, timeLeft }) {
  return (
    <div className="flex flex-col gap-6 mb-8 text-left">
      
      {/* 💸 Tartozás figyelmeztetés */}
      {hasUnpaid && (
        <div className="px-6 py-5 rounded-[2rem] font-bold flex items-center gap-3 shadow-sm border bg-red-100 border-red-300 text-red-800 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400">
          ⚠️ Figyelem! Van kifizetetlen korábbi rendelésed a rendszerben. Kérlek, rendezd a tartozásod!
        </div>
      )}

      {/* ⏳ Rendelés zárva figyelmeztetés */}
      {!isOrderingOpen && (
        <div className="px-6 py-5 rounded-[2rem] font-bold flex items-center gap-3 shadow-sm border bg-[var(--bg-warning)] border-[var(--border-warning)] text-[var(--text-warning)]">
          ⏳ Jelenleg nincs rendelési időszak! Új rendelést leadni vagy meglévőt módosítani csak kedden egész nap, és szerdán 10:00-ig lehet.
        </div>
      )}

      {/* ✅ Rendelés nyitva + Visszaszámláló */}
      {isOrderingOpen && (
        <div className="p-5 sm:px-6 sm:py-5 rounded-[2rem] flex items-center justify-between flex-wrap gap-4 shadow-sm border transition-colors duration-200 bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-main)]">
          
          <div className="flex items-center gap-2 font-bold text-base sm:text-lg">
            ✅ Rendelési időszak nyitva! 
            <span className="font-medium text-sm sm:text-base text-[var(--text-muted)]">(Szerda 10:00-ig)</span>
          </div>

          <div className="px-5 py-3 rounded-xl text-sm flex items-center gap-2 border font-bold bg-[var(--bg-input)] border-[var(--border-color)]">
            ⏱️ Hátralévő idő: 
            <span className={`font-mono text-lg tracking-wide ${isEndingSoon ? 'text-red-500 font-black animate-pulse' : 'text-[var(--brand-primary)] font-extrabold'}`}>
              {timeLeft}
            </span>
          </div>

        </div>
      )}
    </div>
  );
}

export default UserAlerts;