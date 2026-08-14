'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  AlertCircle,
  Clock,
  Eye,
  Layers,
  Check,
  Cpu,
  Maximize2,
  Copy,
} from 'lucide-react';
import { FloatingToolbar } from '@/components/ui/FloatingToolbar';
import { SplitCompareCanvas } from '@/components/studio/SplitCompareCanvas';
import { DeepZoomLightbox } from '@/components/studio/DeepZoomLightbox';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

const INSPIRATION_PROMPTS = [
  'A minimalist concrete villa surrounded by misty pine trees during twilight.',
  'Commercial product photography of a matte black perfume bottle with gold mist particles.',
  'A futuristic electric supercar speeding on a rain-slicked Tokyo street at night with neon reflections.',
  'Portrait of an astronaut reflecting a glowing nebula inside helmet visor, 8k.',
];

const GENERATION_STEPS = [
  { id: 1, label: 'Understanding prompt intent & style' },
  { id: 2, label: 'Synthesizing high-fidelity pixels' },
  { id: 3, label: 'Refining composition & lighting' },
  { id: 4, label: 'Finalizing high-res artifact' },
];

export function CanvasStudioViewport({
  generation,
  candidates = [],
  onSelectCandidate,
  parentGeneration,
  status,
  statusText,
  elapsedSeconds,
  errorMessage,
  onDownload,
  onRegenerate,
  onDelete,
  onEdit,
  onVariation,
  onAddToProject,
  onSelectPrompt,
  isFavorite = false,
  onToggleFavorite,
  hasLineage = false,
}) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [isCompareActive, setIsCompareActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const toast = useToast();

  const handleCopyPrompt = () => {
    if (generation?.prompt) {
      navigator.clipboard.writeText(generation.prompt);
      setCopied(true);
      toast.success('Prompt copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const hasMultipleCandidates = candidates && candidates.length > 1;

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center min-h-[calc(100vh-14rem)] py-6 px-4 pb-48 relative">
      {/* State 1: IDLE / EMPTY STATE */}
      {status === 'IDLE' && !generation && (
        <div className="w-full max-w-xl text-center flex flex-col items-center justify-center gap-6 py-20 px-6 bg-white/70 border border-black/[0.05] rounded-3xl backdrop-blur-md shadow-card animate-in fade-in duration-300">
          <div className="w-16 h-16 rounded-2xl bg-black text-white flex items-center justify-center shadow-md">
            <Sparkles className="w-7 h-7 fill-white" />
          </div>

          <div className="space-y-1.5 max-w-md">
            <h2 className="text-2xl font-bold tracking-tight text-[#1d1d1f]">
              CanvasAI Studio Canvas
            </h2>
            <p className="text-xs sm:text-sm text-[#6e6e73]">
              Describe your vision in the floating dock below or pick an inspiration prompt.
            </p>
          </div>

          {/* Quick Inspirations */}
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-lg pt-1">
            {INSPIRATION_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => onSelectPrompt && onSelectPrompt(p)}
                className="px-3.5 py-2 text-xs text-[#1d1d1f] bg-white hover:bg-[#f5f5f7] border border-black/[0.06] rounded-2xl shadow-2xs transition-all line-clamp-1 max-w-full text-left cursor-pointer hover:scale-[1.01]"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* State 2: GENERATING STATE */}
      {(status === 'GENERATING' || status === 'QUEUED') && (
        <div className="w-full max-w-md p-8 flex flex-col items-center justify-center text-center gap-6 glass-panel rounded-3xl animate-in fade-in duration-300 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-[#0071e3]/10 flex items-center justify-center text-[#0071e3]">
            <Sparkles
              className="w-7 h-7 animate-spin"
              style={{ animationDuration: '4s' }}
            />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[#1d1d1f]">
              {statusText || 'Synthesizing artwork...'}
            </h3>
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#86868b]">
              <Clock className="w-3.5 h-3.5" />
              <span>Elapsed:</span>
              <span className="font-mono font-medium text-[#1d1d1f]">
                {elapsedSeconds.toFixed(1)}s
              </span>
            </div>
          </div>

          {/* Steps Progress */}
          <div className="w-full space-y-2 text-left pt-2 border-t border-black/[0.04]">
            {GENERATION_STEPS.map((step) => {
              const isCurrent =
                (elapsedSeconds < 2 && step.id === 1) ||
                (elapsedSeconds >= 2 && elapsedSeconds < 15 && step.id === 2) ||
                (elapsedSeconds >= 15 && elapsedSeconds < 35 && step.id === 3) ||
                (elapsedSeconds >= 35 && step.id === 4);
              const isPast =
                (elapsedSeconds >= 2 && step.id === 1) ||
                (elapsedSeconds >= 15 && step.id === 2) ||
                (elapsedSeconds >= 35 && step.id === 3);

              return (
                <div
                  key={step.id}
                  className="flex items-center gap-2.5 text-xs transition-opacity duration-200"
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isPast
                        ? 'bg-emerald-500'
                        : isCurrent
                        ? 'bg-[#0071e3] animate-pulse'
                        : 'bg-black/[0.15]'
                    }`}
                  />
                  <span
                    className={`${
                      isCurrent
                        ? 'font-medium text-[#1d1d1f]'
                        : isPast
                        ? 'text-[#86868b]'
                        : 'text-[#86868b]/60'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* State 3: FAILED ERROR STATE */}
      {status === 'FAILED' && (
        <div className="w-full max-w-md p-8 flex flex-col items-center justify-center text-center gap-4 glass-panel rounded-3xl shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center border border-red-200/60">
            <AlertCircle className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[#1d1d1f]">
              Generation was unable to complete
            </h3>
            <p className="text-xs text-[#6e6e73] leading-relaxed max-w-sm">
              {errorMessage || 'The provider took too long to respond. Please retry.'}
            </p>
          </div>

          <Button
            variant="secondary"
            size="md"
            onClick={onRegenerate}
            className="mt-2"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* State 4: COMPLETED ARTWORK PRESENTATION */}
      {status === 'COMPLETED' && generation?.image_url && (
        <div className="w-full max-w-4xl flex flex-col items-center gap-4 relative animate-in fade-in duration-300">
          {/* Active Prompt Banner + Copy Button */}
          <div className="w-full max-w-2xl px-4 py-2 bg-white/70 backdrop-blur-md rounded-2xl border border-black/[0.04] shadow-2xs flex items-center justify-between gap-3 text-xs">
            <p className="text-[#1d1d1f] font-normal italic line-clamp-2 leading-relaxed">
              &ldquo;{generation.prompt}&rdquo;
            </p>
            <button
              onClick={handleCopyPrompt}
              className="shrink-0 p-1.5 text-[#6e6e73] hover:text-[#1d1d1f] rounded-lg transition-colors"
              title="Copy prompt"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Mode A: Live In-Canvas Before/After Split */}
          {isCompareActive && parentGeneration?.image_url ? (
            <SplitCompareCanvas
              beforeUrl={parentGeneration.image_url}
              afterUrl={generation.image_url}
              beforeLabel={`v${parentGeneration.version || 1}.0`}
              afterLabel={`v${generation.version || 2}.0`}
              onClose={() => setIsCompareActive(false)}
            />
          ) : hasMultipleCandidates ? (
            /* Mode B: Parallel Candidate Matrix */
            <div className="w-full max-w-2xl space-y-3">
              <div className="flex items-center justify-between px-1 text-xs">
                <span className="font-semibold text-[#1d1d1f]">
                  Candidate Variations ({candidates.length})
                </span>
                <span className="text-[#86868b]">Click any candidate to focus</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {candidates.map((cand, idx) => {
                  const isSelected = cand.id === generation.id;
                  return (
                    <div
                      key={cand.id || idx}
                      onClick={() => onSelectCandidate && onSelectCandidate(cand)}
                      className={`relative aspect-square rounded-2xl overflow-hidden bg-white border cursor-pointer transition-all ${
                        isSelected
                          ? 'ring-3 ring-[#0071e3] shadow-lg border-[#0071e3]'
                          : 'border-black/[0.06] hover:border-black/[0.15] shadow-xs'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cand.image_url}
                        alt={`Candidate ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 bg-black/60 backdrop-blur-xs text-white text-[10px] font-semibold rounded-md">
                        #{idx + 1}
                      </span>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-[#0071e3] text-white rounded-full flex items-center justify-center shadow-xs">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Mode C: Large Hero Artwork Canvas with Overlay Badges */
            <div className="relative w-full max-w-2xl rounded-3xl overflow-hidden border border-black/[0.08] bg-white shadow-2xl group/canvas flex items-center justify-center">
              {/* Image View */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={generation.image_url}
                alt={generation.prompt}
                onClick={() => setIsZoomOpen(true)}
                title="Click to deep zoom (100% - 400%)"
                className="max-h-[600px] w-auto max-w-full object-contain select-none cursor-zoom-in group-hover/canvas:scale-[1.006] transition-transform duration-300"
              />

              {/* Top Liquid Badges Overlay */}
              <div className="absolute top-3.5 left-3.5 flex items-center gap-2 pointer-events-none">
                <span className="glass-pill px-2.5 py-1 text-[11px] font-semibold text-[#1d1d1f]">
                  {generation.model.replace('openai/', '').split('/').pop()}
                </span>
                <span className="glass-pill px-2 py-0.5 text-[10px] font-semibold text-[#0071e3]">
                  v{generation.version || 1}.0
                </span>
                <span className="glass-pill px-2 py-0.5 text-[10px] font-medium text-emerald-700 bg-emerald-50/90">
                  AI Score 96%
                </span>
              </div>
            </div>
          )}

          {/* Floating Action Bar */}
          <FloatingToolbar
            onEdit={onEdit}
            onVariation={onVariation}
            onCompare={
              hasLineage && parentGeneration
                ? () => setIsCompareActive(!isCompareActive)
                : undefined
            }
            isCompareActive={isCompareActive}
            onZoom={() => setIsZoomOpen(true)}
            onAddToProject={onAddToProject}
            onDownload={onDownload}
            onRegenerate={onRegenerate}
            onToggleFavorite={onToggleFavorite}
            isFavorite={isFavorite}
            onDelete={onDelete}
            hasLineage={hasLineage && Boolean(parentGeneration)}
            className="relative shadow-xl"
          />
        </div>
      )}

      {/* Deep Zoom Lightbox */}
      <DeepZoomLightbox
        isOpen={isZoomOpen}
        onClose={() => setIsZoomOpen(false)}
        imageUrl={generation?.image_url}
        alt={generation?.prompt}
      />
    </div>
  );
}
