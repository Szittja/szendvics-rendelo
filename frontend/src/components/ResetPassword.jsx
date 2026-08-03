import { useState } from 'react';
import { toast } from 'react-hot-toast';

// JAVÍTÁS: A komponens most már fogadja a propokat az App.jsx-ből!
function ResetPassword({ token, onResetSuccess }) {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) {
      toast.error("Add meg az új jelszavadat!");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password })
      });
      
      const data = await res.json();

      if (res.ok) {
        setSuccess(true);
        toast.success("Sikeres jelszó-módosítás!");
        setTimeout(() => {
          // JAVÍTÁS: Navigálás helyett meghívjuk az App.jsx által küldött függvényt
          if (onResetSuccess) onResetSuccess();
        }, 2500);
      } else {
        toast.error(data.error || "Hiba történt a jelszó módosításakor.");
      }
    } catch (err) {
      toast.error("Hálózati hiba történt!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 transition-colors" style={{ backgroundColor: 'var(--bg-main)', fontFamily: '"Inter", "Segoe UI", sans-serif' }}>
      
      <div className="w-full max-w-md p-8 sm:p-10 rounded-[2rem] border shadow-xl transition-colors" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        
        <div className="text-center mb-10">
          <h2 className="flex items-center justify-center gap-3 w-full m-0 mb-3 text-3xl font-black" style={{ color: 'var(--brand-primary)' }}>
            <span>🔐</span> Új jelszó
          </h2>
          <p className="m-0 text-base sm:text-lg font-bold" style={{ color: 'var(--text-main)' }}>
            Add meg az új jelszavadat a fiókodhoz.
          </p>
        </div>

        {/* SIKERES JELSZÓMÓDOSÍTÁS ÜZENET */}
        {success ? (
          <div className="p-6 rounded-xl bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 text-center font-bold text-lg">
            🎉 Sikeresen megváltoztattad a jelszavadat! <br />
            <span className="text-sm font-normal">Átirányítás a bejelentkezéshez...</span>
          </div>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <input 
              type="password" 
              placeholder="Új jelszó" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required
              className="w-full p-4 text-lg rounded-xl border font-bold focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-shadow"
              style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
            />
            
            <button 
              type="submit"
              disabled={isLoading}
              className="w-full mt-4 disabled:opacity-70 text-white font-bold py-4 px-4 rounded-xl transition-colors shadow-sm flex justify-center items-center gap-2 text-xl bg-[var(--action-primary)] hover:bg-[var(--action-hover)]"
            >
              {isLoading ? (
                <span className="spinner" style={{ width: '24px', height: '24px', borderTopColor: 'white' }}></span>
              ) : (
                'Mentés és Bejelentkezés'
              )}
            </button>
          </form>
        )}

        <div className="mt-8 text-center border-t pt-6" style={{ borderColor: 'var(--border-color)' }}>
          <span 
            // JAVÍTÁS: Itt is az onResetSuccess-t használjuk a visszalépéshez
            onClick={() => { if (onResetSuccess) onResetSuccess(); }} 
            className="cursor-pointer transition-opacity hover:opacity-75 text-base font-bold" 
            style={{ color: 'var(--text-muted)' }}
          >
            Mégse, vissza a bejelentkezéshez
          </span>
        </div>

      </div>
    </div>
  );
}

export default ResetPassword;
