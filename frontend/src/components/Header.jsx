import React from 'react';

function Header({ 
  user, 
  isProfileView, setIsProfileView, 
  isAdminView, setIsAdminView, 
  isDarkMode, toggleTheme, 
  openChangelog, hasUnreadUpdates, 
  handleLogout 
}) {
  return (
    <header className="sticky top-0 z-50 shadow-sm transition-colors duration-200 border-b bg-[var(--bg-header)] border-[var(--border-color)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center flex-wrap gap-4">
          
          <div className="flex items-center gap-4 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-3 m-0">
              {/* Keret nélküli logó */}
              <img src="/icon-192.png" alt="Logó" className="w-8 h-8 object-contain" />
              <span className="text-[var(--brand-primary)]">Szendvics Szerda</span>
            </h1>
            {user && (
              <button 
                onClick={() => { setIsProfileView(true); setIsAdminView(false); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all border shadow-sm ${
                  isProfileView 
                    ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]' 
                    : 'bg-[var(--bg-input)] border-[var(--border-color)] text-[var(--text-main)] hover:opacity-80'
                }`}
                title="Profilom szerkesztése"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
                {user.name ? user.name : user.email}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {isAdminView && user?.role === 'ADMIN' && (
              <button className="px-3 py-2 rounded-xl text-sm font-semibold transition opacity-90 hover:opacity-100 shadow-sm bg-[var(--action-primary)] text-white" onClick={() => { setIsAdminView(false); setIsProfileView(false); }}>
                Felhasználói Nézet
              </button>
            )}
            {!isAdminView && user?.role === 'ADMIN' && (
              <button className="px-3 py-2 rounded-xl text-sm font-semibold transition opacity-90 hover:opacity-100 shadow-sm bg-[var(--action-primary)] text-white" onClick={() => { setIsAdminView(true); setIsProfileView(false); }}>
                📊 Admin Műszerfal
              </button>
            )}
            
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-xl transition-colors border shadow-sm flex items-center justify-center bg-[var(--bg-input)] text-[var(--text-main)] border-[var(--border-color)] hover:opacity-80"
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
            
            <button 
              onClick={openChangelog}
              className="relative p-2 rounded-xl transition-colors border shadow-sm flex items-center justify-center bg-[var(--bg-input)] text-[var(--text-main)] border-[var(--border-color)] hover:opacity-80"
            >
              📢
              {hasUnreadUpdates && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[var(--bg-header)]"></span>
              )}
            </button>

            <button className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-xl text-sm font-semibold transition shadow-sm" onClick={() => handleLogout(false)}>
              Kilépés
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}

export default Header;