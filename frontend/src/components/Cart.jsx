import React from 'react';

function Cart({ cart, setCart, cartTotal, submitOrder, isOrderingOpen, orderMessage, isSubmittingOrder }) {
  return (
    // 🛑 JAVÍTÁS: top-40 (160px), hogy garantáltan kibújjon a fejléc alól!
    <div className="section-kosar sticky top-48 self-start w-full">
      
      {/* Címsor KÍVÜL a dobozon */}
      <h3 className="text-xl sm:text-2xl font-black mb-6 mt-0 flex items-center justify-center gap-3 tracking-tight text-[var(--text-main)]">
        🛒 Kosár tartalma
      </h3>
      
      {/* Fő Kártya (Fehér doboz) - Görgetés itt történik */}
      <div className="p-6 sm:p-8 rounded-[2rem] border shadow-sm transition-colors duration-200 bg-[var(--bg-card)] border-[var(--border-color)] max-h-[calc(100vh-14rem)] overflow-y-auto pr-2">
        
        {cart.length === 0 ? (
          <p className="text-center py-6 font-medium text-[var(--text-muted)] m-0">
            A kosarad még üres. Válassz a kínálatból!
          </p>
        ) : (
          <div>
            <div className="flex flex-col">
              {cart.map(item => (
                <div key={item.sandwichId} className="flex justify-between items-center py-4 border-b border-[var(--border-color)] text-left">
                  <div>
                    <div className="font-bold text-lg text-[var(--text-main)]">
                      {item.quantity}x {item.name}
                    </div>
                    <div className="text-base font-extrabold mt-1 text-[var(--brand-primary)]">
                      {item.price * item.quantity} Ft
                    </div>
                  </div>
                  <button 
                    onClick={() => setCart(cart.filter(i => i.sandwichId !== item.sandwichId))} 
                    className="bg-[var(--bg-input)] border border-[var(--border-color)] text-red-500 w-10 h-10 rounded-xl flex items-center justify-center text-lg cursor-pointer hover:scale-105 transition-transform p-0 shadow-sm"
                    title="Törlés a kosárból"
                  >
                    ❌
                  </button>
                </div>
              ))}
            </div>
            
            <div className="flex justify-between items-center my-6 font-extrabold text-xl text-[var(--text-main)]">
              <span>Fizetendő:</span>
              <span className="text-2xl text-[var(--brand-primary)]">{cartTotal} Ft</span>
            </div>
            
            <button 
              onClick={submitOrder} 
              disabled={!isOrderingOpen || isSubmittingOrder}
              className="w-full text-white p-4 rounded-xl text-lg font-bold flex justify-center items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm bg-[var(--action-primary)] hover:bg-[var(--action-hover)] shrink-0"
            >
              {isSubmittingOrder ? <span className="spinner"></span> : 'Rendelés véglegesítése'}
            </button>
          </div>
        )}
        
        {orderMessage && (
          <div 
            className={`mt-6 p-4 rounded-xl text-center font-bold border text-sm shrink-0 ${
              orderMessage.startsWith('✅') 
                ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800' 
                : 'bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:border-red-800'
            }`}
          >
            {orderMessage}
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;