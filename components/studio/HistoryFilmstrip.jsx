'use client';

import React from 'react';
import { History, Layers, Plus } from 'lucide-react';

export function HistoryFilmstrip({
  generations = [],
  activeId,
  onSelectGeneration,
  onNewCreation,
}) {
  if (!generations || generations.length === 0) return null;

  return (
    <div className="fixed bottom-36 sm:bottom-32 left-1/2 -translate-x-1/2 w-full max-w-2xl z-30 px-4 pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-2 p-1.5 bg-white/80 backdrop-blur-xl rounded-2xl border border-black/[0.06] shadow-lg overflow-x-auto no-scrollbar">
        {/* New Canvas Button */}
        <button
          onClick={onNewCreation}
          title="New blank canvas"
          className="shrink-0 w-11 h-11 rounded-xl bg-[#f5f5f7] hover:bg-[#ebebef] border border-black/[0.04] flex items-center justify-center text-[#6e6e73] hover:text-[#1d1d1f] transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-black/[0.06] shrink-0" />

        {/* Thumbnail Filmstrip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {generations.slice(0, 15).map((item) => {
            const isSelected = item.id === activeId;
            return (
              <button
                key={item.id}
                onClick={() => onSelectGeneration(item)}
                title={`Prompt: ${item.prompt}`}
                className={`relative shrink-0 w-11 h-11 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                  isSelected
                    ? 'ring-2 ring-[#0071e3] border-[#0071e3] scale-105 shadow-md'
                    : 'border-black/[0.08] hover:border-black/[0.2] opacity-75 hover:opacity-100'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image_url}
                  alt={item.prompt}
                  className="w-full h-full object-cover"
                />
                {item.version > 1 && (
                  <span className="absolute bottom-0 right-0 px-1 bg-[#0071e3] text-white text-[8px] font-bold rounded-tl">
                    v{item.version}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
