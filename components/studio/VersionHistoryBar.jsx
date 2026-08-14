'use client';

import React, { useState } from 'react';
import { Layers, X, ArrowRight } from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';

export function VersionHistoryBar({
  isOpen,
  onClose,
  lineage = [],
  activeId,
  onSelectVersion,
}) {
  const [beforeIdx, setBeforeIdx] = useState(0);
  const [afterIdx, setAfterIdx] = useState(
    lineage.length > 1 ? lineage.length - 1 : 0
  );

  if (!isOpen || lineage.length === 0) return null;

  const beforeItem = lineage[beforeIdx] || lineage[0];
  const afterItem = lineage[afterIdx] || lineage[lineage.length - 1];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <GlassPanel className="max-w-4xl w-full p-6 space-y-5 rounded-3xl shadow-2xl border-black/[0.08] max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.04]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#1d1d1f]">
                Version Evolution & Comparison
              </h3>
              <p className="text-xs text-[#6e6e73]">
                {lineage.length} {lineage.length === 1 ? 'version' : 'versions'} in this lineage tree
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#86868b] hover:text-[#1d1d1f] rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Horizontal Lineage Thumbnails */}
        <div className="flex items-center gap-2 overflow-x-auto p-2 bg-[#f5f5f7] rounded-2xl border border-black/[0.04]">
          {lineage.map((item, idx) => {
            const isCurrent = item.id === activeId;
            return (
              <React.Fragment key={item.id}>
                {idx > 0 && (
                  <ArrowRight className="w-3.5 h-3.5 text-[#86868b] shrink-0" />
                )}
                <button
                  onClick={() => onSelectVersion(item)}
                  className={`flex items-center gap-2.5 p-2 rounded-xl text-xs font-medium transition-all shrink-0 ${
                    isCurrent
                      ? 'bg-white text-[#0071e3] shadow-xs border border-[#0071e3]/40'
                      : 'bg-white/80 text-[#1d1d1f] border border-black/[0.04] hover:bg-white'
                  }`}
                >
                  {item.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image_url}
                      alt={item.prompt}
                      className="w-7 h-7 rounded-lg object-cover"
                    />
                  )}
                  <span>v{item.version || idx + 1}.0</span>
                  <span className="text-[10px] text-[#86868b]">
                    {idx === 0 ? '(Original)' : `(Edit ${idx})`}
                  </span>
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Side-by-Side Comparison Container */}
        <div className="flex-1 overflow-y-auto space-y-4">
          {lineage.length > 1 ? (
            <div className="space-y-4">
              {/* Selectors */}
              <div className="flex items-center justify-center gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#6e6e73]">Before:</span>
                  <select
                    value={beforeIdx}
                    onChange={(e) => setBeforeIdx(Number(e.target.value))}
                    className="px-2.5 py-1 bg-white border border-black/[0.08] rounded-lg text-xs font-medium text-[#1d1d1f]"
                  >
                    {lineage.map((v, i) => (
                      <option key={v.id} value={i}>
                        v{v.version || i + 1}.0 {i === 0 ? '(Original)' : `(Edit ${i})`}
                      </option>
                    ))}
                  </select>
                </div>

                <span className="text-[#86868b]">vs</span>

                <div className="flex items-center gap-1.5">
                  <span className="text-[#6e6e73]">After:</span>
                  <select
                    value={afterIdx}
                    onChange={(e) => setAfterIdx(Number(e.target.value))}
                    className="px-2.5 py-1 bg-white border border-black/[0.08] rounded-lg text-xs font-medium text-[#1d1d1f]"
                  >
                    {lineage.map((v, i) => (
                      <option key={v.id} value={i}>
                        v{v.version || i + 1}.0 {i === 0 ? '(Original)' : `(Edit ${i})`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Split Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Before */}
                <div className="p-3 bg-[#f5f5f7] rounded-2xl border border-black/[0.04] space-y-2">
                  <div className="aspect-square relative rounded-xl overflow-hidden bg-white border border-black/[0.04]">
                    {beforeItem.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={beforeItem.image_url}
                        alt="Before comparison"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 bg-black/60 backdrop-blur-xs text-white text-[10px] font-medium rounded-md">
                      v{beforeItem.version || 1}.0 (Before)
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6e6e73] line-clamp-2 italic">
                    &ldquo;{beforeItem.prompt}&rdquo;
                  </p>
                </div>

                {/* After */}
                <div className="p-3 bg-[#f5f5f7] rounded-2xl border border-black/[0.04] space-y-2">
                  <div className="aspect-square relative rounded-xl overflow-hidden bg-white border border-black/[0.04]">
                    {afterItem.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={afterItem.image_url}
                        alt="After comparison"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 bg-[#0071e3]/80 backdrop-blur-xs text-white text-[10px] font-medium rounded-md">
                      v{afterItem.version || 2}.0 (After)
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6e6e73] line-clamp-2 italic">
                    &ldquo;{afterItem.prompt}&rdquo;
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-xs text-[#86868b]">
              This is the original version (v1.0). Click &ldquo;Edit&rdquo; on the image toolbar to generate an edited evolution.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-3 border-t border-black/[0.04]">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </GlassPanel>
    </div>
  );
}
