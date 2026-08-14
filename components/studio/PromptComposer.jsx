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
  Sliders,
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

export function PromptComposer({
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
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isGenerating && prompt.trim()) {
        onGenerate();
      }
    }
  };

  // Toggle style modifier into the prompt string
  const handleToggleModifier = (modifier) => {
    const current = prompt.trim();
    if (!current) {
      setPrompt(modifier);
      return;
    }

    // Check if modifier already exists in prompt
    const regex = new RegExp(`\\b${modifier}\\b`, 'i');
    if (regex.test(current)) {
      // Remove modifier
      const cleaned = current
        .replace(new RegExp(`[,.]?\\s*\\b${modifier}\\b`, 'gi'), '')
        .replace(/\s{2,}/g, ' ')
        .trim();
      setPrompt(cleaned);
    } else {
      // Intelligently append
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
        toast.error('Failed to optimize prompt with local AI');
      }
    } catch (err) {
      console.error('Failed to optimize prompt:', err);
      toast.error('Error connecting to prompt optimizer');
    } finally {
      setIsOptimizing(false);
    }
  };

  // Apply the improved prompt to textarea
  const handleApplyOptimization = () => {
    if (optimizedData?.improvedPrompt) {
      setPrompt(optimizedData.improvedPrompt);
      setOptimizedData(null);
      toast.success('Improved prompt applied');
    }
  };

  // Process reference image file (either from file input or drag-and-drop)
  const processImageFile = async (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please provide a valid image file (JPG, PNG, WebP).');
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
      toast.error('Upload failed. Please check network connection.');
    } finally {
      setIsUploadingRef(false);
    }
  };

  // Drag and Drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      processImageFile(files[0]);
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Main Glass Composer Container with Drag-and-Drop Support */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative"
      >
        <GlassPanel
          className={`p-4 sm:p-5 space-y-3.5 relative overflow-hidden transition-all duration-200 ${
            isDraggingOver
              ? 'ring-2 ring-[#0071e3] bg-white/95 border-[#0071e3]'
              : ''
          }`}
        >
          {/* Drop Overlay when dragging over */}
          {isDraggingOver && (
            <div className="absolute inset-0 z-20 bg-white/90 backdrop-blur-xs flex flex-col items-center justify-center text-[#0071e3] gap-2 animate-in fade-in duration-150">
              <UploadCloud className="w-8 h-8 animate-bounce" />
              <span className="text-sm font-semibold">
                Drop reference image here
              </span>
            </div>
          )}

          {/* Textarea Area */}
          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isGenerating}
              rows={4}
              placeholder="What do you want to create? Describe your vision in detail..."
              className="w-full resize-none bg-transparent p-1 text-sm sm:text-base text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none transition-all disabled:opacity-60 leading-relaxed font-normal"
            />
          </div>

          {/* Style Modifier Chips */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {STYLE_MODIFIERS.map((mod) => {
                const isActive = new RegExp(`\\b${mod}\\b`, 'i').test(prompt);
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => handleToggleModifier(mod)}
                    disabled={isGenerating}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border whitespace-nowrap transition-all duration-150 ${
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
          </div>

          {/* Reference Image Badge & Strength Control (If Attached) */}
          {referenceUrl && (
            <div className="space-y-2 p-3 bg-[#f5f5f7] rounded-2xl border border-black/[0.06] animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={referenceUrl}
                    alt="Reference preview"
                    className="w-7 h-7 rounded-lg object-cover"
                  />
                  <div>
                    <span className="font-medium text-[#1d1d1f] block">
                      Visual Reference Active
                    </span>
                    <span className="text-[10px] text-[#86868b]">
                      GPT-4o Multimodal Conditioning
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setReferenceUrl(null);
                    toast.info('Reference detached');
                  }}
                  className="text-[#86868b] hover:text-red-600 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Reference Strength Slider */}
              {setReferenceStrength && (
                <div className="space-y-1 pt-1 border-t border-black/[0.04]">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#6e6e73] font-medium">
                      Reference Influence
                    </span>
                    <span className="font-mono font-semibold text-[#0071e3]">
                      {referenceStrength}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    step="5"
                    value={referenceStrength}
                    onChange={(e) => setReferenceStrength(Number(e.target.value))}
                    className="w-full accent-[#0071e3] h-1.5 bg-black/[0.08] rounded-lg cursor-pointer"
                  />
                </div>
              )}
            </div>
          )}

          {/* Collapsible Generation Parameters Drawer */}
          {showOptions && (
            <div className="pt-3 border-t border-black/[0.04] grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs animate-in fade-in duration-150">
              {/* Model Selector */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#86868b]">
                  Engine & Model
                </label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  disabled={isGenerating}
                  className="w-full px-3 py-2 bg-[#f5f5f7] border border-black/[0.06] rounded-xl text-xs font-medium text-[#1d1d1f] focus:outline-none focus:border-[#0071e3]"
                >
                  <optgroup label="OpenAI Image Synthesis (Ultra HD)">
                    <option value="openai/gpt-image-1.5">
                      OpenAI GPT-Image 1.5 (Ultra HD)
                    </option>
                    <option value="openai/gpt-image-1">
                      OpenAI GPT-Image 1 (Flagship Quality)
                    </option>
                    <option value="openai/gpt-image-1-mini">
                      OpenAI GPT-Image 1 Mini (Fast)
                    </option>
                  </optgroup>
                  <optgroup label="Free Tier Engines">
                    <option value="flux-free">
                      Flux Free Tier (Zero Cost - Fast)
                    </option>
                  </optgroup>
                  <optgroup label="Nebius AI Studio">
                    <option value="black-forest-labs/flux-dev">
                      Nebius Flux Dev (High Fidelity)
                    </option>
                    <option value="black-forest-labs/flux-schnell">
                      Nebius Flux Schnell (4-Step)
                    </option>
                  </optgroup>
                </select>
              </div>

              {/* Aspect Ratio Picker */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#86868b]">
                  Dimensions
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {ASPECT_RATIOS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAspectRatio(item.id)}
                      className={`py-1.5 px-2 rounded-xl text-xs font-medium border text-center transition-all ${
                        aspectRatio === item.id
                          ? 'bg-white border-[#0071e3] text-[#0071e3] shadow-2xs font-semibold'
                          : 'bg-[#f5f5f7] border-black/[0.04] text-[#6e6e73] hover:text-[#1d1d1f]'
                      }`}
                    >
                      <div>{item.id}</div>
                      <div className="text-[9px] text-[#86868b]">{item.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Multi-Candidate Variation Count */}
              {setCandidateCount && (
                <div className="space-y-1 sm:col-span-2 pt-1 border-t border-black/[0.04]">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-medium text-[#86868b]">
                      Parallel Candidates Matrix
                    </label>
                    <span className="text-[10px] text-[#86868b]">
                      Synthesizes {candidateCount} variation{candidateCount > 1 ? 's' : ''} in parallel
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {CANDIDATE_OPTIONS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setCandidateCount(count)}
                        className={`flex-1 py-1.5 rounded-xl text-xs font-medium border text-center transition-all ${
                          candidateCount === count
                            ? 'bg-white border-[#0071e3] text-[#0071e3] shadow-2xs font-semibold'
                            : 'bg-[#f5f5f7] border-black/[0.04] text-[#6e6e73] hover:text-[#1d1d1f]'
                        }`}
                      >
                        {count === 1 ? '1 Candidate' : `${count} Matrix`}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Composer Bottom Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/[0.04]">
            {/* Left: Quick Attach Tools */}
            <div className="flex items-center gap-1.5">
              {/* Reference Upload Button */}
              <label className="cursor-pointer">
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
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                    referenceUrl
                      ? 'bg-[#0071e3]/10 border-[#0071e3]/30 text-[#0071e3]'
                      : 'bg-[#f5f5f7] border-black/[0.04] text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-[#ebebef]'
                  }`}
                >
                  {isUploadingRef ? (
                    <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <UploadCloud className="w-3.5 h-3.5" />
                  )}
                  <span>Reference</span>
                </span>
              </label>

              {/* Quick Parameters Toggle */}
              <button
                type="button"
                onClick={() => setShowOptions(!showOptions)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                  showOptions
                    ? 'bg-black/[0.06] text-[#1d1d1f]'
                    : 'bg-[#f5f5f7] border-black/[0.04] text-[#6e6e73] hover:text-[#1d1d1f]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Options</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${
                    showOptions ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {/* Right: Primary Generate & AI Improve Buttons */}
            <div className="flex items-center gap-2">
              {/* Improve Prompt (Ollama AI) */}
              <Button
                variant="secondary"
                size="sm"
                onClick={handleOptimizePrompt}
                disabled={isGenerating || isOptimizing || !prompt.trim()}
                loading={isOptimizing}
                icon={Sparkles}
                className="text-xs text-[#0071e3]"
              >
                Improve
              </Button>

              {/* Generate Action */}
              <Button
                variant="primary"
                size="md"
                onClick={onGenerate}
                disabled={isGenerating || !prompt.trim()}
                loading={isGenerating}
                icon={isGenerating ? undefined : Play}
                className="px-5 rounded-xl shadow-xs font-semibold"
              >
                {isGenerating
                  ? statusText || 'Generating...'
                  : candidateCount > 1
                  ? `Generate (${candidateCount})`
                  : 'Generate'}
              </Button>
            </div>
          </div>
        </GlassPanel>
      </div>

      {/* AI Prompt Optimization Review Card (Before/After) */}
      {optimizedData && (
        <GlassPanel className="p-4 space-y-3 animate-in fade-in duration-200 border-[#0071e3]/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0071e3]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Prompt Improvement</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant="primary"
                size="sm"
                onClick={handleApplyOptimization}
                icon={Check}
              >
                Use Improved
              </Button>
              <button
                onClick={() => setOptimizedData(null)}
                className="p-1 text-[#86868b] hover:text-[#1d1d1f] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-3 bg-white rounded-xl border border-black/[0.04] text-xs text-[#1d1d1f] leading-relaxed italic">
            &ldquo;{optimizedData.improvedPrompt}&rdquo;
          </div>
        </GlassPanel>
      )}
    </div>
  );
}
