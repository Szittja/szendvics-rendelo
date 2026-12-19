import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

function ProfileSettings({ user, setUser, setIsProfileView, isSubscribed, subscribeToPush, unsubscribeFromPush }) {
  const [editProfileName, setEditProfileName] = useState('');
  const [editProfileEmail, setEditProfileEmail] = useState('');
  const [editProfilePassword, setEditProfilePassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setEditProfileName(user.name || '');
      setEditProfileEmail(user.email || '');
      setEditProfilePassword('');
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('sandwichToken')}` 
        },
        body: JSON.stringify({ name: editProfileName, email: editProfileEmail, password: editProfilePassword })
      });
      const data = await res.json();
      
      if (res.ok) {
        toast.success('Adataid sikeresen frissítve!');
        setUser(data.user); 
        localStorage.setItem('sandwichUser', JSON.stringify(data.user)); 
        setEditProfilePassword('');
      } else {
        toast.error(data.error);
      }
    } catch (err) {
      toast.error('Hálózati hiba történt a mentés során!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto text-left">
      
      {/* FEJLÉC ÉS VISSZA GOMB */}
      <div className="flex items-center justify-center relative mb-12 px-1">
        <h2 className="text-6xl sm:text-7xl font-black m-0 text-center uppercase tracking-tight" style={{ color: 'var(--text-main)' }}>
          Profil Beállítások
        </h2>
        <button 
          onClick={() => setIsProfileView(false)} 
          className="absolute right-0 flex items-center gap-2 text-lg sm:text-xl font-bold bg-transparent border-none cursor-pointer hover:opacity-70 transition-opacity p-0"
          style={{ color: 'var(--text-muted)' }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Vissza
        </button>
      </div>
      
      {/* ŰRLAP KÁRTYA */}
      <div className="p-6 sm:p-8 rounded-[2rem] border shadow-sm transition-colors bg-[var(--bg-card)] border-[var(--border-color)]">
        <form onSubmit={handleUpdateProfile} className="flex flex-col gap-6">
          
          <div>
            <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Név</label>
            <input 
              type="text" 
              value={editProfileName} 
              onChange={e => setEditProfileName(e.target.value)} 
              placeholder="Pl. Kiss Péter" 
              required 
              className="w-full p-4 rounded-xl border border-[var(--border-color)] font-medium focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-shadow bg-[var(--bg-input)] text-[var(--text-main)]"
            />
          </div>
          
          <div>
            <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">E-mail cím</label>
            <input 
              type="email" 
              value={editProfileEmail} 
              onChange={e => setEditProfileEmail(e.target.value)} 
              required 
              className="w-full p-4 rounded-xl border border-[var(--border-color)] font-medium focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-shadow bg-[var(--bg-input)] text-[var(--text-main)]"
            />
          </div>
          
          <div>
            <label className="block mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Új jelszó (Opcionális)</label>
            <input 
              type="password" 
              value={editProfilePassword} 
              onChange={e => setEditProfilePassword(e.target.value)} 
              placeholder="Csak akkor töltsd ki, ha módosítani akarod" 
              className="w-full p-4 rounded-xl border border-[var(--border-color)] font-medium focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-shadow bg-[var(--bg-input)] text-[var(--text-main)]"
            />
          </div>
          
          <div className="pt-2">
            <button 
              type="submit" 
              disabled={isLoading} 
              className="w-full disabled:opacity-70 text-white font-bold py-4 px-4 rounded-xl transition-colors shadow-sm flex justify-center items-center text-lg bg-[var(--action-primary)] hover:bg-[var(--action-hover)]"
            >
              {isLoading ? <span className="spinner" style={{ width: '24px', height: '24px', borderTopColor: 'white' }}></span> : 'Adatok mentése'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default ProfileSettings;
