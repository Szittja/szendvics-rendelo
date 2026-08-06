import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

function AdminSettings({ isVacationMode, toggleVacationMode }) {
  const [orderStatusSummary, setOrderStatusSummary] = useState({ totalCount: 0, paidCount: 0, paidOrders: [] });
  const token = localStorage.getItem('sandwichToken');

  const fetchOrderStatus = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/active-orders-status`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrderStatusSummary(data);
      }
    } catch (err) { console.error("Hiba az aktív rendelések lekérésekor:", err); }
  };

  useEffect(() => {
    if (isVacationMode) {
      fetchOrderStatus();
    }
  }, [isVacationMode]);

  const handleDeleteAllOrders = async () => {
    if (orderStatusSummary.paidCount > 0) {
      alert(`Figyelem! ${orderStatusSummary.paidCount} db kifizetett rendelés van a rendszerben. Ezeket először manuálisan kell kezelned!`);
      return;
    }
    if (!window.confirm("Biztosan véglegesen törölni akarod az összes eheti rendelést szabadság miatt? Ez nem vonható vissza!")) return;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/delete-active-orders`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (res.ok) {
        toast.success(data.message);
        fetchOrderStatus(); 
      } else {
        toast.error(data.error || "Hiba történt a törlés során.");
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="p-6 sm:p-8 rounded-[2rem] shadow-sm border mb-8 bg-[var(--bg-card)] border-[var(--border-color)] text-left">              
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

      {isVacationMode && orderStatusSummary.totalCount > 0 && (
        <div className="bg-red-500/15 border border-red-500/40 p-4 rounded-xl mt-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h4 className="font-bold text-red-500 flex items-center gap-2">
              ⚠️ Vészjelzés: Aktív rendelések a rendszerben!
            </h4>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Jelenleg <b>{orderStatusSummary.totalCount} db</b> rendelés lóg a rendszerben. 
              {orderStatusSummary.paidCount > 0 ? (
                <span className="text-red-400 font-bold block mt-1">
                  🚨 Ebből {orderStatusSummary.paidCount} db már KIFIZETETT státuszú! A rendszer zárolta a törlést!
                </span>
              ) : (
                <span className="text-emerald-400 block mt-1 font-bold">
                  ✅ Egyik sincs kifizetve, biztonságosan törölhetők.
                </span>
              )}
            </p>
          </div>
          
          <button
            onClick={handleDeleteAllOrders}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-colors shadow-sm text-white ${
              orderStatusSummary.paidCount > 0 
                ? 'bg-gray-500 cursor-not-allowed opacity-50' 
                : 'bg-red-500 hover:bg-red-600 cursor-pointer'
            }`}
          >
            Összes eheti rendelés végleges törlése
          </button>
        </div>
      )}
    </div>
  );
}

export default AdminSettings;