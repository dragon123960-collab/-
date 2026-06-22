import React from 'react';
import { HexagramData } from '../types';

interface HexagramDisplayProps {
  hexagram: HexagramData;
  label: string;
  highlightIndex?: number; // 1-based index to highlight (for moving line)
}

const HexagramDisplay: React.FC<HexagramDisplayProps> = ({ hexagram, label, highlightIndex }) => {
  // Lines are stored bottom-to-top (index 0 is bottom)
  // We need to render Top-to-Bottom visually.
  // So we reverse the array for mapping.
  const linesReversed = [...hexagram.lines].reverse(); 

  return (
    <div className="flex flex-col items-center bg-[#fdfbf7] px-5 pb-5 pt-4 rounded-xl border border-stone-300 shadow-md min-w-[190px] transition-transform hover:scale-103 duration-300">
      {label ? (
        <h3 className="text-red-850 font-serif font-bold text-xs mb-3 tracking-widest border-b border-stone-200 pb-2 w-full text-center">
          {label}
        </h3>
      ) : (
        <div className="h-4 w-full"></div> /* Ensures comfortable spacing at the top when label is omitted to prevent overlapping */
      )}
      
      <div className="flex flex-col gap-2 mb-3.5 w-full px-3">
        {linesReversed.map((val, idx) => {
          // Calculate original index (since we reversed)
          // reversed index 0 = original index 5 (top)
          // reversed index 5 = original index 0 (bottom)
          const originalIndex = 5 - idx;
          const isMoving = highlightIndex === (originalIndex + 1);

          return (
            <div 
              key={idx} 
              className={`h-3 w-28 flex justify-between relative transition-all duration-300 ${isMoving ? 'animate-pulse' : ''}`}
            >
              {isMoving && (
                <span className="absolute -left-6 top-1/2 -translate-y-1/2 text-red-700 text-xs font-bold animate-bounce">
                  ➔
                </span>
              )}
              
              {val === 1 ? (
                // Yang Line (Solid)
                <div className={`w-full h-full rounded ${isMoving ? 'bg-red-800 shadow-[0_0_8px_rgba(168,32,26,0.6)]' : 'bg-stone-800'}`}></div>
              ) : (
                // Yin Line (Broken)
                <>
                  <div className={`w-[44%] h-full rounded ${isMoving ? 'bg-red-800 shadow-[0_0_8px_rgba(168,32,26,0.6)]' : 'bg-stone-800'}`}></div>
                  <div className={`w-[44%] h-full rounded ${isMoving ? 'bg-red-800 shadow-[0_0_8px_rgba(168,32,26,0.6)]' : 'bg-stone-800'}`}></div>
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-center w-full">
        <p className="text-3xl font-calligraphy text-stone-900 mb-1 font-bold tracking-widest">{hexagram.chineseName}</p>
        <div className="flex items-center justify-center gap-1 text-[10px] text-stone-500 uppercase tracking-wider font-serif border-t border-stone-200 pt-2 w-full">
          <span>{hexagram.upper.nature}</span>
          <span className="text-[8px] text-stone-400 bg-stone-100 border px-1 rounded-sm">上</span>
          <span className="text-stone-300">/</span>
          <span className="text-[8px] text-stone-400 bg-stone-100 border px-1 rounded-sm">下</span>
          <span>{hexagram.lower.nature}</span>
        </div>
      </div>
    </div>
  );
};

export default HexagramDisplay;