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

  const hasMultipleCandidates = candidates && candidates.length > 1;
  const isGenerating = status === 'GENERATING' || status === 'QUEUED';
  const hasImage = Boolean(generation?.image_url);

  return (
    <div className="bg-white rounded-3xl border border-[#e5e7eb] p-5 space-y-4 shadow-sm select-none flex flex-col justify-between flex-1">
      {/* 1. Canvas Viewport Area */}
      <div className="relative w-full aspect-[16/10] bg-[#f8f9fc] rounded-2xl overflow-hidden border border-[#e5e7eb] flex items-center justify-center group/canvas">
        {/* Loading / Generating State */}
        {isGenerating && (
          <div className="flex flex-col items-center gap-3 text-center p-6">
            <div className="w-12 h-12 rounded-2xl bg-[#eef2ff] text-[#5850ec] flex items-center justify-center">
              <Sparkles className="w-6 h-6 animate-spin" style={{ animationDuration: '4s' }} />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#0f172a]">{statusText || 'Synthesizing artwork...'}</p>
              <p className="text-[11px] font-mono text-[#94a3b8]">{elapsedSeconds.toFixed(1)}s elapsed</p>
            </div>
          </div>
        )}

        {/* Failed Error State */}
        {status === 'FAILED' && !isGenerating && (
          <div className="flex flex-col items-center gap-2 text-center p-6 max-w-sm">
            <AlertCircle className="w-8 h-8 text-red-500" />
            <p className="text-xs font-semibold text-[#0f172a]">Image Generation Failed</p>
            <p className="text-[11px] text-[#64748b]">{errorMessage || 'The provider timed out.'}</p>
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
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-black/60 text-white text-[9px] font-bold rounded">
                        #{idx + 1}
                      </span>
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
                  className="w-full h-full object-cover cursor-zoom-in group-hover/canvas:scale-[1.008] transition-transform duration-300"
                />

                {/* Top Left Badge: Version */}
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/50 backdrop-blur-md text-white text-[11px] font-medium rounded-xl border border-white/10 shadow-sm">
                  v{generation.version || 2}.0
                </span>

                {/* Top Right Badge: Resolution */}
                <span className="absolute top-3 right-3 px-2.5 py-1 bg-black/50 backdrop-blur-md text-white text-[11px] font-medium rounded-xl border border-white/10 shadow-sm">
                  {generation.width || 1536} x {generation.height || 1024}
                </span>

                {/* Floating Translucent Action Toolbar (Bottom of Image) */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1 bg-black/50 hover:bg-black/65 backdrop-blur-md rounded-2xl border border-white/20 text-white shadow-xl text-xs font-medium transition-all">
                  {/* Edit */}
                  <button
                    onClick={onEdit}
                    className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  {/* Variation */}
                  <button
                    onClick={onVariation}
                    className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
                    <span>Variation</span>
                  </button>

                  {/* Compare */}
                  {hasLineage && parentGeneration && (
                    <button
                      onClick={() => setIsCompareActive(!isCompareActive)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                        isCompareActive ? 'bg-[#5850ec] text-white' : 'hover:bg-white/20'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Compare</span>
                    </button>
                  )}

                  {/* Download */}
                  <button
                    onClick={onDownload}
                    className="p-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                    title="Download high-res PNG"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  {/* Add to Project */}
                  <button
                    onClick={onAddToProject}
                    className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>Add to Project</span>
                  </button>

                  {/* More Actions Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setShowMoreActions(!showMoreActions)}
                      className="p-1.5 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>

                    {showMoreActions && (
                      <div className="absolute bottom-full mb-2 right-0 w-36 bg-white text-[#0f172a] rounded-xl shadow-xl border border-[#e5e7eb] p-1 space-y-0.5 text-xs z-20">
                        <button
                          onClick={() => {
                            setIsZoomOpen(true);
                            setShowMoreActions(false);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#f8f9fc]"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#64748b]" />
                          <span>Deep Zoom</span>
                        </button>
                        <button
                          onClick={() => {
                            onToggleFavorite && onToggleFavorite();
                            setShowMoreActions(false);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#f8f9fc]"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'text-red-500 fill-red-500' : 'text-[#64748b]'}`} />
                          <span>Favorite</span>
                        </button>
                        <button
                          onClick={() => {
                            onRegenerate && onRegenerate();
                            setShowMoreActions(false);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#f8f9fc]"
                        >
                          <RotateCw className="w-3.5 h-3.5 text-[#64748b]" />
                          <span>Regenerate</span>
                        </button>
                        <button
                          onClick={() => {
                            onDelete && onDelete();
                            setShowMoreActions(false);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-red-50 text-red-600"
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
            <p className="text-xs font-medium text-[#64748b]">Ready to Create</p>
            <p className="text-[11px] text-[#94a3b8]">Enter a prompt on the left and click Generate.</p>
          </div>
        )}
      </div>

      {/* 2. Below-Artwork Metadata & Telemetry Card */}
      {hasImage && (
        <div className="space-y-3 pt-2">
          {/* Prompt Summary */}
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">
              Prompt
            </span>
            <p className="text-xs text-[#0f172a] leading-relaxed">
              &ldquo;{generation.prompt}&rdquo;{' '}
              <button
                onClick={() => alert(`Full Prompt:\n\n${generation.prompt}`)}
                className="text-[#5850ec] font-semibold hover:underline cursor-pointer"
              >
                View more
              </button>
            </p>
          </div>

          {/* Clean 5-Column Metadata Row */}
          <div className="grid grid-cols-5 gap-2 pt-2 border-t border-[#e5e7eb] text-xs">
            {/* Model */}
            <div className="space-y-0.5">
              <span className="text-[10px] text-[#94a3b8] block">Model</span>
              <span className="font-semibold text-[#0f172a] block truncate">
                {generation.model ? generation.model.replace('openai/', '').split('/').pop() : 'GPT-Image 1.5'}
              </span>
            </div>

            {/* Size */}
            <div className="space-y-0.5">
              <span className="text-[10px] text-[#94a3b8] block">Size</span>
              <span className="font-semibold text-[#0f172a] block">
                {generation.width || 1536} x {generation.height || 1024}
              </span>
            </div>

            {/* Seed */}
            <div className="space-y-0.5">
              <span className="text-[10px] text-[#94a3b8] block">Seed</span>
              <span className="font-semibold text-[#0f172a] block font-mono">
                {generation.seed || '842731'}
              </span>
            </div>

            {/* Created */}
            <div className="space-y-0.5">
              <span className="text-[10px] text-[#94a3b8] block">Created</span>
              <span className="font-semibold text-[#0f172a] block">
                2 minutes ago
              </span>
            </div>

            {/* AI Score */}
            <div className="space-y-0.5">
              <span className="text-[10px] text-[#94a3b8] block">AI Score</span>
              <div className="flex items-center gap-1 font-bold text-[#0f172a]">
                <span className="text-sm">94</span>
                <span className="text-[10px] text-[#94a3b8]">/100</span>
              </div>
            </div>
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
