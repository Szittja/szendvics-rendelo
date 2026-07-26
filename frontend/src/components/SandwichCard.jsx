import React from 'react';

function SandwichCard({ sw, quantities, setQuantities, isOrderingOpen, addToCart }) {
  const quantity = quantities[sw.id] || 1;

  const handleQtyChange = (e) => {
    const val = parseInt(e.target.value);
    setQuantities(prev => ({ ...prev, [sw.id]: val || 1 }));
  };

  return (
    <div className="rounded-[2rem] border shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col h-full overflow-hidden bg-[var(--bg-card)] border-[var(--border-color)]">
      
      <div className="p-5 sm:p-6 flex flex-col flex-grow">
        <h3 className="text-lg sm:text-xl font-bold leading-tight m-0 text-[var(--text-main)]">
          {sw.name}
        </h3>
        {sw.description && (
          <p className="text-xs sm:text-sm mt-2 mb-0 flex-grow text-[var(--text-muted)]">
            {sw.description}
          </p>
        )}
        
        <div className="mt-5 border-t pt-5 flex flex-col gap-4 border-[var(--border-color)]">
          
          {/* Flex-wrap biztosítja, hogy ha nagyon muszáj, a számláló menjen új sorba, de az ár NE törjön el */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            
            {/* whitespace-nowrap védi meg a "1400 Ft"-ot a kettétöréstől */}
            <span className="text-xl sm:text-2xl font-extrabold text-[var(--brand-primary)] whitespace-nowrap">
              {sw.price} Ft
            </span>
            
            <div className="flex items-center border rounded-xl overflow-hidden h-10 border-[var(--border-color)] bg-[var(--bg-input)]">
              <button 
                onClick={() => setQuantities(prev => ({ ...prev, [sw.id]: Math.max(1, quantity - 1) }))}
                disabled={!isOrderingOpen}
                className="w-10 hover:opacity-80 font-bold disabled:opacity-50 transition-colors h-full text-[var(--text-main)] flex items-center justify-center"
              >
                -
              </button>
              <input 
                type="number" 
                min="1" 
                value={quantity} 
                onChange={handleQtyChange}
                disabled={!isOrderingOpen}
                className="w-10 text-center text-sm font-semibold focus:outline-none h-full border-x border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)]"
              />
              <button 
                onClick={() => setQuantities(prev => ({ ...prev, [sw.id]: quantity + 1 }))}
                disabled={!isOrderingOpen}
                className="w-10 hover:opacity-80 font-bold disabled:opacity-50 transition-colors h-full text-[var(--text-main)] flex items-center justify-center"
              >
                +
              </button>
            </div>
          </div>

          <button 
            onClick={() => addToCart(sw)} 
            disabled={!isOrderingOpen}
            className="w-full text-white text-sm sm:text-base font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm bg-[var(--action-primary)] hover:bg-[var(--action-hover)]"
          >
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
            Kosárba
          </button>
        </div>
      </div>
    </div>
  );
}

export default SandwichCard;