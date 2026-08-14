'use client';

import React, { useState } from 'react';
import {
  Wand2,
  Sparkles,
  Layers,
  Download,
  FolderPlus,
  MoreHorizontal,
  Eye,
  Heart,
  RotateCw,
  Trash2,
  AlertCircle,
  Clock,
  Check,
  Maximize2,
} from 'lucide-react';
import { DeepZoomLightbox } from '@/components/studio/DeepZoomLightbox';
import { SplitCompareCanvas } from '@/components/studio/SplitCompareCanvas';

export function StudioCanvasCenter({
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
  isFavorite = false,
  onToggleFavorite,
  hasLineage = false,
}) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [isCompareActive, setIsCompareActive] = useState(false);
  const [showMoreActions, setShowMoreActions] = useState(false);
  const [showFullPrompt, setShowFullPrompt] = useState(false);

  const hasMultipleCandidates = candidates && candidates.length > 1;
  const isGenerating = status === 'GENERATING' || status === 'QUEUED';
  const hasImage = Boolean(generation?.image_url);

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-black/[0.06] p-4 sm:p-5 shadow-sm select-none flex flex-col justify-between flex-1 min-h-[460px] transition-all">
      {/* 1. Canvas Viewport Area */}
      <div className="relative w-full aspect-[16/10] bg-[#f8f9fc] rounded-2xl overflow-hidden border border-black/[0.04] flex items-center justify-center group/canvas">
        {/* Loading / Generating State */}
        {isGenerating && (
          <div className="flex flex-col items-center gap-3 text-center p-6 animate-in fade-in duration-200">
            <div className="w-12 h-12 rounded-2xl bg-[#eef2ff] text-[#5850ec] flex items-center justify-center shadow-xs">
              <Sparkles className="w-6 h-6 animate-spin" style={{ animationDuration: '4s' }} />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#0f172a]">{statusText || 'Synthesizing artwork...'}</p>
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-[#94a3b8]">
                <Clock className="w-3 h-3" />
                <span>{elapsedSeconds.toFixed(1)}s elapsed</span>
              </div>
            </div>
          </div>
        )}

        {/* Failed Error State */}
        {status === 'FAILED' && !isGenerating && (
          <div className="flex flex-col items-center gap-2.5 text-center p-6 max-w-sm">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-[#0f172a]">Image Synthesis Failed</p>
            <p className="text-[11px] text-[#64748b] leading-relaxed">{errorMessage || 'The image provider timed out. Please try again.'}</p>
            {onRegenerate && (
              <button
                onClick={onRegenerate}
                className="mt-2 px-3 py-1.5 bg-[#f8f9fc] hover:bg-[#eef2ff] text-[#5850ec] font-semibold text-xs rounded-xl border border-black/[0.06] transition-colors"
              >
                Try Again
              </button>
            )}
          </div>
        )}

        {/* Completed Hero Artwork or Default Cached Artwork */}
        {!isGenerating && hasImage && (
          <>
            {/* View Mode A: Live In-Canvas Split Comparison */}
            {isCompareActive && parentGeneration?.image_url ? (
              <SplitCompareCanvas
                beforeUrl={parentGeneration.image_url}
                afterUrl={generation.image_url}
                beforeLabel={`v${parentGeneration.version || 1}.0`}
                afterLabel={`v${generation.version || 2}.0`}
                onClose={() => setIsCompareActive(false)}
              />
            ) : hasMultipleCandidates ? (
              /* View Mode B: Candidate Matrix (2x2 Grid) */
              <div className="w-full h-full p-2 grid grid-cols-2 gap-2">
                {candidates.map((cand, idx) => {
                  const isSelected = cand.id === generation.id;
                  return (
                    <div
                      key={cand.id || idx}
                      onClick={() => onSelectCandidate && onSelectCandidate(cand)}
                      className={`relative rounded-xl overflow-hidden cursor-pointer transition-all ${
                        isSelected ? 'ring-3 ring-[#5850ec] shadow-md' : 'opacity-85 hover:opacity-100'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cand.image_url}
                        alt={`Candidate ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-black/60 backdrop-blur-xs text-white text-[9px] font-bold rounded">
                        #{idx + 1}
                      </span>
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#5850ec] text-white rounded-full flex items-center justify-center shadow-xs">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              /* View Mode C: Main Artwork Frame */
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={generation.image_url}
                  alt={generation.prompt}
                  onClick={() => setIsZoomOpen(true)}
                  title="Click to deep zoom"
                  className="w-full h-full object-cover cursor-zoom-in group-hover/canvas:scale-[1.006] transition-transform duration-300"
                />

                {/* Top Corner Badges */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 bg-black/50 backdrop-blur-md text-white text-[10px] font-medium rounded-lg border border-white/10 shadow-xs">
                    v{generation.version || 1}.0
                  </span>
                  {generation.width && (
                    <span className="px-2 py-0.5 bg-black/50 backdrop-blur-md text-white text-[10px] font-medium rounded-lg border border-white/10 shadow-xs">
                      {generation.width}×{generation.height}
                    </span>
                  )}
                </div>

                {/* Floating Glassmorphic Action Toolbar */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1 bg-black/60 hover:bg-black/75 backdrop-blur-lg rounded-2xl border border-white/20 text-white shadow-lg text-xs font-medium transition-all opacity-95 group-hover/canvas:opacity-100">
                  {/* Edit */}
                  <button
                    onClick={onEdit}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                    title="Iterate / Inpaint"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Edit</span>
                  </button>

                  {/* Variation */}
                  <button
                    onClick={onVariation}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                    title="Generate creative variation"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
                    <span className="text-[11px]">Variation</span>
                  </button>

                  {/* Compare */}
                  {hasLineage && parentGeneration && (
                    <button
                      onClick={() => setIsCompareActive(!isCompareActive)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer ${
                        isCompareActive ? 'bg-[#5850ec] text-white' : 'hover:bg-white/20'
                      }`}
                      title="Split Before / After compare"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span className="text-[11px]">Compare</span>
                    </button>
                  )}

                  {/* Zoom */}
                  <button
                    onClick={() => setIsZoomOpen(true)}
                    className="p-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                    title="Deep zoom"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Download */}
                  <button
                    onClick={onDownload}
                    className="p-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                    title="Download PNG"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>

                  {/* Favorite */}
                  <button
                    onClick={onToggleFavorite}
                    className="p-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                    title="Add to Favorites"
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'text-red-400 fill-red-400' : ''}`} />
                  </button>

                  {/* Add to Project */}
                  <button
                    onClick={onAddToProject}
                    className="p-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                    title="Add to Project"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                  </button>

                  {/* More Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setShowMoreActions(!showMoreActions)}
                      className="p-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                      title="More options"
                    >
                      <MoreHorizontal className="w-3.5 h-3.5" />
                    </button>

                    {showMoreActions && (
                      <div className="absolute bottom-full mb-2 right-0 w-36 bg-white text-[#0f172a] rounded-xl shadow-xl border border-black/[0.08] p-1 space-y-0.5 text-xs z-30 animate-in fade-in zoom-in-95">
                        <button
                          onClick={() => {
                            onRegenerate && onRegenerate();
                            setShowMoreActions(false);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#f8f9fc] cursor-pointer"
                        >
                          <RotateCw className="w-3.5 h-3.5 text-[#64748b]" />
                          <span>Regenerate</span>
                        </button>
                        <button
                          onClick={() => {
                            onDelete && onDelete();
                            setShowMoreActions(false);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* Empty Canvas Placeholder */}
        {!isGenerating && !hasImage && status !== 'FAILED' && (
          <div className="flex flex-col items-center gap-2 text-center p-6 text-[#94a3b8]">
            <Sparkles className="w-8 h-8 text-[#cbd5e1]" />
            <p className="text-xs font-semibold text-[#64748b]">Ready to Create</p>
            <p className="text-[11px] text-[#94a3b8]">Enter a prompt on the left and click Generate Image.</p>
          </div>
        )}
      </div>

      {/* 2. Sleek Minimal Metadata Ribbon */}
      {hasImage && (
        <div className="pt-3 space-y-2 border-t border-black/[0.04] text-xs">
          {/* Clean Prompt text line */}
          <div className="flex items-start justify-between gap-3">
            <p className={`text-xs text-[#334155] leading-relaxed ${showFullPrompt ? '' : 'line-clamp-1'}`}>
              &ldquo;{generation.prompt}&rdquo;
            </p>
            <button
              onClick={() => setShowFullPrompt(!showFullPrompt)}
              className="text-[11px] text-[#5850ec] font-medium hover:underline shrink-0 cursor-pointer"
            >
              {showFullPrompt ? 'Less' : 'More'}
            </button>
          </div>

          {/* Minimalist Info Pills Ribbon */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#64748b]">
            <span className="px-2 py-0.5 bg-[#f8f9fc] rounded-md border border-black/[0.04]">
              {generation.model ? generation.model.replace('openai/', '').split('/').pop() : 'GPT-Image'}
            </span>
            <span className="px-2 py-0.5 bg-[#f8f9fc] rounded-md border border-black/[0.04]">
              {generation.width || 1536}×{generation.height || 1024}
            </span>
            {generation.seed && (
              <span className="px-2 py-0.5 bg-[#f8f9fc] rounded-md border border-black/[0.04] font-mono">
                Seed: {generation.seed}
              </span>
            )}
            <span className="ml-auto text-[10px] text-[#94a3b8]">
              AI Score: <strong className="text-[#5850ec] font-semibold">94</strong>/100
            </span>
          </div>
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
