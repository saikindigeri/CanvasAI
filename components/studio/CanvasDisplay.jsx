'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  AlertCircle,
  Clock,
  Image as ImageIcon,
  Layers,
  Check,
} from 'lucide-react';
import { FloatingToolbar } from '@/components/ui/FloatingToolbar';
import { SplitCompareCanvas } from '@/components/studio/SplitCompareCanvas';
import { DeepZoomLightbox } from '@/components/studio/DeepZoomLightbox';
import { Button } from '@/components/ui/Button';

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

export function CanvasDisplay({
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

  // If there are multiple candidates and generation is completed
  const hasMultipleCandidates = candidates && candidates.length > 1;

  return (
    <div className="w-full flex flex-col items-center justify-center min-h-[440px] relative">
      {/* State 1: IDLE / EMPTY STATE */}
      {status === 'IDLE' && !generation && (
        <div className="w-full text-center flex flex-col items-center justify-center gap-5 py-16 px-4 bg-white/60 border border-black/[0.04] rounded-3xl backdrop-blur-xs">
          <div className="w-14 h-14 rounded-2xl bg-[#f5f5f7] border border-black/[0.06] flex items-center justify-center text-[#0071e3] shadow-2xs">
            <Sparkles className="w-6 h-6" />
          </div>

          <div className="space-y-1 max-w-md">
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[#1d1d1f]">
              Your creative canvas is ready
            </h2>
            <p className="text-xs text-[#6e6e73]">
              Enter a description in the creation panel on the left to start synthesizing.
            </p>
          </div>

          {/* Quick Inspirations */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-lg pt-2">
            {INSPIRATION_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => onSelectPrompt && onSelectPrompt(p)}
                className="px-3 py-1.5 text-xs text-[#1d1d1f] bg-white hover:bg-[#f5f5f7] border border-black/[0.06] rounded-xl shadow-2xs transition-colors line-clamp-1 max-w-full text-left cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* State 2: GENERATING (Quiet Honest Step Transitions) */}
      {(status === 'GENERATING' || status === 'QUEUED') && (
        <div className="w-full max-w-md p-8 flex flex-col items-center justify-center text-center gap-6 glass-panel rounded-3xl animate-in fade-in duration-300">
          <div className="w-16 h-16 rounded-2xl bg-[#0071e3]/10 flex items-center justify-center text-[#0071e3]">
            <Sparkles
              className="w-7 h-7 animate-spin"
              style={{ animationDuration: '4s' }}
            />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[#1d1d1f]">
              {statusText || 'Synthesizing your image...'}
            </h3>
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#86868b]">
              <Clock className="w-3.5 h-3.5" />
              <span>Elapsed:</span>
              <span className="font-mono font-medium text-[#1d1d1f]">
                {elapsedSeconds.toFixed(1)}s
              </span>
            </div>
          </div>

          {/* Steps Progress Indicator */}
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

      {/* State 3: FAILED (Calm Error Experience) */}
      {status === 'FAILED' && (
        <div className="w-full max-w-md p-8 flex flex-col items-center justify-center text-center gap-4 glass-panel rounded-3xl">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center border border-red-200/60">
            <AlertCircle className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[#1d1d1f]">
              We couldn&apos;t generate this image.
            </h3>
            <p className="text-xs text-[#6e6e73] leading-relaxed max-w-sm">
              {errorMessage || 'The image provider took too long to respond. Please try again.'}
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

      {/* State 4: COMPLETED (Hero Image or Multiple Candidates Matrix) */}
      {status === 'COMPLETED' && generation?.image_url && (
        <div className="w-full flex flex-col items-center gap-4 relative group">
          {/* View Mode A: Live Before/After Split Comparison */}
          {isCompareActive && parentGeneration?.image_url ? (
            <SplitCompareCanvas
              beforeUrl={parentGeneration.image_url}
              afterUrl={generation.image_url}
              beforeLabel={`v${parentGeneration.version || 1}.0`}
              afterLabel={`v${generation.version || 2}.0`}
              onClose={() => setIsCompareActive(false)}
            />
          ) : hasMultipleCandidates ? (
            /* View Mode B: Multi-Candidate Matrix (2x2 or 1x2 Grid) */
            <div className="w-full max-w-2xl space-y-3">
              <div className="flex items-center justify-between px-1 text-xs">
                <span className="font-semibold text-[#1d1d1f]">
                  Parallel Candidate Matrix ({candidates.length} variations)
                </span>
                <span className="text-[#86868b]">
                  Click any candidate to focus and edit
                </span>
              </div>

              <div
                className={`grid gap-3 ${
                  candidates.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-2'
                }`}
              >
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
            /* View Mode C: Single Hero Image View */
            <div
              onClick={() => setIsZoomOpen(true)}
              title="Click to deep zoom and pan inspection"
              className="relative w-full max-w-2xl rounded-2xl overflow-hidden border border-black/[0.06] bg-white shadow-card animate-image-reveal flex items-center justify-center cursor-zoom-in group/canvas"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={generation.image_url}
                alt={generation.prompt}
                className="max-h-[580px] w-auto max-w-full object-contain select-none group-hover/canvas:scale-[1.008] transition-transform duration-300"
              />
            </div>
          )}

          {/* Floating Action Toolbar */}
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
            className="relative"
          />
        </div>
      )}

      {/* In-Canvas Deep Zoom & Pan Lightbox */}
      <DeepZoomLightbox
        isOpen={isZoomOpen}
        onClose={() => setIsZoomOpen(false)}
        imageUrl={generation?.image_url}
        alt={generation?.prompt}
      />
    </div>
  );
}
