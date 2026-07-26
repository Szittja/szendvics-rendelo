import React from 'react';

function OrderHistory({ 
  myOrders, 
  getThisMonday, 
  updateOrderItem, 
  cancelOrder, 
  submitFeedback, 
  isOrderingOpen, 
  isFeedbackOpen 
}) {
  return (
    <div className="section-rendelesek text-center">
      {/* 🛑 A "vastag" és "középre zárt" címsor sablon */}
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
          
            return (
              <div 
                key={order.id} 
                className={`p-6 sm:p-8 rounded-[2rem] border shadow-sm transition-all duration-200 border-l-[6px] bg-[var(--bg-card)] border-t-[var(--border-color)] border-r-[var(--border-color)] border-b-[var(--border-color)] ${order.isPaid ? 'border-l-[#10b981]' : 'border-l-[var(--brand-primary)]'}`} 
              >
                
                {/* Fejléc: Dátum, Státusz és Ár */}
                <div className="flex justify-between items-start border-b pb-4 mb-5 border-[var(--border-color)]">
                  <div className="text-left">
                    <span className="text-xs sm:text-sm font-medium text-[var(--text-muted)]">
                      Leadási idő: {orderDate.toLocaleString('hu-HU')}
                    </span> <br/>
                    <span className={`font-extrabold text-sm sm:text-base ${order.isPaid ? 'text-emerald-500' : 'text-[var(--brand-primary)]'}`}>
                      {order.isPaid ? '✅ Fizetve' : '⏳ Tartozás'}
                    </span>
                  </div>
                  <span className="text-2xl font-extrabold text-[var(--text-main)]">{order.totalPrice} Ft</span>
                </div>
          
                {isThisWeek ? (
                  <>
                    {/* Eheti rendelés tételei */}
                    <div className="flex flex-col gap-3 mb-5">
                      {order.items.map(item => (
                        <div key={item.id} className="flex justify-between items-center px-5 py-3 rounded-xl border bg-[var(--bg-input)] border-[var(--border-color)]">
                          <span className="font-bold text-[var(--text-main)] text-lg">{item.sandwich?.name}</span>
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => updateOrderItem(item.id, item.quantity - 1)} 
                              disabled={!isOrderingOpen} 
                              className="bg-red-500 hover:bg-red-600 text-white border-none w-8 h-8 rounded-lg flex items-center justify-center font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >-</button>
                            <span className="font-extrabold w-6 text-center text-[var(--text-main)] text-lg">{item.quantity}</span>
                            <button 
                              onClick={() => updateOrderItem(item.id, item.quantity + 1)} 
                              disabled={!isOrderingOpen} 
                              className="bg-[var(--action-primary)] hover:bg-[var(--action-hover)] text-white border-none w-8 h-8 rounded-lg flex items-center justify-center font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >+</button>
                          </div>
                        </div>
                      ))}
                    </div>
          
                    {/* Gombok */}
                    <div className="flex flex-col items-end gap-3 mt-4">
                      <button 
                        onClick={() => cancelOrder(order.id)} 
                        disabled={!isOrderingOpen} 
                        className="bg-red-500 hover:bg-red-600 text-white px-5 py-3 rounded-xl text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                      >
                        🗑️ Teljes rendelés visszavonása
                      </button>
          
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
                    {/* Régi, lezárt rendelés tételei */}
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
  );
}

export default OrderHistory;