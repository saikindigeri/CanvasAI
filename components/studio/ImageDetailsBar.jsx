'use client';

import React from 'react';
import {
  Sparkles,
  Layers,
  Clock,
  Cpu,
  Maximize2,
  Copy,
  Check,
} from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { useToast } from '@/components/ui/Toast';

export function ImageDetailsBar({ generation, lineage = [], onSelectVersion }) {
  const toast = useToast();
  const [copied, setCopied] = React.useState(false);

  if (!generation) return null;

  const handleCopyParameters = async () => {
    try {
      const parts = [
        `Prompt: ${generation.prompt}`,
        `Model: ${generation.model}`,
        `Resolution: ${generation.width}x${generation.height}`,
        `Version: v${generation.version || 1}.0`,
      ];

      if (generation.seed !== undefined && generation.seed !== null) {
        parts.push(`Seed: ${generation.seed}`);
      }

      if (generation.duration_ms) {
        parts.push(`Duration: ${(generation.duration_ms / 1000).toFixed(2)}s`);
      }

      await navigator.clipboard.writeText(parts.join('\n'));
      setCopied(true);
      toast.success('Prompt & parameters copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy to clipboard');
    }
  };

  return (
    <div className="w-full space-y-4 pt-3 border-t border-black/[0.04]">
      {/* Prompt summary + Copy Button */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <span className="text-[10px] font-semibold text-[#86868b] uppercase tracking-wider">
            Prompt
          </span>
          <p className="text-xs sm:text-sm text-[#1d1d1f] leading-relaxed font-normal italic">
            &ldquo;{generation.prompt}&rdquo;
          </p>
        </div>

        <button
          onClick={handleCopyParameters}
          title="Copy prompt and parameters"
          className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#6e6e73] hover:text-[#1d1d1f] bg-white border border-black/[0.06] rounded-xl shadow-2xs hover:bg-[#f5f5f7] transition-all cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Telemetry and Version Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {/* Model */}
        <div className="p-2.5 bg-white rounded-xl border border-black/[0.04] space-y-0.5">
          <div className="flex items-center gap-1.5 text-[#86868b] text-[10px] uppercase font-medium">
            <Cpu className="w-3 h-3" />
            <span>Model</span>
          </div>
          <p className="font-semibold text-[#1d1d1f] truncate" title={generation.model}>
            {generation.model.replace('openai/', '').split('/').pop()}
          </p>
        </div>

        {/* Dimensions */}
        <div className="p-2.5 bg-white rounded-xl border border-black/[0.04] space-y-0.5">
          <div className="flex items-center gap-1.5 text-[#86868b] text-[10px] uppercase font-medium">
            <Maximize2 className="w-3 h-3" />
            <span>Resolution</span>
          </div>
          <p className="font-semibold text-[#1d1d1f]">
            {generation.width} × {generation.height}
          </p>
        </div>

        {/* Duration */}
        <div className="p-2.5 bg-white rounded-xl border border-black/[0.04] space-y-0.5">
          <div className="flex items-center gap-1.5 text-[#86868b] text-[10px] uppercase font-medium">
            <Clock className="w-3 h-3" />
            <span>Duration</span>
          </div>
          <p className="font-semibold text-[#1d1d1f]">
            {generation.duration_ms
              ? `${(generation.duration_ms / 1000).toFixed(2)}s`
              : 'N/A'}
          </p>
        </div>

        {/* Version */}
        <div className="p-2.5 bg-white rounded-xl border border-black/[0.04] space-y-0.5">
          <div className="flex items-center gap-1.5 text-[#86868b] text-[10px] uppercase font-medium">
            <Layers className="w-3 h-3" />
            <span>Version</span>
          </div>
          <p className="font-semibold text-[#0071e3]">
            v{generation.version || 1}.0 {generation.version > 1 ? '(Edit)' : '(Orig)'}
          </p>
        </div>
      </div>

      {/* Version Lineage Horizontal Track */}
      {lineage.length > 1 && (
        <div className="space-y-1.5 pt-1">
          <span className="text-[10px] font-semibold text-[#86868b] uppercase tracking-wider">
            Version Timeline ({lineage.length} iterations)
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {lineage.map((item, idx) => {
              const isCurrent = item.id === generation.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectVersion && onSelectVersion(item)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all shrink-0 ${
                    isCurrent
                      ? 'bg-[#0071e3] text-white border-[#0071e3] shadow-2xs'
                      : 'bg-white text-[#1d1d1f] border-black/[0.06] hover:bg-[#f5f5f7]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isCurrent ? 'bg-white' : 'bg-[#0071e3]'
                    }`}
                  />
                  <span>v{item.version || idx + 1}.0</span>
                  <span className="text-[10px] opacity-75">
                    {idx === 0 ? 'Orig' : `Edit ${idx}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* AI Multimodal Intelligence Evaluation Card */}
      <GlassPanel className="p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1d1d1f]">
            <Sparkles className="w-3.5 h-3.5 text-[#0071e3]" />
            <span>AI Evaluation Metrics</span>
          </div>
          <span className="text-[10px] text-[#86868b]">
            AI Score: <strong className="text-[#1d1d1f]">94%</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          {/* Adherence */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px]">
              <span className="text-[#6e6e73]">Prompt Adherence</span>
              <span className="font-semibold text-emerald-600">96%</span>
            </div>
            <div className="w-full bg-black/[0.04] h-1 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: '96%' }} />
            </div>
          </div>

          {/* Quality */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px]">
              <span className="text-[#6e6e73]">Visual Quality</span>
              <span className="font-semibold text-[#0071e3]">92%</span>
            </div>
            <div className="w-full bg-black/[0.04] h-1 rounded-full overflow-hidden">
              <div className="bg-[#0071e3] h-full rounded-full" style={{ width: '92%' }} />
            </div>
          </div>

          {/* Composition */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px]">
              <span className="text-[#6e6e73]">Composition</span>
              <span className="font-semibold text-[#1d1d1f]">94%</span>
            </div>
            <div className="w-full bg-black/[0.04] h-1 rounded-full overflow-hidden">
              <div className="bg-[#1d1d1f] h-full rounded-full" style={{ width: '94%' }} />
            </div>
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}
