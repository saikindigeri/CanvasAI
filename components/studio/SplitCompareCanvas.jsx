'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { X, Sliders } from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';

export function SplitCompareCanvas({
  beforeUrl,
  afterUrl,
  beforeLabel = 'Original (v1)',
  afterLabel = 'Edit (v2)',
  onClose,
}) {
  const [sliderPos, setSliderPos] = useState(50); // percentage 0 to 100
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  const handleMove = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  }, []);

  const handleMouseDown = () => setIsDragging(true);
  const handleTouchStart = () => setIsDragging(true);

  useEffect(() => {
    const handleMouseUp = () => setIsDragging(false);
    const handleMouseMove = (e) => {
      if (isDragging) {
        handleMove(e.clientX);
      }
    };
    const handleTouchMove = (e) => {
      if (isDragging && e.touches[0]) {
        handleMove(e.touches[0].clientX);
      }
    };

    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchend', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove);

    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchend', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isDragging, handleMove]);

  return (
    <div className="w-full flex flex-col items-center gap-3 relative animate-in fade-in duration-200">
      {/* Top Split Header Pill */}
      <div className="flex items-center justify-between w-full max-w-2xl px-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-black/[0.06] rounded-full text-xs font-semibold text-[#1d1d1f] shadow-2xs">
          <Sliders className="w-3.5 h-3.5 text-[#0071e3]" />
          <span>Interactive Before/After Split</span>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1 text-[#86868b] hover:text-[#1d1d1f] rounded-lg text-xs flex items-center gap-1 font-medium transition-colors"
          >
            <span>Exit Compare</span>
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Main Split Viewport */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        className="relative w-full max-w-2xl aspect-square max-h-[580px] rounded-2xl overflow-hidden border border-black/[0.08] bg-white shadow-card select-none cursor-ew-resize"
      >
        {/* AFTER Image (Full background) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={afterUrl}
          alt="After edit"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        />

        {/* BEFORE Image (Clipped overlay) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={beforeUrl}
            alt="Before edit"
            className="absolute inset-0 w-full h-full object-contain"
          />
        </div>

        {/* Draggable Divider Line & Knob */}
        <div
          className="absolute top-0 bottom-0 z-10 w-0.5 bg-white shadow-lg pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        >
          {/* Circular Center Handle */}
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 bg-white text-[#1d1d1f] rounded-full shadow-md border border-black/[0.08] flex items-center justify-center text-[10px] font-bold">
            ↔
          </div>
        </div>

        {/* Static Before/After Floating Badges */}
        <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/60 backdrop-blur-xs text-white text-[10px] font-semibold rounded-lg pointer-events-none">
          BEFORE • {beforeLabel}
        </span>
        <span className="absolute bottom-3 right-3 px-2.5 py-1 bg-[#0071e3]/80 backdrop-blur-xs text-white text-[10px] font-semibold rounded-lg pointer-events-none">
          AFTER • {afterLabel}
        </span>
      </div>

      <p className="text-[11px] text-[#86868b] font-medium">
        Drag the center divider horizontally to compare visual changes
      </p>
    </div>
  );
}
