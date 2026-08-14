'use client';

import React from 'react';
import { Layers, Clock, Check } from 'lucide-react';

export function StudioVersionsRight({
  lineage = [],
  activeId,
  onSelectVersion,
  onOpenCompare,
}) {
  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-black/[0.06] p-4 sm:p-5 space-y-4 shadow-sm select-none flex flex-col justify-between h-full transition-all">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-tight text-[#0f172a]">
            Version Lineage
          </span>
          <span className="text-[10px] text-[#94a3b8] font-mono px-1.5 py-0.5 bg-[#f8f9fc] rounded-md border border-black/[0.04]">
            {lineage.length > 0 ? `${lineage.length} iterations` : '1 version'}
          </span>
        </div>

        {/* Vertical Timeline of Version Cards */}
        <div className="space-y-2 max-h-[380px] overflow-y-auto no-scrollbar">
          {lineage && lineage.length > 0 ? (
            lineage.map((item, idx) => {
              const isSelected = item.id === activeId;
              const label =
                idx === 0
                  ? `v${item.version || 1}.0 (Current)`
                  : idx === 1
                  ? 'v1.0 Original'
                  : `v0.${lineage.length - idx} Refinement`;

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectVersion && onSelectVersion(item)}
                  className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-[#eef2ff] border-[#5850ec]/40 shadow-xs'
                      : 'bg-[#f8f9fc] border-black/[0.04] hover:border-black/[0.1] hover:bg-white'
                  }`}
                >
                  {/* Thumbnail */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image_url}
                    alt={item.prompt}
                    className="w-10 h-10 rounded-lg object-cover shrink-0 border border-black/[0.06]"
                  />

                  {/* Version Info */}
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-medium ${
                          isSelected ? 'text-[#5850ec] font-semibold' : 'text-[#0f172a]'
                        }`}
                      >
                        {label}
                      </span>
                      {isSelected && (
                        <div className="w-3.5 h-3.5 rounded-full bg-[#5850ec] text-white flex items-center justify-center shadow-xs">
                          <Check className="w-2 h-2" />
                        </div>
                      )}
                    </div>

                    <p className="text-[10px] text-[#64748b] truncate">
                      {item.prompt}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-5 bg-[#f8f9fc] rounded-xl border border-dashed border-[#cbd5e1] text-center space-y-1">
              <Layers className="w-4 h-4 text-[#94a3b8] mx-auto" />
              <p className="text-xs font-medium text-[#0f172a]">Original (v1.0)</p>
              <p className="text-[10px] text-[#94a3b8]">Edits and variations will appear here.</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Compare Button */}
      {lineage.length > 1 && (
        <button
          onClick={onOpenCompare}
          className="w-full py-2 px-3 bg-[#f8f9fc] hover:bg-[#eef2ff] hover:text-[#5850ec] border border-black/[0.06] rounded-xl text-xs font-medium text-[#0f172a] transition-colors text-center cursor-pointer"
        >
          Compare All Versions
        </button>
      )}
    </div>
  );
}
