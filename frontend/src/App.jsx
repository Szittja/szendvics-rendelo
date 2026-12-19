import { useState, useEffect } from 'react';
import Login from './components/Login';
import Cart from './components/Cart';
import AdminDashboard from './components/AdminDashboard';
import ProfileSettings from './components/ProfileSettings';
import SandwichCard from './components/SandwichCard';
import Header from './components/Header';
import OrderHistory from './components/OrderHistory';
import SandwichSkeleton from './components/SandwichSkeleton';
import UserAlerts from './components/UserAlerts';
import AdminSettings from './components/AdminSettings';
import ChangelogModal from './components/ChangelogModal';
import { toast, Toaster } from 'react-hot-toast'; 
import { useStore } from './store';
import './App.css';
import ResetPassword from './components/ResetPassword';

// Segédfüggvény a VAPID kulcs átalakításához
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function App() {
  const { 
    user, setUser, logout, 
    cart, setCart, addToCart, clearCart, 
    isAdminView, setIsAdminView, 
    isProfileView, setIsProfileView 
  } = useStore();

  const [sandwiches, setSandwiches] = useState([]);
  const [isLoadingSandwiches, setIsLoadingSandwiches] = useState(true);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [quantities, setQuantities] = useState({});
  const [myOrders, setMyOrders] = useState([]);
  const [hasUnpaid, setHasUnpaid] = useState(false);
  const [isOrderingOpen, setIsOrderingOpen] = useState(false);
  const [serverSettings, setServerSettings] = useState({ isAutoClose: false, isManualClosed: true });
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');
  const [isEndingSoon, setIsEndingSoon] = useState(false);
  const [isVacationMode, setIsVacationMode] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [changelogData, setChangelogData] = useState([]);
  const [showChangelog, setShowChangelog] = useState(false);
  const [hasUnreadUpdates, setHasUnreadUpdates] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const urlParams = new URLSearchParams(window.location.search);
  const resetToken = urlParams.get('token');

  useEffect(() => {
    const storedUser = localStorage.getItem('sandwichUser');
    const lastActivity = localStorage.getItem('lastActivityTime');
    
    if (storedUser && lastActivity) {
      const now = Date.now();
      const INACTIVITY_LIMIT = 30 * 60 * 1000; 
      
      if (now - parseInt(lastActivity, 10) > INACTIVITY_LIMIT) {
        logout(); 
        toast('A munkameneted biztonsági okokból lejárt. Kérlek, jelentkezz be újra!', { 
          id: 'logout-toast', 
          icon: '⏱️' 
        });
      }
    }
  }, []);

  useEffect(() => {
    const checkSubscription = async () => {
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        setIsSubscribed(!!subscription);
      }
    };
    checkSubscription();
  }, []);

  const getThisMonday = () => {
    const now = new Date();
    const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay(); 
    const thisMonday = new Date(now);
    thisMonday.setDate(now.getDate() - (dayOfWeek - 1));
    thisMonday.setHours(0, 0, 0, 0);
    return thisMonday;
  };

  useEffect(() => {
    const checkTimeWindow = () => {
      if (import.meta.env.VITE_TEST_MODE === 'true') {
        setIsOrderingOpen(true); setIsFeedbackOpen(true);
        setTimeLeft("Teszt mód"); return;
      }

      const now = new Date();
      const day = now.getDay();
      const hours = now.getHours();
      
      let isOpen = false;
      
      // Az új, letisztult nyitvatartási logika a 12:00-es fail-safe beépítésével
      if (day === 2) {
        isOpen = true; // Kedden fixen nyitva
      } else if (day === 3) {
        if (serverSettings.isAutoClose !== false) {
          isOpen = hours < 10; // Automata 10-ig
        } else {
          isOpen = serverSettings.isManualClosed === false && hours < 12; // Kézi, max 12-ig!
        }
      }

      setIsOrderingOpen(isOpen);
      setIsFeedbackOpen((day === 3 && hours >= 12) || day === 4);

      // A visszaszámláló ÓRA csak Automata módban és csak Kedd/Szerdán pörögjön
      if (isOpen && serverSettings.isAutoClose !== false) {
        const target = new Date(now);
        const daysToWednesday = 3 - day;
        target.setDate(now.getDate() + daysToWednesday);
        target.setHours(10, 0, 0, 0);
        
        const diff = target.getTime() - now.getTime();
        if (diff > 0) {
          const h = Math.floor(diff / (1000 * 60 * 60));
          const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const s = Math.floor((diff % (1000 * 60)) / 1000);
          
          const formatTime = (num) => num.toString().padStart(2, '0');
          setTimeLeft(`${formatTime(h)}:${formatTime(m)}:${formatTime(s)}`);
          setIsEndingSoon(diff <= 15 * 60 * 1000);
        } else { setTimeLeft(''); setIsEndingSoon(false); }
      } else { 
        // Manuális módban eltüntetjük az órát (nincs értelme)
        setTimeLeft(''); setIsEndingSoon(false); 
      }
    }
    
    checkTimeWindow();
    const interval = setInterval(checkTimeWindow, 1000); 
    return () => clearInterval(interval);
  }, [serverSettings]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('sandwichToken');
    return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
  };

  const loadSandwiches = () => {
    setIsLoadingSandwiches(true);
    fetch(`${import.meta.env.VITE_API_URL}/api/sandwiches`, { headers: getAuthHeaders() })
      .then(res => {
        if (res.status === 401 || res.status === 403) handleLogout(true);
        return res.json();
      })
      .then(data => { 
        if (Array.isArray(data)) setSandwiches(data); 
        setIsLoadingSandwiches(false); 
      })
      .catch(err => {
        console.error("Hiba a szendvicsek betöltésekor", err);
        setIsLoadingSandwiches(false);
      });
  }

  const loadSettings = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/settings`);
      if (res.ok) {
        const data = await res.json();
        setIsVacationMode(data.isVacation);
        setServerSettings(data); // Ezt a sort adtuk hozzá!
      }
    } catch (error) {
      console.error("Hiba a beállítások betöltésekor", error);
    }
  };

  const toggleVacationMode = async () => {
    const newState = !isVacationMode;
    setIsVacationMode(newState); 
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/settings`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ isVacation: newState })
      });
      
      if (res.ok) {
        toast.success(newState ? "🏖️ Szabadság mód BEKAPCSOLVA" : "✅ Szabadság mód KIKAPCSOLVA");
      } else {
        throw new Error('Hiba a mentésnél');
      }
    } catch (error) {
      setIsVacationMode(!newState); 
      toast.error("Hiba történt a beállítás mentése során!");
    }
  };

  useEffect(() => { if (user) {loadSandwiches(); loadSettings();}}, [user])

  const loadMyOrders = async (userId) => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/orders/user/${userId}`, { headers: getAuthHeaders() });
    if (res.status === 401 || res.status === 403) return handleLogout(true);
    const data = await res.json()
    setMyOrders(data)

    const now = new Date();
    const thisMonday = getThisMonday();
    
    const thisWednesday2PM = new Date(thisMonday);
    thisWednesday2PM.setDate(thisMonday.getDate() + 2);
    thisWednesday2PM.setHours(14, 0, 0, 0);
    
    const isPastDeadline = now >= thisWednesday2PM;

    const hasDebt = data.some(order => {
      if (order.isPaid) return false; 
      
      const orderDate = new Date(order.createdAt);
      if (orderDate < thisMonday) {
        return true; 
      } else {
        return isPastDeadline; 
      }
    });
    
    setHasUnpaid(hasDebt);
  }

  useEffect(() => {
    if (user && !isAdminView) loadMyOrders(user.id)
  }, [isAdminView, user])

  const handleAddToCart = (sandwich) => {
    const qty = quantities[sandwich.id] || 1
    addToCart(sandwich, qty); 
    toast.success(`${qty}x ${sandwich.name} a kosárban!`, { duration: 2000 });
  }

  const submitOrder = async () => {
    setIsSubmittingOrder(true); 
    try {
      const items = cart.map(item => ({ sandwichId: item.sandwichId, quantity: item.quantity }))
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/orders`, {
        method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ items }) 
      })
      const data = await res.json()
      if (res.ok) {
        toast.success(data.message);
        clearCart();
        loadMyOrders(user.id)
      } else {
        if (res.status === 401 || res.status === 403) handleLogout(true);
        toast.error(data.error); 
      }
    } finally { setIsSubmittingOrder(false); }
  }

  const updateOrderItem = async (itemId, newQuantity) => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/order-items/${itemId}`, {
      method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ newQuantity })
    })
    if (res.status === 401 || res.status === 403) handleLogout(true);
    if (res.ok) loadMyOrders(user.id)
  }

  const cancelOrder = async (orderId) => {
    if(window.confirm("Biztosan törlöd ezt a rendelést?")) {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/orders/${orderId}`, { 
        method: 'DELETE', headers: getAuthHeaders() 
      })
      if (res.status === 401 || res.status === 403) handleLogout(true);
      if (res.ok) { toast.success("Rendelés törölve!"); loadMyOrders(user.id); }
    }
  }

  const submitFeedback = async (orderId) => {
    const text = window.prompt("Kérlek, írd le, mi nem volt megfelelő a rendeléssel kapcsolatban:");
    if (!text || text.trim() === "") return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/orders/${orderId}/feedback`, {
        method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ feedback: text })
      });
      if (res.ok) {
        toast.success("Köszönjük a visszajelzést, továbbítottuk az adminnak!");
        loadMyOrders(user.id); 
      } else {
        if (res.status === 401 || res.status === 403) handleLogout(true);
        const data = await res.json();
        toast.error(data.error);
      }
    } catch (error) { toast.error("Hálózati hiba! Kérlek, ellenőrizd az internetkapcsolatot."); }
  }

  const handleLogout = (isAuto = false) => { 
    logout(); 
    setHasUnpaid(false); 
    
    if (isAuto === true) {
      toast('Munkamenet lejárt! Inaktivitás miatt automatikusan kijelentkeztettünk.', { 
        id: 'logout-toast', 
        icon: '⏱️',
        duration: 5000
      });
    } else {
      toast.success('Sikeres kijelentkezés!', {
        id: 'manual-logout',
        duration: 3000
      });
    }
  }

  const subscribeToPush = async () => {
    // 1. Támogatja-e a böngésző a legalapvetőbb funkciókat?
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      toast.error("Ebből a böngészőből nem lehet feliratkozni! (Használj Chrome-ot, iOS-en pedig a Safariból add a Főképernyőhöz!)");
      return;
    }

    // 2. Engedély kérése a felhasználótól
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        toast.error("Nem adtál engedélyt az értesítésekre, így nem tudunk szólni!");
        return;
      }
    } catch (error) {
      toast.error("Hiba az engedély kérésekor! Próbáld meg Chrome-ból telepíteni az alkalmazást.");
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      const existingSubscription = await registration.pushManager.getSubscription();
      if (existingSubscription) {
        await existingSubscription.unsubscribe();
      }
      
      const publicVapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
      const convertedVapidKey = urlBase64ToUint8Array(publicVapidKey);

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedVapidKey
      });

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/notifications/subscribe`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(subscription)
      });

      if (res.ok) {
        setIsSubscribed(true);
        toast.success("Sikeresen feliratkoztál az értesítésekre! 🔔");
      } else {
        throw new Error('Hiba a szerver oldalon');
      }
    } catch (error) {
      console.error("Feliratkozási hiba:", error);
      toast.error("Hiba történt a feliratkozás során.");
    }
  };

  const unsubscribeFromPush = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        toast.info("Jelenleg nem vagy feliratkozva az értesítésekre.");
        return;
      }

      const isUnsubscribed = await subscription.unsubscribe();

      if (isUnsubscribed) {
        await fetch(`${import.meta.env.VITE_API_URL}/api/notifications/unsubscribe`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ endpoint: subscription.endpoint })
        });
        setIsSubscribed(false);
        toast.success("Sikeresen kikapcsoltad az értesítéseket! 🔕");
      }
    } catch (error) {
      console.error("Hiba a leiratkozásnál:", error);
      toast.error("Hiba történt a leiratkozás során.");
    }
  };

  useEffect(() => {
    const fetchChangelog = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/changelog`);
        if (res.ok) {
          const data = await res.json();
          setChangelogData(data);
          
          if (data.length > 0) {
            const lastSeenVersion = localStorage.getItem('lastSeenVersion');
            if (lastSeenVersion !== data[0].version) {
              setHasUnreadUpdates(true);
            }
          }
        }
      } catch (error) {
        console.error("Nem sikerült betölteni a frissítéseket:", error);
      }
    };
    fetchChangelog();
  }, []);

  const openChangelog = () => {
    setShowChangelog(true);
    setHasUnreadUpdates(false);
    if (changelogData.length > 0) {
      localStorage.setItem('lastSeenVersion', changelogData[0].version);
    }
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('sandwichTheme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('sandwichTheme', newTheme ? 'dark' : 'light');
    
    if (newTheme) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  };

  useEffect(() => {
    if (!user) return;
    let timeoutId;
    const INACTIVITY_LIMIT = 30 * 60 * 1000; 

    const resetTimer = () => {
      localStorage.setItem('lastActivityTime', Date.now().toString());
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => { handleLogout(true); }, INACTIVITY_LIMIT);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const lastActivity = parseInt(localStorage.getItem('lastActivityTime') || '0', 10);
        if (Date.now() - lastActivity > INACTIVITY_LIMIT) handleLogout(true);
        else resetTimer(); 
      }
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart', 'touchmove'];
    events.forEach(event => window.addEventListener(event, resetTimer));
    document.addEventListener('visibilitychange', handleVisibilityChange);
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      events.forEach(event => window.removeEventListener(event, resetTimer));
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user]);

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  return (
    <div className="min-h-screen transition-colors duration-200 pb-12 bg-[var(--bg-main)]" style={{ fontFamily: '"Inter", "Segoe UI", sans-serif' }}>
      
      <Toaster 
        position="top-center" 
        toastOptions={{
          duration: 3000, 
          style: { background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', fontWeight: 'bold' },
          success: { iconTheme: { primary: '#10b981', secondary: 'var(--bg-card)' } },
          error: { iconTheme: { primary: '#ef4444', secondary: 'var(--bg-card)' } },
        }}
      />

      {!user ? (
        resetToken ? (
          <ResetPassword 
            token={resetToken} 
            onResetSuccess={() => window.location.href = '/'} 
          />
        ) : (
          <Login onLoginSuccess={(userData) => setUser(userData)} /> 
        )
      ) : (
        <>
          <Header 
            user={user}
            isProfileView={isProfileView} setIsProfileView={setIsProfileView}
            isAdminView={isAdminView} setIsAdminView={setIsAdminView}
            isDarkMode={isDarkMode} toggleTheme={toggleTheme}
            openChangelog={openChangelog} hasUnreadUpdates={hasUnreadUpdates}
            handleLogout={handleLogout}
          />

          <div className="max-w-7xl mx-auto my-8 px-4 sm:px-6 lg:px-8">
            
            {!isAdminView && !isProfileView && (
              <UserAlerts 
                hasUnpaid={hasUnpaid} 
                isOrderingOpen={isOrderingOpen} 
                isEndingSoon={isEndingSoon} 
                timeLeft={timeLeft} 
              />
            )}

            {isProfileView ? (
              <ProfileSettings 
                user={user} 
                setUser={setUser} 
                setIsProfileView={setIsProfileView} 
                isSubscribed={isSubscribed} 
                subscribeToPush={subscribeToPush} 
                unsubscribeFromPush={unsubscribeFromPush} 
              />
            ) : isAdminView ? (
              <>
                <AdminSettings isVacationMode={isVacationMode} toggleVacationMode={toggleVacationMode} />
                <AdminDashboard user={user} sandwiches={sandwiches} loadSandwiches={loadSandwiches} />
              </>
            ) : (
              <div className="user-layout">
                <div className="section-kinalat text-center">
                  <h3 
                    className="text-xl sm:text-2xl font-black mb-12 mt-0 flex items-center justify-center gap-4 uppercase tracking-tight" 
                    style={{ color: 'var(--text-main)' }}
                  >
                    🍔 Elérhető finomságok
                  </h3>
                  
                  {isVacationMode ? (
                    <div className="text-center p-12 sm:p-16 rounded-[2rem] shadow-sm border w-full transition-colors duration-200 bg-[var(--bg-card)] border-[var(--border-color)]">
                      <h2 className="text-6xl sm:text-7xl mb-6 mt-0">🏖️</h2>
                      <h3 className="text-3xl font-extrabold mb-4 mt-0 text-[var(--brand-primary)]">A héten szabadságon vagyok!</h3>
                      <p className="text-lg leading-relaxed m-0 text-[var(--text-muted)] font-medium">
                        Ezen a héten sajnos szünetel a rendelés. <br />
                        Jövő héten újra várunk a megszokott, legfinomabb szendvicsekkel!
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-6 w-full" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
                      {isLoadingSandwiches ? (
                        Array.from({ length: 6 }).map((_, index) => (
                          <SandwichSkeleton key={index} />
                        ))
                      ) : (
                        sandwiches.filter(sw => sw.isActive).map(sw => (
                          <SandwichCard 
                            key={sw.id} 
                            sw={sw} 
                            quantities={quantities} 
                            setQuantities={setQuantities} 
                            isOrderingOpen={isOrderingOpen} 
                            addToCart={handleAddToCart} 
                          />
                        ))
                      )}
                    </div>
                  )}
                </div>
                
                {/* ÍGY KERÜLT BE A FUNKCIÓ NYÍLFÜGGVÉNYKÉNT AZ AZONOSÍTÓVAL */}
                <OrderHistory 
                  myOrders={myOrders}
                  getThisMonday={getThisMonday}
                  updateOrderItem={updateOrderItem}
                  cancelOrder={cancelOrder}
                  submitFeedback={submitFeedback}
                  isOrderingOpen={isOrderingOpen}
                  isFeedbackOpen={isFeedbackOpen}
                  refreshData={() => loadMyOrders(user.id)} 
                />

                <Cart 
                  cart={cart} 
                  setCart={setCart} 
                  cartTotal={cartTotal} 
                  submitOrder={submitOrder} 
                  isOrderingOpen={isOrderingOpen} 
                  isSubmittingOrder={isSubmittingOrder} 
                />
              </div>
            )}
          </div>

          <ChangelogModal 
            showChangelog={showChangelog} 
            setShowChangelog={setShowChangelog} 
            changelogData={changelogData} 
          />
        </>
      )}
    </div>
  );
}

export default App;