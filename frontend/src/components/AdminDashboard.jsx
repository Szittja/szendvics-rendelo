import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

function AdminDashboard({ user, sandwiches, loadSandwiches }) {
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminSummary, setAdminSummary] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminSettings, setAdminSettings] = useState({ isVacation: false, revolutLink: '' });
  
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(true);
  const [expandedSandwiches, setExpandedSandwiches] = useState({});
  const [newSandwichName, setNewSandwichName] = useState('');
  const [newSandwichPrice, setNewSandwichPrice] = useState('');
  const [editingSandwichId, setEditingSandwichId] = useState(null);
  const [editSandwichName, setEditSandwichName] = useState('');
  const [editSandwichPrice, setEditSandwichPrice] = useState('');
  const [editSandwichIsActive, setEditSandwichIsActive] = useState(true);

  const superAdminEmail = import.meta.env.VITE_SUPERADMIN_EMAIL || 'erdelyi.peter@compmarket.hu';

  const getAuthHeaders = () => {
    const token = localStorage.getItem('sandwichToken');
    return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
  };

  const getThisMonday = () => {
    const now = new Date();
    const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay(); 
    const thisMonday = new Date(now);
    thisMonday.setDate(now.getDate() - (dayOfWeek - 1));
    thisMonday.setHours(0, 0, 0, 0);
    return thisMonday;
  };

  const loadAdminData = async () => {
    setIsLoadingAdmin(true); 
    try {
      const fetchOpts = { headers: getAuthHeaders() };
      const [resOrders, resSummary, resUsers, resSettings] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/api/admin/orders`, fetchOpts),
        fetch(`${import.meta.env.VITE_API_URL}/api/admin/summary`, fetchOpts),
        fetch(`${import.meta.env.VITE_API_URL}/api/admin/users`, fetchOpts),
        fetch(`${import.meta.env.VITE_API_URL}/api/settings`, fetchOpts)
      ]);

      setAdminOrders(await resOrders.json());
      setAdminSummary(await resSummary.json());
      setAdminUsers(await resUsers.json());
      setAdminSettings(await resSettings.json()); 
    } catch (error) {
      toast.error("Hiba az admin adatok betöltésekor!"); 
    } finally {
      setIsLoadingAdmin(false); 
    }
  };

  useEffect(() => { loadAdminData(); }, []);

  const handleSaveSettings = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/settings`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(adminSettings)
      });
      if (res.ok) {
        toast.success("Beállítások sikeresen mentve!");
      } else {
        toast.error("Hiba a beállítások mentésekor!");
      }
    } catch (err) {
      toast.error("Szerverhiba mentéskor!");
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ role: newRole }) 
      });
      if (res.ok) {
        toast.success("Jogosultság módosítva!");
        loadAdminData();
      } else {
        const data = await res.json();
        toast.error(data.error);
      }
    } catch (err) {
      toast.error("Hiba a művelet során!");
    }
  };

  const getDetailedSummary = () => {
    const summary = {};
    if (!adminOrders) return summary;
    const thisMonday = getThisMonday();
    const thisWeekOrders = adminOrders.filter(order => new Date(order.createdAt) >= thisMonday);
  
    thisWeekOrders.forEach(order => {
      const userName = order.user?.name || 'Ismeretlen';
      order.items.forEach(item => {
        const sandwichName = item.sandwich?.name || 'Ismeretlen szendvics';
        if (!summary[sandwichName]) summary[sandwichName] = { total: 0, buyers: {} };
        summary[sandwichName].total += item.quantity;
        if (!summary[sandwichName].buyers[userName]) summary[sandwichName].buyers[userName] = 0;
        summary[sandwichName].buyers[userName] += item.quantity;
      });
    });
    return summary;
  }; 

  const handleAddSandwich = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/api/admin/sandwiches`, {
        method: 'POST', 
        headers: getAuthHeaders(),
        body: JSON.stringify({ name: newSandwichName, price: newSandwichPrice })
      });
      toast.success("Új szendvics hozzáadva!");
      setNewSandwichName(''); setNewSandwichPrice('');
      loadSandwiches();
    } catch(err) { toast.error("Hiba a mentésnél!"); }
  };

  const handleUpdateSandwich = async (id) => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/api/admin/sandwiches/${id}`, {
        method: 'PUT', 
        headers: getAuthHeaders(),
        body: JSON.stringify({ name: editSandwichName, price: editSandwichPrice, isActive: editSandwichIsActive })
      });
      toast.success("Kínálat frissítve!");
      setEditingSandwichId(null);
      loadSandwiches();
    } catch(err) { toast.error("Hiba a frissítésnél!"); }
  };

  const handleToggleActive = async (sandwich) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/sandwiches/${sandwich.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ 
          name: sandwich.name, 
          price: sandwich.price, 
          isActive: !sandwich.isActive 
        })
      });
      if (res.ok) {
        toast.success(sandwich.isActive ? "Szendvics inaktiválva! ❌" : "Szendvics aktiválva! ✅");
        loadSandwiches();
      } else {
        toast.error("Hiba az állapot módosításakor!");
      }
    } catch(err) {
      toast.error("Szerverhiba az állapotváltásnál!");
    }
  };

  const handleDeleteSandwich = async (id) => {
    if (!window.confirm('Biztosan törölni szeretnéd ezt a szendvicset?')) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/sandwiches/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      
      if (res.ok) {
        toast.success("Szendvics sikeresen törölve!");
        loadSandwiches();
      } else {
        const data = await res.json();
        toast.error(data.error || "Hiba történt a törlés során!", {
          duration: 6000, 
        });
      }
    } catch(err) {
      toast.error("Szerverhiba a törlés során!");
    }
  };

  const handleAdminDeleteOrder = async (orderId) => {
    if (!window.confirm('Biztosan törölni szeretnéd ezt a rendelést? Ez a művelet nem vonható vissza!')) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/orders/${orderId}`, { 
          method: 'DELETE',
          headers: getAuthHeaders() 
      });
      if (res.ok) {
        setAdminOrders(prevOrders => prevOrders.filter(order => order.id !== orderId));
        toast.success("A rendelés sikeresen törölve!"); 
      } else {
        const data = await res.json();
        toast.error(data.error); 
      }
    } catch (error) {
      toast.error("Szerverhiba történt a művelet során.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {isLoadingAdmin ? (
        <div className="col-span-1 lg:col-span-3 flex flex-col items-center justify-center min-h-[50vh] w-full">
          <span className="spinner mb-5" style={{ borderTopColor: 'var(--brand-primary)', width: '50px', height: '50px' }}></span>
          <h2 className="text-xl font-bold text-[var(--text-main)]">Admin adatok szinkronizálása...</h2>
        </div>
      ) : (
        <>
          {/* ÚJ HELY: Rendszer Beállítások a legtetején, 3 oszlopos szélességben */}
          <div className="col-span-1 lg:col-span-3 mb-2">
            <h3 className="text-xl sm:text-2xl font-black mb-6 mt-0 flex items-center gap-4 uppercase tracking-tight text-[var(--text-main)]">
              ⚙️ Rendszer Beállítások
            </h3>
            <div className="p-6 sm:p-8 rounded-[2rem] border shadow-sm bg-[var(--bg-card)] border-[var(--border-color)] flex flex-col gap-6">
              
              {/* 1. Revolut Link (Gomb nélkül) */}
              <div>
                <label className="block text-sm font-bold text-[var(--text-main)] mb-2">Revolut Fizetési Link (Opcionális)</label>
                <div className="flex flex-col sm:flex-row gap-4">
                  <input 
                    type="text" 
                    placeholder="pl. https://revolut.me/te_neved"
                    value={adminSettings.revolutLink || ''}
                    onChange={e => setAdminSettings({...adminSettings, revolutLink: e.target.value})}
                    className="flex-1 p-4 rounded-xl border font-medium focus:ring-2 focus:ring-[var(--brand-primary)] outline-none bg-[var(--bg-input)] border-[var(--border-color)] text-[var(--text-main)]"
                  />
                </div>
              </div>

              {/* 2. Rendelési időszak felülbírálása */}
              <div className="border-t border-[var(--border-color)] pt-6">
                <h4 className="text-sm font-bold text-[var(--text-main)] mb-3 flex items-center gap-2">
                  🕒 Szerdai zárás felülbírálása (A keddi nyitás mindig automatikus!)
                </h4>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button 
                    onClick={() => setAdminSettings({...adminSettings, isAutoClose: !adminSettings.isAutoClose})}
                    className={`flex-1 py-3 px-4 rounded-xl font-bold shadow-sm transition-all ${adminSettings.isAutoClose ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : 'bg-[var(--bg-input)] text-[var(--text-main)] border border-[var(--border-color)]'}`}
                  >
                    {adminSettings.isAutoClose ? 'Szerdai zárás: Automata (10:00) ⏰' : 'Szerdai zárás: Kézi vezérlés ⚠️'}
                  </button>
                  
                  {!adminSettings.isAutoClose && (
                    <button 
                      onClick={() => setAdminSettings({...adminSettings, isManualClosed: !adminSettings.isManualClosed})}
                      className={`flex-1 py-3 px-4 rounded-xl font-bold text-white shadow-sm transition-all ${adminSettings.isManualClosed ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}
                    >
                      {adminSettings.isManualClosed ? 'Szerdai állapot: LEZÁRVA 🔒' : 'Szerdai állapot: NYITVA 🔓'}
                    </button>
                  )}
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-2 font-medium">
                  A rendszer kedden mindenképp kinyit. Ha Kézi vezérlésen vagy, szerdán reggel neked kell a zöld "NYITVA" állapotba kattintanod. <br/>
                  <b>Védelem:</b> Ha elfelejted lezárni, a rendszer szerda 12:00-kor automatikusan kikapcsolja a rendelés lehetőségét!
                </p>
              </div>

              {/* 3. KÖZÖS MENTÉS GOMB */}
              <div className="border-t border-[var(--border-color)] pt-6 flex justify-end">
                <button 
                  onClick={handleSaveSettings}
                  className="bg-[var(--action-primary)] hover:bg-[var(--action-hover)] text-white py-4 px-8 rounded-xl font-bold shadow-sm transition-all whitespace-nowrap"
                >
                  💾 Összes beállítás mentése
                </button>
              </div>

            </div>
          </div>

          {/* BAL OSZLOP: Rendelések és Statisztika */}
          <div className="lg:col-span-2 flex flex-col gap-10">
            
            <section>
              <h3 className="text-xl sm:text-2xl font-black mb-8 mt-0 flex items-center justify-center gap-4 uppercase tracking-tight text-[var(--text-main)]">
                📊 Eheti Összesítés
              </h3>
              {adminSummary && (
                <div className="p-6 sm:p-8 rounded-[2rem] border shadow-sm bg-[var(--bg-card)] border-[var(--border-color)]">
                  <ul className="pl-0 m-0 text-base leading-loose list-none">
                    {Object.entries(getDetailedSummary()).map(([sandwichName, data]) => (
                      <li key={sandwichName} className="mb-4 pb-4 border-b last:border-0 last:pb-0 border-[var(--border-color)]">
                        <div className="flex flex-wrap gap-3 justify-between items-center">
                          <span className="text-[var(--text-main)]"><b className="text-lg">{data.total} db</b> - {sandwichName}</span>
                          <button 
                            onClick={() => setExpandedSandwiches(prev => ({ ...prev, [sandwichName]: !prev[sandwichName] }))} 
                            className="bg-[var(--action-primary)] hover:bg-[var(--action-hover)] text-white border-none py-2 px-4 rounded-xl cursor-pointer text-sm font-bold transition-colors shadow-sm"
                          >
                            {expandedSandwiches[sandwichName] ? '🔼 Bezár' : '🔽 Kik rendelték?'}
                          </button>
                        </div>
                        {expandedSandwiches[sandwichName] && (
                          <ul className="pl-5 mt-3 text-sm list-disc text-[var(--text-muted)]">
                            {Object.entries(data.buyers).map(([buyer, qty]) => (
                              <li key={buyer}><b>{buyer}:</b> {qty} db</li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 pt-5 border-t font-black text-xl border-[var(--border-color)] text-[var(--text-main)]">
                    Mindösszesen: <span className="text-[var(--brand-primary)]">{adminSummary.totalQuantity} db</span> | Összérték: <span>{adminSummary.totalPrice} Ft</span>
                  </div>
                </div>
              )}
            </section>

            <section>
              <h3 className="text-xl sm:text-2xl font-black mb-8 mt-0 flex items-center justify-center gap-4 uppercase tracking-tight text-[var(--text-main)]">
                📝 Rendelések
              </h3>
              <div className="flex flex-col gap-6">
                {[...adminOrders]
                  .sort((a, b) => {
                    if (a.isPaid === b.isPaid) return 0; 
                    return a.isPaid ? 1 : -1; 
                  })
                  .map(order => (
                  <div key={order.id} className="p-6 sm:p-8 rounded-[2rem] border shadow-sm flex flex-col sm:flex-row justify-between items-start gap-6 transition-colors bg-[var(--bg-card)] border-[var(--border-color)] text-left w-full">
    
                    <div className="flex-1 w-full">
                      <h3 className="m-0 text-xl font-bold text-[var(--text-main)]">{order.user?.name}</h3>
                      <span className="text-sm font-medium text-[var(--text-muted)]">{new Date(order.createdAt).toLocaleDateString('hu-HU')}</span>
                      <ul className="mt-4 pl-5 mb-0 font-medium text-[var(--text-main)] list-disc">
                        {order.items.map(i => <li key={i.id} className="mb-1">{i.quantity}x {i.sandwich?.name}</li>)}
                      </ul>
                      {order.feedback && (
                        <div className="mt-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded-xl text-sm text-red-600 dark:text-red-400 font-medium">
                          ⚠️ <b>Probléma jelentve:</b> {order.feedback}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-start sm:items-end gap-4 w-full sm:w-auto mt-2 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-0 border-[var(--border-color)]">
                      <div className="text-2xl font-extrabold text-[var(--text-main)] w-full sm:text-right">{order.totalPrice} Ft</div>
                      
                      {/* ÚJ FIGYELMEZTETÉS AZ ADMINNAK */}
                      {!order.isPaid && order.paymentInitiated && (
                        <div className="bg-orange-100 text-orange-700 border border-orange-300 px-3 py-1 rounded-lg text-sm font-bold animate-pulse w-full sm:w-auto text-center">
                          👀 Revoluton fizetve! Ellenőrizd!
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 w-full sm:w-auto mt-2">
                        
                        {/* 1. ESET: Felhasználó jelezte a fizetést (Várja az ellenőrzést) */}
                        {!order.isPaid && order.paymentInitiated ? (
                          <>
                            <button 
                              onClick={async () => {
                                try {
                                  await fetch(`${import.meta.env.VITE_API_URL}/api/admin/orders/${order.id}/pay`, { 
                                    method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ action: 'approve' }) 
                                  });
                                  toast.success("Fizetés jóváhagyva!");
                                  loadAdminData();
                                } catch(e) { toast.error("Hiba a mentésnél!"); }
                              }} 
                              className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-4 rounded-xl text-sm font-bold transition-all shadow-sm flex-1 sm:flex-none"
                            >
                              ✅ Jóváhagyás
                            </button>
                            <button 
                              onClick={async () => {
                                if(!window.confirm("Biztosan elutasítod? A felhasználó értesül róla és újra fizetnie kell.")) return;
                                try {
                                  await fetch(`${import.meta.env.VITE_API_URL}/api/admin/orders/${order.id}/pay`, { 
                                    method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ action: 'reject' }) 
                                  });
                                  toast.error("Fizetés elutasítva!");
                                  loadAdminData();
                                } catch(e) { toast.error("Hiba a mentésnél!"); }
                              }} 
                              className="bg-orange-500 hover:bg-orange-600 text-white py-2 px-4 rounded-xl text-sm font-bold transition-all shadow-sm flex-1 sm:flex-none"
                            >
                              ❌ Elutasítás
                            </button>
                          </>
                        ) : (
                          
                          /* 2. ESET: Normál állapot (Tartozik vagy már Fizetve van) */
                          <button 
                            onClick={async () => {
                              try {
                                await fetch(`${import.meta.env.VITE_API_URL}/api/admin/orders/${order.id}/pay`, { 
                                  method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ action: order.isPaid ? 'revoke' : 'approve' })
                                });
                                toast.success(order.isPaid ? "Fizetés visszavonva!" : "Fizetés jóváhagyva!");
                                loadAdminData();
                              } catch(e) { toast.error("Hiba a mentésnél!"); }
                            }} 
                            className={`flex-1 sm:flex-none text-white py-2 px-4 rounded-xl text-sm font-bold transition-all shadow-sm ${order.isPaid ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600'}`}
                          >
                            {order.isPaid ? '✅ Fizetve' : '⏳ Tartozik'}
                          </button>
                        )}
                        
                        {/* A törlés gomb változatlan marad */}
                        <button 
                          onClick={() => handleAdminDeleteOrder(order.id)} 
                          className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-xl text-sm font-bold transition-colors shadow-sm flex items-center justify-center flex-1 sm:flex-none"
                          title="Rendelés törlése"
                        >
                          Törlés 🗑️
                        </button>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* JOBB OSZLOP: Kínálat */}
          <div className="lg:col-span-1">
            <h3 className="text-xl sm:text-2xl font-black mb-8 mt-0 flex items-center justify-center gap-4 uppercase tracking-tight text-[var(--text-main)]">
              🍔 Kínálat
            </h3>
            <div className="p-6 sm:p-8 rounded-[2rem] border shadow-sm bg-[var(--bg-card)] border-[var(--border-color)]">
              
              <form onSubmit={handleAddSandwich} className="flex flex-col gap-4 mb-8 pb-8 border-b border-[var(--border-color)]">
                <h4 className="m-0 text-lg font-bold text-[var(--text-main)]">Új tétel hozzáadása</h4>
                <input 
                  type="text" placeholder="Szendvics neve" value={newSandwichName} onChange={e => setNewSandwichName(e.target.value)} required 
                  className="p-4 rounded-xl border font-medium focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-shadow bg-[var(--bg-input)] border-[var(--border-color)] text-[var(--text-main)]"
                />
                <input 
                  type="number" placeholder="Ára (Ft)" value={newSandwichPrice} onChange={e => setNewSandwichPrice(e.target.value)} required 
                  className="p-4 rounded-xl border font-medium focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-shadow bg-[var(--bg-input)] border-[var(--border-color)] text-[var(--text-main)]"
                />
                <button type="submit" className="text-white font-bold py-4 px-4 rounded-xl transition-colors shadow-sm bg-[var(--action-primary)] hover:bg-[var(--action-hover)]">
                  + Mentés a kínálatba
                </button>
              </form>

              <h4 className="mb-5 text-lg font-bold text-[var(--text-main)]">Jelenlegi Finomságok</h4>
              <div className="flex flex-col gap-4">
                {sandwiches.map(sw => (
                  <div key={sw.id} className={`p-5 border rounded-2xl transition-all shadow-sm ${sw.isActive ? 'bg-[var(--bg-card)]' : 'bg-[var(--bg-input)]'} border-[var(--border-color)]`}>
                    {editingSandwichId === sw.id ? (
                      <div className="flex flex-col gap-3">
                        <input 
                          type="text" value={editSandwichName} onChange={e => setEditSandwichName(e.target.value)} 
                          className="p-3 rounded-xl border focus:ring-2 focus:ring-[var(--brand-primary)] outline-none bg-[var(--bg-input)] border-[var(--border-color)] text-[var(--text-main)]"
                        />
                        <input 
                          type="number" value={editSandwichPrice} onChange={e => setEditSandwichPrice(e.target.value)} 
                          className="p-3 rounded-xl border focus:ring-2 focus:ring-[var(--brand-primary)] outline-none bg-[var(--bg-input)] border-[var(--border-color)] text-[var(--text-main)]"
                        />
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => handleUpdateSandwich(sw.id)} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-3 px-3 rounded-xl text-sm font-bold transition-colors shadow-sm">Mentés</button>
                          <button onClick={() => setEditingSandwichId(null)} className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 px-3 rounded-xl text-sm font-bold transition-colors shadow-sm">Mégse</button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1 text-[var(--text-main)]">
                            <div className="flex items-center gap-2">
                              <b className="block text-lg">{sw.name}</b>
                              <button 
                                onClick={() => handleToggleActive(sw)}
                                className="text-xl bg-transparent border-none cursor-pointer hover:scale-125 transition-transform p-0 m-0 leading-none grayscale hover:grayscale-0"
                                title={sw.isActive ? "Kattints az inaktiváláshoz" : "Kattints az aktiváláshoz"}
                              >
                                {sw.isActive ? '✅' : '❌'}
                              </button>
                            </div>
                            <span className="font-bold mt-1 block" style={{ color: sw.isActive ? 'var(--brand-primary)' : 'var(--text-muted)' }}>{sw.price} Ft</span>
                          </div>
                        </div>
                        <div className="flex gap-2 w-full mt-2">
                          <button 
                            onClick={() => { setEditingSandwichId(sw.id); setEditSandwichName(sw.name); setEditSandwichPrice(sw.price); setEditSandwichIsActive(sw.isActive); }} 
                            className="flex-1 bg-[var(--action-primary)] hover:bg-[var(--action-hover)] text-white py-2 px-3 rounded-xl text-sm font-bold transition-all shadow-sm"
                          >
                            ✏️ Szerkesztés
                          </button>
                          <button 
                            onClick={() => handleDeleteSandwich(sw.id)}
                            className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-xl text-sm font-bold transition-colors shadow-sm flex items-center justify-center"
                            title="Szendvics törlése"
                          >
                            🗑️ Törlés
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ALSÓ RÉSZ: Felhasználók */}
          <div className="col-span-1 lg:col-span-3 mt-8">
            <h3 className="text-xl sm:text-2xl font-black mb-8 mt-0 flex items-center justify-center gap-4 uppercase tracking-tight text-[var(--text-main)]">
              👥 Regisztrált Felhasználók
            </h3>
            <div className="overflow-x-auto rounded-[2rem] border shadow-sm p-2 sm:p-6 bg-[var(--bg-card)] border-[var(--border-color)]">
              <table className="w-full min-w-[600px] text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-[var(--border-color)] text-[var(--text-muted)]">
                    <th className="p-4 font-bold">Név</th>
                    <th className="p-4 font-bold">E-mail cím</th>
                    <th className="p-4 font-bold">Szerepkör</th>
                    <th className="p-4 font-bold text-right">Műveletek</th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map(u => (
                    <tr className="border-b last:border-0 hover:bg-[var(--bg-input)] transition-colors border-[var(--border-color)]" key={u.id}>
                      <td className="p-4 font-bold text-lg text-[var(--text-main)]">{u.name || '-'}</td>
                      <td className="p-4 font-medium text-[var(--text-muted)]">{u.email}</td>
                      <td className="p-4">
                        <span className={`px-4 py-2 rounded-xl text-xs font-bold ${u.role === 'ADMIN' ? 'bg-[var(--action-primary)] text-white' : 'bg-[var(--bg-input)] text-[var(--text-main)] border border-[var(--border-color)]'}`}>
                          {u.role === 'ADMIN' ? 'Adminisztrátor' : 'Felhasználó'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {user.id !== u.id && u.email?.toLowerCase() !== superAdminEmail && (
                          <button 
                            onClick={() => handleRoleChange(u.id, u.role === 'ADMIN' ? 'USER' : 'ADMIN')} 
                            className={`py-2 px-4 rounded-xl text-sm font-bold text-white transition-all shadow-sm ${u.role === 'ADMIN' ? 'bg-red-500 hover:bg-red-600' : 'bg-[var(--action-primary)] hover:bg-[var(--action-hover)]'}`}
                          >
                            {u.role === 'ADMIN' ? '❌ Jog elvétele' : '👑 Admin jog adása'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;