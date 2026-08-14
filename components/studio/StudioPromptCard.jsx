'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  SlidersHorizontal,
  X,
  UploadCloud,
  LayoutGrid,
  Play,
  Image as ImageIcon,
  Check,
  ChevronDown,
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

const POPULAR_STYLES = [
  'Cinematic',
  'Golden Hour',
  '35mm',
  'Studio Light',
  'Minimalist',
  'Moody',
  'Editorial',
  'Hyperrealistic',
];

const ASPECT_RATIOS = [
  { id: '16:9', label: '16:9', name: 'Landscape' },
  { id: '1:1', label: '1:1', name: 'Square' },
  { id: '9:16', label: '9:16', name: 'Portrait' },
];

export function StudioPromptCard({
  prompt,
  setPrompt,
  model,
  setModel,
  aspectRatio,
  setAspectRatio,
  referenceUrl,
  setReferenceUrl,
  referenceStrength = 70,
  setReferenceStrength,
  candidateCount = 1,
  setCandidateCount,
  isGenerating,
  onGenerate,
  statusText,
}) {
  const [showOptions, setShowOptions] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isUploadingRef, setIsUploadingRef] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const toast = useToast();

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
      const separator = current.endsWith('.') || current.endsWith(',') ? ' ' : ', ';
      setPrompt(`${current}${separator}${modifier.toLowerCase()}`);
    }
  };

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
        if (data.improvedPrompt) {
          setPrompt(data.improvedPrompt);
          toast.success('Prompt enhanced with AI');
        }
      }
    } catch {
      toast.error('Failed to optimize prompt');
    } finally {
      setIsOptimizing(false);
    }
  };

  const processImageFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (JPG, PNG, WebP).');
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
      toast.error('Upload failed. Please check network.');
    } finally {
      setIsUploadingRef(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isGenerating && prompt.trim()) {
        onGenerate();
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-black/[0.06] p-4 sm:p-5 space-y-4 shadow-sm select-none transition-all">
      {/* 1. Clean Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold tracking-tight text-[#0f172a]">
            Create Artwork
          </span>
          <span className="text-[10px] text-[#94a3b8] font-mono px-1.5 py-0.5 bg-[#f8f9fc] rounded-md border border-black/[0.04]">
            {prompt.length}/1500
          </span>
        </div>

        <button
          onClick={handleOptimizePrompt}
          disabled={isGenerating || isOptimizing || !prompt.trim()}
          title="Enhance prompt with AI"
          className="flex items-center gap-1 text-[11px] font-medium text-[#5850ec] hover:text-[#4338ca] px-2 py-1 rounded-lg hover:bg-[#eef2ff] transition-all disabled:opacity-40 cursor-pointer"
        >
          <Sparkles className={`w-3.5 h-3.5 ${isOptimizing ? 'animate-spin' : ''}`} />
          <span>{isOptimizing ? 'Enhancing...' : 'Enhance'}</span>
        </button>
      </div>

      {/* 2. Sleek Prompt Textarea */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDraggingOver) setIsDraggingOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
          const files = e.dataTransfer?.files;
          if (files && files.length > 0) processImageFile(files[0]);
        }}
        className={`relative bg-[#f8f9fc] rounded-2xl border transition-all p-3.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#5850ec]/20 focus-within:border-[#5850ec] ${
          isDraggingOver ? 'border-[#5850ec] bg-[#eef2ff]/40' : 'border-[#e2e8f0]'
        }`}
      >
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isGenerating}
          rows={3}
          placeholder="Describe what you want to synthesize in detail..."
          className="w-full resize-none bg-transparent text-xs text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none leading-relaxed font-normal"
        />

        {/* Bottom Bar inside input container */}
        <div className="flex items-center justify-between pt-1 border-t border-black/[0.04] text-[10px] text-[#94a3b8]">
          <span className="text-[10px]">Press ⌘ + Enter to generate</span>
          {isDraggingOver && (
            <span className="text-[#5850ec] font-medium">Drop image here</span>
          )}
        </div>
      </div>

      {/* 3. Minimal Aspect Ratio Control */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-[#64748b]">Aspect Ratio</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#f8f9fc] rounded-xl border border-black/[0.04]">
          {ASPECT_RATIOS.map((item) => {
            const isActive = aspectRatio === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAspectRatio(item.id)}
                className={`py-1.5 rounded-lg text-xs font-medium transition-all text-center cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#5850ec] font-semibold shadow-xs border border-black/[0.04]'
                    : 'text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Minimal Style Preset Pills */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-medium text-[#64748b] block">
          Style Presets
        </span>
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_STYLES.map((mod) => {
            const isActive = new RegExp(`\\b${mod}\\b`, 'i').test(prompt);
            return (
              <button
                key={mod}
                type="button"
                onClick={() => handleToggleModifier(mod)}
                disabled={isGenerating}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#eef2ff] text-[#5850ec] font-semibold border border-[#5850ec]/30 shadow-2xs'
                    : 'bg-[#f8f9fc] text-[#64748b] hover:text-[#0f172a] hover:bg-[#f1f3f9] border border-black/[0.04]'
                }`}
              >
                {mod}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Minimal Reference Image Attachment */}
      <div className="space-y-2">
        {referenceUrl ? (
          <div className="p-2.5 bg-[#f8f9fc] rounded-xl border border-[#e2e8f0] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={referenceUrl}
                  alt="Reference preview"
                  className="w-8 h-8 rounded-lg object-cover border border-black/[0.06] shrink-0"
                />
                <span className="text-[11px] font-medium text-[#0f172a] truncate">
                  Reference Attached
                </span>
              </div>
              <button
                onClick={() => {
                  setReferenceUrl(null);
                  toast.info('Reference image removed');
                }}
                className="p-1 text-[#94a3b8] hover:text-red-500 rounded-md transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Influence Slider */}
            {setReferenceStrength && (
              <div className="space-y-1 pt-1 border-t border-black/[0.04]">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#64748b]">Influence</span>
                  <span className="font-semibold text-[#5850ec]">{referenceStrength}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={referenceStrength}
                  onChange={(e) => setReferenceStrength(Number(e.target.value))}
                  className="w-full accent-[#5850ec] h-1 bg-[#e2e8f0] rounded-lg cursor-pointer"
                />
              </div>
            )}
          </div>
        ) : (
          <label className="block cursor-pointer">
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
            <div className="py-2 px-3 bg-[#f8f9fc] hover:bg-[#f1f3f9] border border-dashed border-[#cbd5e1] rounded-xl text-center flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#64748b] transition-all">
              <UploadCloud className="w-3.5 h-3.5 text-[#5850ec]" />
              <span>{isUploadingRef ? 'Uploading...' : 'Add Image Reference'}</span>
            </div>
          </label>
        )}
      </div>

      {/* 6. Subtle Options Toggle (Engine / Model) */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => setShowOptions(!showOptions)}
          className="w-full flex items-center justify-between text-[11px] font-medium text-[#64748b] hover:text-[#0f172a] py-1 transition-colors"
        >
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3 h-3 text-[#94a3b8]" />
            <span>Engine: {model.split('/').pop()}</span>
          </div>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#94a3b8] transition-transform ${
              showOptions ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showOptions && (
          <div className="mt-2 p-3 bg-[#f8f9fc] rounded-xl border border-black/[0.04] space-y-2.5 text-xs animate-in fade-in duration-150">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-[#64748b] uppercase">
                AI Engine
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                disabled={isGenerating}
                className="w-full px-2.5 py-1.5 bg-white border border-[#e2e8f0] rounded-lg text-xs text-[#0f172a] focus:outline-none"
              >
                <option value="hf/black-forest-labs/FLUX.1-schnell">Hugging Face Flux 1 Schnell</option>
                <option value="hf/stabilityai/stable-diffusion-xl-base-1.0">Hugging Face SDXL 1.0</option>
                <option value="@cf/black-forest-labs/flux-1-schnell">Cloudflare Flux 1 Schnell (Free)</option>
                <option value="@cf/bytedance/stable-diffusion-xl-lightning">Cloudflare SDXL Lightning (Free)</option>
                <option value="flux-free">Flux Zero-Cost Free Tier</option>
                <option value="openai/gpt-image-1.5">OpenAI GPT-Image 1.5</option>
                <option value="openai/gpt-image-1">OpenAI GPT-Image 1</option>
                <option value="black-forest-labs/flux-dev">Nebius Flux Dev</option>
                <option value="black-forest-labs/flux-schnell">Nebius Flux Schnell</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* 7. Primary Action Button */}
      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={onGenerate}
          disabled={isGenerating || !prompt.trim()}
          className="flex-1 py-3 px-4 bg-[#5850ec] hover:bg-[#4f46e5] disabled:opacity-50 text-white rounded-xl font-semibold text-xs shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
        >
          {isGenerating ? (
            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-white" />
          )}
          <span>{isGenerating ? statusText || 'Synthesizing...' : 'Generate Image'}</span>
        </button>

        {/* Candidate Count (1x / 4x) */}
        {setCandidateCount && (
          <button
            onClick={() => setCandidateCount(candidateCount === 4 ? 1 : 4)}
            title="Generate 4 variations in parallel"
            className={`p-3 rounded-xl border transition-all flex items-center justify-center gap-1 cursor-pointer ${
              candidateCount === 4
                ? 'bg-[#eef2ff] border-[#5850ec] text-[#5850ec] font-bold'
                : 'bg-[#f8f9fc] border-black/[0.06] text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="text-[11px] font-semibold">{candidateCount === 4 ? '4x' : '1x'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
