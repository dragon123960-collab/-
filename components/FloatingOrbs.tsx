import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameStage } from '../types';

interface FloatingOrbsProps {
  stage: GameStage;
  onSelect: (value: number) => void;
}

// Internal state for physics to avoid React render cycle overhead
interface OrbPhysicsState {
  id: number;
  x: number; // px
  y: number; // px
  vx: number;
  vy: number;
  size: number;
  hue: number;
}

const FloatingOrbs: React.FC<FloatingOrbsProps> = ({ stage, onSelect }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(0);
  const physicsRef = useRef<OrbPhysicsState[]>([]);
  const dragRef = useRef<{ id: number; startX: number; startY: number; currentX: number; currentY: number; isDragging: boolean } | null>(null);

  // React state for DOM generation and visual feedback
  const [orbs, setOrbs] = useState<number[]>([]); // Just IDs
  const [revealedOrbId, setRevealedOrbId] = useState<number | null>(null);

  // Initialize orbs
  useEffect(() => {
    if (stage !== GameStage.SelectUpper && stage !== GameStage.SelectLower && stage !== GameStage.SelectLine) {
      setOrbs([]);
      physicsRef.current = [];
      return;
    }

    if (!containerRef.current) return;

    const { width, height } = containerRef.current.getBoundingClientRect();
    const count = 12;
    const newOrbs: OrbPhysicsState[] = [];

    for (let i = 0; i < count; i++) {
      newOrbs.push({
        id: i,
        x: Math.random() * (width - 100) + 50,
        y: Math.random() * (height - 100) + 50,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        size: Math.random() * 40 + 60,
        hue: Math.random() * 60 + 240,
      });
    }

    physicsRef.current = newOrbs;
    setOrbs(newOrbs.map(o => o.id));
    setRevealedOrbId(null);
    dragRef.current = null;

    // Start Animation Loop
    startLoop();

    return () => cancelAnimationFrame(requestRef.current);
  }, [stage]);

  const startLoop = () => {
    const loop = () => {
      if (!containerRef.current) return;
      const { width, height } = containerRef.current.getBoundingClientRect();

      physicsRef.current.forEach(orb => {
        // Skip physics update for dragged orb, it follows mouse
        if (dragRef.current && dragRef.current.id === orb.id) {
           return; 
        }

        // Apply Velocity
        orb.x += orb.vx;
        orb.y += orb.vy;

        // "Wander" force (random fluctuation)
        orb.vx += (Math.random() - 0.5) * 0.05;
        orb.vy += (Math.random() - 0.5) * 0.05;

        // Damping (friction)
        orb.vx *= 0.99;
        orb.vy *= 0.99;
        
        // Speed limit
        const maxSpeed = 2;
        const speed = Math.sqrt(orb.vx*orb.vx + orb.vy*orb.vy);
        if (speed > maxSpeed) {
            orb.vx = (orb.vx / speed) * maxSpeed;
            orb.vy = (orb.vy / speed) * maxSpeed;
        }

        // Boundary Bounce
        const padding = orb.size / 2;
        if (orb.x < padding) { orb.x = padding; orb.vx *= -1; }
        if (orb.x > width - padding) { orb.x = width - padding; orb.vx *= -1; }
        if (orb.y < padding) { orb.y = padding; orb.vy *= -1; }
        if (orb.y > height - padding) { orb.y = height - padding; orb.vy *= -1; }
      });

      // Update DOM
      physicsRef.current.forEach(orb => {
        const el = document.getElementById(`orb-${orb.id}`);
        if (el) {
          el.style.transform = `translate(${orb.x - orb.size/2}px, ${orb.y - orb.size/2}px)`;
          // Visual pop when selected
          if (revealedOrbId === orb.id) {
             el.style.transform += ` scale(1.5)`;
             el.style.zIndex = '100';
          } else if (dragRef.current?.id === orb.id) {
             el.style.transform += ` scale(1.1)`;
             el.style.zIndex = '50';
          } else {
             el.style.zIndex = '10';
          }
        }
      });

      requestRef.current = requestAnimationFrame(loop);
    };
    requestRef.current = requestAnimationFrame(loop);
  };

  // Interaction Handlers
  const handlePointerDown = (e: React.PointerEvent, id: number) => {
    if (revealedOrbId !== null) return;
    
    // Capture ID to prevent text selection and allow smooth drag
    (e.target as Element).setPointerCapture(e.pointerId);

    dragRef.current = {
        id,
        startX: e.clientX,
        startY: e.clientY,
        currentX: e.clientX,
        currentY: e.clientY,
        isDragging: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current || !containerRef.current) return;

    const { clientX, clientY } = e;
    const { left, top } = containerRef.current.getBoundingClientRect();
    
    // Update Drag State
    dragRef.current.currentX = clientX;
    dragRef.current.currentY = clientY;
    
    // Check if moved enough to be considered a drag
    const dist = Math.hypot(clientX - dragRef.current.startX, clientY - dragRef.current.startY);
    if (dist > 5) {
        dragRef.current.isDragging = true;
    }

    // Direct Position Update for Physics Object
    const orb = physicsRef.current.find(o => o.id === dragRef.current!.id);
    if (orb) {
        orb.x = clientX - left;
        orb.y = clientY - top;
        // Reset velocity so it doesn't fly off immediately, or maybe give it throw inertia later
        orb.vx = 0;
        orb.vy = 0;
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    
    (e.target as Element).releasePointerCapture(e.pointerId);

    if (!dragRef.current.isDragging && revealedOrbId === null) {
        // It was a click
        handleSelect(dragRef.current.id);
    } else {
        // It was a drag, just release
        // Optional: Add "throw" physics here by calculating delta of last few moves
    }

    dragRef.current = null;
  };

  const handleSelect = (id: number) => {
      setRevealedOrbId(id);
      setTimeout(() => {
          const finalValue = Math.floor(Math.random() * 1000); 
          onSelect(finalValue);
       }, 1500);
  };

  if (stage === GameStage.Intro || stage === GameStage.Result || stage === GameStage.Calculating) {
      return null;
  }

  return (
    <div 
        ref={containerRef} 
        className="absolute inset-0 overflow-hidden z-10 touch-none"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
    >
      {orbs.map((id) => {
        const orbPhys = physicsRef.current.find(o => o.id === id);
        if (!orbPhys) return null;

        const isSelected = revealedOrbId === id;
        const isHidden = revealedOrbId !== null && !isSelected;

        return (
          <div
            id={`orb-${id}`}
            key={id}
            onPointerDown={(e) => handlePointerDown(e, id)}
            className={`
              absolute rounded-full backdrop-blur-md border border-white/20
              flex items-center justify-center cursor-grab active:cursor-grabbing
              transition-opacity duration-700
              ${isSelected ? 'bg-amber-500/40 shadow-[0_0_50px_rgba(245,158,11,0.6)]' : 'hover:bg-white/10'}
              ${isHidden ? 'opacity-0 pointer-events-none' : 'opacity-100'}
            `}
            style={{
              // Position handled by JS loop
              width: `${orbPhys.size}px`,
              height: `${orbPhys.size}px`,
              background: isSelected ? 'rgba(217, 119, 6, 0.4)' : `hsla(${orbPhys.hue}, 70%, 60%, 0.3)`,
              willChange: 'transform',
            }}
          >
            {isSelected ? (
              <span className="text-white font-calligraphy text-3xl font-bold animate-pulse pointer-events-none">
                定
              </span>
            ) : (
                 <div className="w-2 h-2 rounded-full bg-white/40 shadow-[0_0_10px_white] pointer-events-none"></div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default FloatingOrbs;