import React from 'react';

const SandwichSkeleton = () => {
  return (
    <div 
      className="animate-pulse rounded-[2rem] p-6 border shadow-sm flex flex-col gap-5 min-h-[200px]" 
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
    >
      {/* Cím placeholder */}
      <div className="h-7 w-3/4 mx-auto rounded-xl" style={{ background: 'var(--bg-input)' }}></div>
      {/* Ár placeholder */}
      <div className="h-5 w-1/2 mx-auto rounded-xl" style={{ background: 'var(--bg-input)' }}></div>
      {/* Gombok placeholder */}
      <div className="flex gap-4 mt-auto pt-4">
        <div className="h-12 w-20 rounded-2xl" style={{ background: 'var(--bg-input)' }}></div>
        <div className="h-12 flex-1 rounded-2xl" style={{ background: 'var(--bg-input)' }}></div>
      </div>
    </div>
  );
};

export default SandwichSkeleton;