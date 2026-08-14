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
    <div className="bg-white rounded-3xl border border-[#e5e7eb] p-5 space-y-4 shadow-sm select-none flex flex-col justify-between">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0f172a]">Versions</h3>
          <span className="text-[10px] text-[#94a3b8] font-mono">
            {lineage.length > 0 ? `${lineage.length} iterations` : '1 version'}
          </span>
        </div>

        {/* Vertical Timeline of Version Cards */}
        <div className="space-y-2.5 max-h-[500px] overflow-y-auto no-scrollbar">
          {lineage && lineage.length > 0 ? (
            lineage.map((item, idx) => {
              const isSelected = item.id === activeId;
              const isLatest = idx === lineage.length - 1 || idx === 0;
              const label =
                idx === 0
                  ? `v${item.version || 2}.0 (Current)`
                  : idx === 1
                  ? 'v1.0 Original'
                  : `v0.${lineage.length - idx} Refinement`;

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectVersion && onSelectVersion(item)}
                  className={`p-2.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? 'bg-[#eef2ff] border-[#5850ec] shadow-xs'
                      : 'bg-[#f8f9fc] border-[#e5e7eb] hover:border-[#cbd5e1] hover:bg-white'
                  }`}
                >
                  {/* Thumbnail */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image_url}
                    alt={item.prompt}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 border border-black/[0.06]"
                  />

                  {/* Version Info */}
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold ${
                          isSelected ? 'text-[#5850ec]' : 'text-[#0f172a]'
                        }`}
                      >
                        {label}
                      </span>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-[#5850ec] text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </div>

                    <div className="text-[10px] text-[#94a3b8] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{idx === 0 ? '2 minutes ago' : `${(idx + 1) * 5} minutes ago`}</span>
                    </div>

                    <p className="text-[10px] text-[#64748b] truncate">
                      {item.prompt}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-6 bg-[#f8f9fc] rounded-2xl border border-dashed border-[#cbd5e1] text-center space-y-1">
              <Layers className="w-5 h-5 text-[#94a3b8] mx-auto" />
              <p className="text-xs font-medium text-[#0f172a]">Original Version (v1.0)</p>
              <p className="text-[10px] text-[#94a3b8]">Edits and variations will appear here.</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Button */}
      <button
        onClick={onOpenCompare}
        className="w-full py-2.5 px-4 bg-[#f8f9fc] hover:bg-[#eef2ff] hover:text-[#5850ec] border border-[#e5e7eb] rounded-2xl text-xs font-semibold text-[#0f172a] transition-colors text-center cursor-pointer"
      >
        View All Versions
      </button>
    </div>
  );
}
