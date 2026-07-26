import React, { useState } from 'react';
import { toast } from 'react-hot-toast';

function ResetPassword({ token, onResetSuccess }) {
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 2) {
      toast.error("Kérlek, adj meg egy legalább 2 karakteres jelszót!");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        toast.success(data.message);
        onResetSuccess(); // Sikeres mentés esetén visszadobjuk a kezdőlapra
      } else {
        toast.error(data.error);
      }
    } catch (err) {
      toast.error("Hálózati hiba történt!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto p-8 mt-12 bg-[var(--bg-card)] rounded-[2rem] shadow-sm border border-[var(--border-color)]">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-black mb-2 uppercase tracking-tight text-[var(--brand-primary)]">
          🔐 Új jelszó
        </h2>
        <p className="text-[var(--text-muted)] font-medium m-0">
          Add meg az új jelszavadat a fiókodhoz.
        </p>
      </div>

      <form className="flex flex-col gap-4 w-full" onSubmit={handleSubmit}>
        <input 
          type="password" 
          placeholder="Új jelszó" 
          value={newPassword} 
          onChange={e => setNewPassword(e.target.value)}
          className="w-full p-4 text-lg rounded-xl border-2 border-[var(--border-color)] bg-[var(--bg-main)] text-[var(--text-main)] outline-none focus:border-[var(--brand-primary)] font-bold transition-colors"
        />
        
        <button 
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-4 rounded-xl font-bold text-lg text-white bg-slate-800 hover:bg-slate-700 disabled:opacity-70 transition-colors mt-2"
        >
          {isLoading ? 'Mentés folyamatban...' : 'Mentés és Bejelentkezés'}
        </button>
      </form>

      <div className="mt-6 text-center">
        <button 
          type="button"
          onClick={onResetSuccess}
          className="text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
        >
          Mégse, vissza a bejelentkezéshez
        </button>
      </div>
    </div>
  );
}

export default ResetPassword;