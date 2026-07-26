import { useState } from 'react';
import { toast } from 'react-hot-toast'; 

function Login({ onLoginSuccess }) {
  const [view, setView] = useState('login'); // Lehet: 'login', 'register', 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false); // 🛑 ÚJ: Sikeres jelszó-igénylés jelző

  const handleLogin = async (e) => {
    if (e) e.preventDefault(); 
    setIsLoading(true);
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('sandwichToken', data.token);
        toast.success("Sikeres bejelentkezés!"); 
        onLoginSuccess(data.user); 
      } else { 
        toast.error(data.error); 
      }
    } finally {
      setIsLoading(false);
    }
  }

  const handleRegister = async (e) => {
    if (e) e.preventDefault();
    if (!name || !email || !password) {
      toast.error("Kérlek, tölts ki minden mezőt!"); 
      return;
    }
    
    setIsLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }) 
      });
      if (res.ok) {
        toast.success("Sikeres regisztráció! Jelentkezz be."); 
        setView('login');
        setName(''); setPassword('');
      } else {
        const data = await res.json();
        toast.error(data.error); 
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    if (e) e.preventDefault();
    if (!email) {
      toast.error("Kérlek, add meg az e-mail címed!");
      return;
    }

    setIsLoading(true);
    setForgotSuccess(false);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/forgot-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      
      if (res.ok) {
        setForgotSuccess(true);
        toast.success("A visszaállítási linket elküldtük!");
      } else {
        const data = await res.json();
        toast.error(data.error || "Hiba történt a kérés során.");
      }
    } catch (err) {
      toast.error("Hálózati hiba történt!");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (view === 'login') handleLogin();
    else if (view === 'register') handleRegister();
    else handleForgotPassword();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 transition-colors" style={{ backgroundColor: 'var(--bg-main)', fontFamily: '"Inter", "Segoe UI", sans-serif' }}>
      
      <div className="w-full max-w-md p-8 sm:p-10 rounded-[2rem] border shadow-xl transition-colors" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        
        <div className="text-center mb-10">
          <h2 className="flex items-center justify-center gap-4 w-full m-0 mb-4 font-black uppercase tracking-tighter flex-wrap leading-none" style={{ color: 'var(--brand-primary)' }}>
            <img 
              src="/icon-192.png" 
              alt="Logó" 
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md"
            />
            <span className="text-4xl sm:text-5xl">Szendvics Szerda</span>
          </h2>
          
          {/* 🛑 JAVÍTÁS: A sötétebb, jól látható szín (var(--text-main)) biztosítja, hogy ne legyen halvány a szöveg */}
          <p className="m-0 text-base sm:text-lg font-bold" style={{ color: 'var(--text-main)' }}>
            {view === 'login' && 'Jelentkezz be a rendeléshez.'}
            {view === 'register' && 'Hozd létre a fiókod.'}
            {view === 'forgot' && 'Add meg az e-mail címed a visszaállításhoz.'}
          </p>
        </div>

        {/* 🛑 ÚJ: Sikeres jelszóküldési üzenet doboz */}
        {forgotSuccess && (
          <div className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 text-center font-bold">
            ✔ Ha létezik fiók ezzel a címmel, elküldtük a jelszó-visszaállítási linket az e-mail fiókodba!
          </div>
        )}

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          {view === 'register' && (
            <input 
              type="text" 
              placeholder="Teljes neved (pl. Teszt Elek)" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              onKeyDown={handleKeyDown}
              autoComplete="name"
              className="w-full p-4 text-lg rounded-xl border font-bold focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-shadow"
              style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
            />
          )}
          
          <input 
            type="email" 
            placeholder="E-mail cím" 
            value={email} 
            onChange={e => { setEmail(e.target.value); setForgotSuccess(false); }} 
            onKeyDown={handleKeyDown}
            autoComplete="email"
            className="w-full p-4 text-lg rounded-xl border font-bold focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-shadow"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
          />
          
          {view !== 'forgot' && (
            <div className="relative">
              <input 
                type="password" 
                placeholder="Jelszó" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                onKeyDown={handleKeyDown}
                autoComplete={view === 'login' ? "current-password" : "new-password"}
                className="w-full p-4 text-lg rounded-xl border font-bold focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-shadow"
                style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
              />
              {view === 'login' && (
                <div className="text-right mt-2">
                  <span 
                    onClick={() => { setView('forgot'); setForgotSuccess(false); }}
                    className="text-sm font-bold cursor-pointer transition-opacity hover:opacity-75"
                    style={{ color: 'var(--brand-primary)' }}
                  >
                    Elfelejtetted a jelszavad?
                  </span>
                </div>
              )}
            </div>
          )}
          
          <button 
            type="submit"
            disabled={isLoading}
            className="w-full mt-4 disabled:opacity-70 text-white font-bold py-4 px-4 rounded-xl transition-colors shadow-sm flex justify-center items-center gap-2 text-xl bg-[var(--action-primary)] hover:bg-[var(--action-hover)]"
          >
            {isLoading ? (
              <span className="spinner" style={{ width: '24px', height: '24px', borderTopColor: 'white' }}></span>
            ) : (
              view === 'login' ? 'Bejelentkezés' : 
              view === 'register' ? 'Regisztráció' : 
              'Új jelszó kérése'
            )}
          </button>
        </form>

        <div className="mt-8 text-center border-t pt-6" style={{ borderColor: 'var(--border-color)' }}>
          <p className="text-base font-bold m-0" style={{ color: 'var(--text-main)' }}>
            {view === 'login' && (
              <>Nincs még fiókod? <span onClick={() => setView('register')} className="cursor-pointer transition-opacity hover:opacity-75" style={{ color: 'var(--brand-primary)' }}>Regisztrálj itt!</span></>
            )}
            {view === 'register' && (
              <>Már van fiókod? <span onClick={() => setView('login')} className="cursor-pointer transition-opacity hover:opacity-75" style={{ color: 'var(--brand-primary)' }}>Jelentkezz be!</span></>
            )}
            {view === 'forgot' && (
              <span onClick={() => { setView('login'); setForgotSuccess(false); }} className="cursor-pointer transition-opacity hover:opacity-75" style={{ color: 'var(--brand-primary)' }}>
                Vissza a bejelentkezéshez
              </span>
            )}
          </p>
        </div>

      </div>
    </div>
  );
}

export default Login;