import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

function OrderHistory({ 
  myOrders, 
  getThisMonday, 
  updateOrderItem, 
  cancelOrder, 
  submitFeedback, 
  isOrderingOpen, 
  isFeedbackOpen,
  refreshData
}) {
  const [revolutLink, setRevolutLink] = useState(null);
  
  // ÚJ ÁLLAPOT: A felugró QR kód ablak adatai
  const [qrData, setQrData] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem('sandwichToken');
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/settings`, {
           headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data && data.revolutLink) {
          setRevolutLink(data.revolutLink);
        }
      } catch (e) { console.error("Hiba a beállítások betöltésekor", e); }
    };
    fetchSettings();
  }, []);

 const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  const handleFreezeOrder = (orderId) => {
    const token = localStorage.getItem('sandwichToken');
    fetch(`${import.meta.env.VITE_API_URL}/api/orders/${orderId}/payment-status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ paymentInitiated: true })
    })
    .then(async (res) => {
      if (res.ok) {
        toast.success("Fizetés jelezve! A rendelésed befagyott.");
        if (refreshData) refreshData();
      } else {
        const data = await res.json();
        toast.error(data.error || "Hiba a státusz mentésekor!");
      }
    })
    .catch(err => console.error("Fizetés rögzítési hiba:", err));
  };

  const revokePayment = async (orderId) => {
    if (!window.confirm("Biztosan visszavonod a fizetési jelzést? A rendelésed így újra szerkeszthető lesz.")) return;
    try {
      const token = localStorage.getItem('sandwichToken');
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/orders/${orderId}/payment-status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ paymentInitiated: false })
      });
      if (res.ok) {
        toast.success("Fizetési szándék visszavonva!");
        if (refreshData) refreshData();
      } else {
        const data = await res.json();
        toast.error(data.error || "Hiba történt!");
      }
    } catch (err) { toast.error("Szerverhiba!"); }
  };

  return (
    <>
      <div className="section-rendelesek text-center">
        <h3 className="text-1xl sm:text-2xl font-black mb-12 mt-0 uppercase tracking-tighter leading-none" style={{ color: 'var(--text-main)' }}>
          Eddigi rendeléseim
        </h3>
        
        {myOrders.length === 0 ? (
          <p className="font-medium rounded-[2rem] p-8 text-center shadow-sm border bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-muted)] m-0">
            Még nem adtál le rendelést ebben a rendszerben.
          </p>
        ) : (
          <div className="flex flex-col gap-6">
            {myOrders.map(order => {
              const orderDate = new Date(order.createdAt);
              const isThisWeek = orderDate >= getThisMonday();
              const isFrozen = order.isPaid || order.paymentInitiated;
            
              return (
                <div 
                  key={order.id} 
                  className={`p-6 sm:p-8 rounded-[2rem] border shadow-sm transition-all duration-200 border-l-[6px] bg-[var(--bg-card)] border-t-[var(--border-color)] border-r-[var(--border-color)] border-b-[var(--border-color)] ${order.isPaid ? 'border-l-[#10b981]' : order.paymentInitiated ? 'border-l-orange-400' : 'border-l-[var(--brand-primary)]'}`} 
                >
                  
                  <div className="flex justify-between items-start border-b pb-4 mb-5 border-[var(--border-color)]">
                    <div className="text-left">
                      <span className="text-xs sm:text-sm font-medium text-[var(--text-muted)]">
                        Leadási idő: {orderDate.toLocaleString('hu-HU')}
                      </span> <br/>
                      <span className={`font-extrabold text-sm sm:text-base ${order.isPaid ? 'text-emerald-500' : order.paymentInitiated ? 'text-orange-500' : 'text-[var(--brand-primary)]'}`}>
                        {order.isPaid ? '✅ Fizetve' : order.paymentInitiated ? '👀 Fizetés ellenőrzés alatt' : '⏳ Tartozás'}
                      </span>
                    </div>
                    <span className="text-2xl font-extrabold text-[var(--text-main)]">{order.totalPrice} Ft</span>
                  </div>
            
                  {isThisWeek ? (
                    <>
                      <div className="flex flex-col gap-3 mb-5">
                        {order.items.map(item => (
                          <div key={item.id} className="flex justify-between items-center px-5 py-3 rounded-xl border bg-[var(--bg-input)] border-[var(--border-color)]">
                            <span className="font-bold text-[var(--text-main)] text-lg">{item.sandwich?.name}</span>
                            <div className="flex items-center gap-3">
                              <button 
                                onClick={() => updateOrderItem(item.id, item.quantity - 1)} 
                                disabled={!isOrderingOpen || isFrozen} 
                                className="bg-red-500 hover:bg-red-600 text-white border-none w-8 h-8 rounded-lg flex items-center justify-center font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              >-</button>
                              <span className="font-extrabold w-6 text-center text-[var(--text-main)] text-lg">{item.quantity}</span>
                              <button 
                                onClick={() => updateOrderItem(item.id, item.quantity + 1)} 
                                disabled={!isOrderingOpen || isFrozen} 
                                className="bg-[var(--action-primary)] hover:bg-[var(--action-hover)] text-white border-none w-8 h-8 rounded-lg flex items-center justify-center font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              >+</button>
                            </div>
                          </div>
                        ))}
                      </div>
            
                      <div className="flex flex-col items-end gap-3 mt-4 w-full">
                        {!isFrozen && (
                          <div className="flex flex-col sm:flex-row gap-3 w-full justify-end">
                            <button 
                              onClick={() => cancelOrder(order.id)} 
                              disabled={!isOrderingOpen} 
                              className="bg-red-500 hover:bg-red-600 text-white px-5 py-3 rounded-xl text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex-1 sm:flex-none"
                            >
                              🗑️ Teljes rendelés visszavonása
                            </button>

                            {revolutLink && (
                              isMobile ? (
                                // 📱 MOBILON: Az új lap kikényszerítése (target="_blank") aktiválja a telefon app-nyitó funkcióját!
                                <a 
                                  href={revolutLink.trim().replace(/\/$/, '')}
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  onClick={() => handleFreezeOrder(order.id)}
                                  className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-3 rounded-xl text-sm font-bold transition-colors shadow-sm flex-1 sm:flex-none flex items-center justify-center gap-2 no-underline"
                                >
                                  💳 Fizetés Revoluttal
                                </a>
                              ) : (
                                // 💻 PC-N: Marad a QR kódos gomb
                                <button 
                                  onClick={() => {
                                    const cleanLink = revolutLink.trim().replace(/\/$/, '');
                                    setQrData({ url: cleanLink, price: order.totalPrice });
                                    handleFreezeOrder(order.id);
                                  }}
                                  className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-3 rounded-xl text-sm font-bold transition-colors shadow-sm flex-1 sm:flex-none flex items-center justify-center gap-2"
                                >
                                  💳 Fizetés Revoluttal
                                </button>
                              )
                            )}
                          </div>
                        )}

                        {!order.isPaid && order.paymentInitiated && (
                          <div className="flex flex-col items-end gap-2 w-full mt-2 p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl">
                            <span className="text-sm font-bold text-orange-700 dark:text-orange-400">
                              🔒 Rendelésed befagyasztva. (Fizetés ellenőrzés alatt)
                            </span>
                            <button 
                              onClick={() => revokePayment(order.id)}
                              className="bg-white dark:bg-[var(--bg-input)] border border-orange-300 dark:border-orange-700 hover:bg-orange-100 dark:hover:bg-orange-900/40 text-orange-700 dark:text-orange-400 px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow-sm"
                            >
                              ❌ Mégsem fizettem (Újra kinyitom)
                            </button>
                          </div>
                        )}

                        {isFeedbackOpen && !order.feedback && (
                          <button 
                            onClick={() => submitFeedback(order.id)} 
                            className="bg-[var(--action-primary)] hover:bg-[var(--action-hover)] text-white px-5 py-3 rounded-xl text-sm font-bold transition-colors shadow-sm mt-1"
                          >
                            💬 Probléma bejelentése
                          </button>
                        )}
                        {order.feedback && (
                          <div className="px-5 py-4 rounded-xl text-sm text-left w-full mt-2 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400">
                            <b className="block mb-1">Visszajelzésed:</b> {order.feedback}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-col gap-2 mb-3">
                        {order.items.map(item => (
                          <div key={item.id} className="flex justify-between items-center px-5 py-3 rounded-xl border opacity-75 bg-[var(--bg-input)] border-[var(--border-color)]">
                            <span className="font-bold text-[var(--text-muted)] text-lg">{item.sandwich?.name}</span>
                            <span className="font-extrabold text-[var(--text-muted)] text-lg">{item.quantity} db</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 p-4 rounded-xl text-sm font-bold text-center border bg-[var(--bg-input)] border-[var(--border-color)] text-[var(--text-muted)]">
                        🔒 Ez a rendelés egy korábbi héthez tartozik, így már lezárult.
                      </div>
                      {order.feedback && (
                        <div className="px-5 py-4 rounded-xl text-sm text-left w-full mt-3 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400">
                          <b className="block mb-1">Visszajelzésed:</b> {order.feedback}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 📱 ÚJ: QR KÓD MODAL (Felugró ablak PC-re) */}
      {qrData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] p-8 rounded-[2rem] shadow-2xl max-w-sm w-full text-center flex flex-col items-center transform transition-all scale-100 opacity-100">
            <h3 className="text-2xl font-black mb-2 text-[var(--text-main)]">Gyors fizetés</h3>
            <p className="text-[var(--text-muted)] font-medium mb-6 text-sm">
              Olvasd be a QR kódot a telefonod kamerájával! <br/><br/>
              <b>⚠️ FONTOS:</b> A pontos összeget (<b><span className="text-[var(--text-main)] text-lg">{qrData.price} Ft</span></b>) neked kell beírnod a Revolut appban, miután megnyílt!
            </p>
            
            <div className="bg-white p-4 rounded-3xl shadow-sm mb-6 border border-gray-100">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData.url)}&color=000000&bgcolor=FFFFFF`} 
                alt="Revolut QR Kód" 
                className="w-[200px] h-[200px]"
              />
            </div>

            <div className="flex flex-col gap-3 w-full">
              <button 
                onClick={() => window.open(qrData.url, '_blank')}
                className="w-full bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 py-3 rounded-xl font-bold transition-colors text-sm"
              >
                🔗 Inkább böngészőben nyitom meg
              </button>
              <button 
                onClick={() => setQrData(null)}
                className="w-full bg-[var(--action-primary)] hover:bg-[var(--action-hover)] text-white py-3 rounded-xl font-bold transition-colors shadow-sm"
              >
                Bezárás
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default OrderHistory;