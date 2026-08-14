'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  SlidersHorizontal,
  Play,
  Check,
  X,
  UploadCloud,
  ChevronDown,
  Layers,
} from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

const ASPECT_RATIOS = [
  { id: '1:1', label: '1:1', sub: 'Square' },
  { id: '16:9', label: '16:9', sub: 'Landscape' },
  { id: '9:16', label: '9:16', sub: 'Portrait' },
];

const STYLE_MODIFIERS = [
  'Cinematic',
  'Studio Lighting',
  'Golden Hour',
  '35mm Prime',
  '85mm Portrait',
  'Macro',
  'Minimalist',
  'Editorial',
  'Product Photography',
  'Matte Studio',
  'Cyberpunk',
];

const CANDIDATE_OPTIONS = [1, 2, 4];

export function FloatingPromptDock({
  prompt,
  setPrompt,
  model,
  setModel,
  aspectRatio,
  setAspectRatio,
  referenceUrl,
  setReferenceUrl,
  referenceStrength = 75,
  setReferenceStrength,
  candidateCount = 1,
  setCandidateCount,
  isGenerating,
  onGenerate,
  statusText,
}) {
  const [showOptions, setShowOptions] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizedData, setOptimizedData] = useState(null);
  const [isUploadingRef, setIsUploadingRef] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const toast = useToast();

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isGenerating && prompt.trim()) {
        onGenerate();
      }
    }
  };

  // Toggle style modifier chip into the prompt
  const handleToggleModifier = (modifier) => {
    const current = prompt.trim();
    if (!current) {
      setPrompt(modifier);
      return;
    }

    const regex = new RegExp(`\\b${modifier}\\b`, 'i');
    if (regex.test(current)) {
      const cleaned = current
        .replace(new RegExp(`[,.]?\\s*\\b${modifier}\\b`, 'gi'), '')
        .replace(/\s{2,}/g, ' ')
        .trim();
      setPrompt(cleaned);
    } else {
      const separator = current.endsWith('.') || current.endsWith(',') ? ' ' : '. ';
      setPrompt(`${current}${separator}${modifier}.`);
    }
  };

  // AI Prompt Optimizer using local Ollama
  const handleOptimizePrompt = async () => {
    if (!prompt.trim() || isOptimizing) return;
    setIsOptimizing(true);
    try {
      const res = await fetch('/api/optimize-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setOptimizedData(data);
        toast.info('AI Prompt improvement generated');
      } else {
        toast.error('Failed to optimize prompt');
      }
    } catch {
      toast.error('Error connecting to prompt optimizer');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleApplyOptimization = () => {
    if (optimizedData?.improvedPrompt) {
      setPrompt(optimizedData.improvedPrompt);
      setOptimizedData(null);
      toast.success('Improved prompt applied');
    }
  };

  const processImageFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please provide an image file (JPG, PNG, WebP).');
      return;
    }

    setIsUploadingRef(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setReferenceUrl(data.url);
        toast.success('Reference image attached');
      } else {
        toast.error(data.error || 'Failed to upload reference.');
      }
    } catch {
      toast.error('Upload failed. Please check connection.');
    } finally {
      setIsUploadingRef(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      processImageFile(files[0]);
    }
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-3xl z-40 px-4 select-none">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="w-full relative shadow-2xl rounded-3xl"
      >
        <GlassPanel
          className={`p-3.5 sm:p-4 space-y-2.5 rounded-3xl bg-white/85 backdrop-blur-2xl border border-black/[0.08] transition-all duration-200 ${
            isDraggingOver ? 'ring-2 ring-[#0071e3] bg-white border-[#0071e3]' : ''
          }`}
        >
          {/* Drop Overlay */}
          {isDraggingOver && (
            <div className="absolute inset-0 z-30 bg-white/95 rounded-3xl flex flex-col items-center justify-center text-[#0071e3] gap-2 animate-in fade-in duration-150">
              <UploadCloud className="w-8 h-8 animate-bounce" />
              <span className="text-sm font-semibold">Drop reference image here</span>
            </div>
          )}

          {/* Top Row: Horizontal Style Modifier Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {STYLE_MODIFIERS.map((mod) => {
              const isActive = new RegExp(`\\b${mod}\\b`, 'i').test(prompt);
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => handleToggleModifier(mod)}
                  disabled={isGenerating}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-medium border whitespace-nowrap transition-all duration-150 ${
                    isActive
                      ? 'bg-[#0071e3]/10 border-[#0071e3]/40 text-[#0071e3] font-semibold'
                      : 'bg-[#f5f5f7] border-black/[0.04] text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-[#ebebef]'
                  }`}
                >
                  {mod}
                </button>
              );
            })}
          </div>

          {/* Reference Active Chip (If Attached) */}
          {referenceUrl && (
            <div className="flex items-center justify-between p-2 bg-[#f5f5f7] rounded-xl border border-black/[0.04] text-xs">
              <div className="flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={referenceUrl}
                  alt="Reference"
                  className="w-6 h-6 rounded-md object-cover"
                />
                <span className="font-medium text-[#1d1d1f]">Reference Image Active</span>
                <span className="text-[10px] text-[#86868b] hidden sm:inline">
                  (GPT-4o Multimodal Vision)
                </span>
              </div>

              <div className="flex items-center gap-2">
                {setReferenceStrength && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-[#86868b]">Influence:</span>
                    <span className="font-mono text-[11px] font-semibold text-[#0071e3]">
                      {referenceStrength}%
                    </span>
                  </div>
                )}
                <button
                  onClick={() => {
                    setReferenceUrl(null);
                    toast.info('Reference detached');
                  }}
                  className="text-[#86868b] hover:text-red-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Main Input Row */}
          <div className="flex items-end gap-2">
            {/* Reference Upload Attachment Button */}
            <label className="cursor-pointer shrink-0 pb-1">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) processImageFile(f);
                }}
                disabled={isGenerating || isUploadingRef}
                className="hidden"
              />
              <span
                className={`w-9 h-9 rounded-2xl flex items-center justify-center border transition-all ${
                  referenceUrl
                    ? 'bg-[#0071e3]/10 border-[#0071e3]/30 text-[#0071e3]'
                    : 'bg-[#f5f5f7] border-black/[0.04] text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-[#ebebef]'
                }`}
                title="Attach reference photo"
              >
                {isUploadingRef ? (
                  <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <UploadCloud className="w-4 h-4" />
                )}
              </span>
            </label>

            {/* Prompt Textarea */}
            <div className="flex-1 min-w-0 bg-[#f5f5f7] rounded-2xl p-2 sm:p-2.5 border border-black/[0.04] focus-within:border-[#0071e3] focus-within:bg-white transition-colors">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isGenerating}
                rows={2}
                placeholder="Describe your vision... (Press Enter to generate, Shift+Enter for newline)"
                className="w-full resize-none bg-transparent text-xs sm:text-sm text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none leading-relaxed font-normal"
              />
            </div>

            {/* Actions: Options Drawer Toggle, Improve, Generate */}
            <div className="flex items-center gap-1.5 shrink-0 pb-1">
              {/* Options Toggle */}
              <button
                type="button"
                onClick={() => setShowOptions(!showOptions)}
                className={`h-9 px-2.5 rounded-2xl text-xs font-medium border flex items-center gap-1 transition-colors ${
                  showOptions
                    ? 'bg-black/[0.08] text-[#1d1d1f]'
                    : 'bg-[#f5f5f7] border-black/[0.04] text-[#6e6e73] hover:text-[#1d1d1f]'
                }`}
                title="Generation settings"
              >
                <span>{aspectRatio}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${
                    showOptions ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* AI Improve */}
              <Button
                variant="secondary"
                size="sm"
                onClick={handleOptimizePrompt}
                disabled={isGenerating || isOptimizing || !prompt.trim()}
                loading={isOptimizing}
                icon={Sparkles}
                className="h-9 px-3 rounded-2xl text-xs text-[#0071e3] hidden sm:inline-flex"
              >
                Improve
              </Button>

              {/* Primary Generate Button */}
              <Button
                variant="primary"
                size="sm"
                onClick={onGenerate}
                disabled={isGenerating || !prompt.trim()}
                loading={isGenerating}
                icon={isGenerating ? undefined : Play}
                className="h-9 px-4 sm:px-5 rounded-2xl font-semibold shadow-xs"
              >
                {isGenerating
                  ? statusText || 'Generating...'
                  : candidateCount > 1
                  ? `Generate (${candidateCount})`
                  : 'Generate'}
              </Button>
            </div>
          </div>

          {/* Collapsible Options Drawer */}
          {showOptions && (
            <div className="pt-2.5 border-t border-black/[0.04] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs animate-in fade-in duration-150">
              {/* Engine / Model */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-[#86868b] uppercase">
                  Engine
                </label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  disabled={isGenerating}
                  className="w-full px-2.5 py-1.5 bg-[#f5f5f7] border border-black/[0.06] rounded-xl text-xs font-medium text-[#1d1d1f] focus:outline-none"
                >
                  <option value="openai/gpt-image-1.5">OpenAI GPT-Image 1.5 (Ultra HD)</option>
                  <option value="openai/gpt-image-1">OpenAI GPT-Image 1 (Flagship)</option>
                  <option value="flux-free">Flux Free Tier (Fast)</option>
                  <option value="black-forest-labs/flux-dev">Nebius Flux Dev</option>
                  <option value="black-forest-labs/flux-schnell">Nebius Flux Schnell</option>
                </select>
              </div>

              {/* Dimensions */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-[#86868b] uppercase">
                  Dimensions
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {ASPECT_RATIOS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAspectRatio(item.id)}
                      className={`py-1 rounded-lg text-xs font-medium border text-center transition-all ${
                        aspectRatio === item.id
                          ? 'bg-white border-[#0071e3] text-[#0071e3] font-semibold shadow-2xs'
                          : 'bg-[#f5f5f7] border-black/[0.04] text-[#6e6e73]'
                      }`}
                    >
                      {item.id}
                    </button>
                  ))}
                </div>
              </div>

              {/* Multi-Candidate Matrix */}
              {setCandidateCount && (
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-[#86868b] uppercase">
                    Candidates Matrix
                  </label>
                  <div className="grid grid-cols-3 gap-1">
                    {CANDIDATE_OPTIONS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setCandidateCount(count)}
                        className={`py-1 rounded-lg text-xs font-medium border text-center transition-all ${
                          candidateCount === count
                            ? 'bg-white border-[#0071e3] text-[#0071e3] font-semibold shadow-2xs'
                            : 'bg-[#f5f5f7] border-black/[0.04] text-[#6e6e73]'
                        }`}
                      >
                        {count === 1 ? '1x' : `${count}x Matrix`}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </GlassPanel>

        {/* AI Prompt Optimization Review Popover */}
        {optimizedData && (
          <div className="absolute bottom-full mb-3 left-0 right-0 p-3.5 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-[#0071e3]/30 text-xs space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-semibold text-[#0071e3]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Improved Prompt</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleApplyOptimization}
                  icon={Check}
                  className="h-7 text-xs px-3"
                >
                  Use Improved
                </Button>
                <button
                  onClick={() => setOptimizedData(null)}
                  className="p-1 text-[#86868b] hover:text-[#1d1d1f]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="p-2.5 bg-[#f5f5f7] rounded-xl text-[#1d1d1f] italic leading-relaxed">
              &ldquo;{optimizedData.improvedPrompt}&rdquo;
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
