'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  ChevronUp,
  ChevronDown,
  X,
  UploadCloud,
  Layers,
  LayoutGrid,
  Play,
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

const STYLE_CHIPS_ROW_1 = ['Cinematic', 'Golden Hour', '35mm', 'Studio Light'];
const STYLE_CHIPS_ROW_2 = ['Minimalist', 'Matte', 'Moody', 'Editorial'];

const ASPECT_RATIOS = [
  { id: '1:1', label: '1:1' },
  { id: '16:9', label: '16:9' },
  { id: '9:16', label: '9:16' },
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
  const [showSettings, setShowSettings] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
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
          toast.success('Prompt optimized with AI');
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
        toast.success('Reference image uploaded');
      } else {
        toast.error(data.error || 'Failed to upload reference.');
      }
    } catch {
      toast.error('Upload failed. Please check network.');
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
    <div className="bg-white rounded-3xl border border-[#e5e7eb] p-5 space-y-5 shadow-sm select-none">
      {/* 1. Header: Prompt Title */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold text-[#0f172a]">Prompt</h3>
          <p className="text-[11px] text-[#94a3b8]">
            Describe the image you want to generate...
          </p>
        </div>
        <button className="text-[#94a3b8] hover:text-[#0f172a] p-1">
          <ChevronUp className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Textarea Container */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative bg-[#f8f9fc] rounded-2xl border border-[#e5e7eb] p-3.5 space-y-2 focus-within:bg-white focus-within:border-[#5850ec] transition-colors"
      >
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isGenerating}
          rows={4}
          placeholder="A black sports car driving on a coastal highway at sunset, cinematic lighting, professional automotive photography."
          className="w-full resize-none bg-transparent text-xs text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none leading-relaxed font-normal"
        />

        {/* Textarea Bottom: Character Count & Sparkles Icon */}
        <div className="flex items-center justify-between text-[10px] text-[#94a3b8] pt-1">
          <span>{prompt.length} / 1500</span>
          <button
            onClick={handleOptimizePrompt}
            disabled={isGenerating || isOptimizing || !prompt.trim()}
            title="Improve Prompt with AI"
            className="p-1 text-[#5850ec] hover:bg-[#eef2ff] rounded-lg transition-colors"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isOptimizing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 3. Style Modifier Chips */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold text-[#0f172a] block">
          Style
        </label>
        <div className="space-y-1.5">
          {/* Row 1 */}
          <div className="grid grid-cols-4 gap-1.5">
            {STYLE_CHIPS_ROW_1.map((mod) => {
              const isActive = new RegExp(`\\b${mod}\\b`, 'i').test(prompt);
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => handleToggleModifier(mod)}
                  disabled={isGenerating}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-medium border text-center transition-all ${
                    isActive
                      ? 'bg-[#eef2ff] border-[#5850ec] text-[#5850ec] font-semibold'
                      : 'bg-white border-[#e5e7eb] text-[#64748b] hover:text-[#0f172a] hover:bg-[#f8f9fc]'
                  }`}
                >
                  {mod}
                </button>
              );
            })}
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-4 gap-1.5">
            {STYLE_CHIPS_ROW_2.map((mod) => {
              const isActive = new RegExp(`\\b${mod}\\b`, 'i').test(prompt);
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => handleToggleModifier(mod)}
                  disabled={isGenerating}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-medium border text-center transition-all ${
                    isActive
                      ? 'bg-[#eef2ff] border-[#5850ec] text-[#5850ec] font-semibold'
                      : 'bg-white border-[#e5e7eb] text-[#64748b] hover:text-[#0f172a] hover:bg-[#f8f9fc]'
                  }`}
                >
                  {mod}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Reference Image Card & Influence Slider */}
      <div className="space-y-3">
        <label className="text-[11px] font-bold text-[#0f172a] block">
          Reference Image
        </label>

        {referenceUrl ? (
          <div className="p-2.5 bg-[#f8f9fc] rounded-2xl border border-[#e5e7eb] flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={referenceUrl}
                alt="Reference"
                className="w-10 h-10 rounded-xl object-cover shrink-0 border border-[#e5e7eb]"
              />
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#0f172a] truncate">
                  reference_image.jpg
                </div>
                <div className="text-[10px] text-[#94a3b8]">
                  1920 x 1080
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setReferenceUrl(null);
                toast.info('Reference removed');
              }}
              className="p-1 text-[#94a3b8] hover:text-red-500 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label className="cursor-pointer block">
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
            <div className="p-4 bg-[#f8f9fc] hover:bg-[#f1f3f9] rounded-2xl border border-dashed border-[#cbd5e1] flex items-center justify-center gap-2 text-xs text-[#64748b] transition-colors">
              <UploadCloud className="w-4 h-4 text-[#5850ec]" />
              <span>Attach or drop reference image</span>
            </div>
          </label>
        )}

        {/* Reference Influence Slider */}
        {referenceUrl && setReferenceStrength && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#64748b]">Reference Influence</span>
              <span className="font-semibold text-[#5850ec]">{referenceStrength}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={referenceStrength}
              onChange={(e) => setReferenceStrength(Number(e.target.value))}
              className="w-full accent-[#5850ec] h-1.5 bg-[#e2e8f0] rounded-lg cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* 5. Collapsible Drawers: Settings & Advanced */}
      <div className="space-y-2 pt-1 border-t border-[#e5e7eb]">
        {/* Settings Drawer */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="w-full flex items-center justify-between text-xs font-bold text-[#0f172a] py-1"
        >
          <span>Settings</span>
          <ChevronDown className={`w-3.5 h-3.5 text-[#94a3b8] transition-transform ${showSettings ? 'rotate-180' : ''}`} />
        </button>

        {showSettings && (
          <div className="p-3 bg-[#f8f9fc] rounded-2xl border border-[#e5e7eb] space-y-3 text-xs animate-in fade-in duration-150">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-[#64748b] uppercase">
                Model Engine
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                disabled={isGenerating}
                className="w-full px-2.5 py-1.5 bg-white border border-[#e5e7eb] rounded-xl text-xs text-[#0f172a] focus:outline-none"
              >
                <option value="openai/gpt-image-1.5">OpenAI GPT-Image 1.5</option>
                <option value="openai/gpt-image-1">OpenAI GPT-Image 1</option>
                <option value="flux-free">Flux Free Tier</option>
                <option value="black-forest-labs/flux-dev">Nebius Flux Dev</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-[#64748b] uppercase">
                Aspect Ratio
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {ASPECT_RATIOS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAspectRatio(item.id)}
                    className={`py-1 rounded-xl text-xs font-medium border text-center transition-all ${
                      aspectRatio === item.id
                        ? 'bg-white border-[#5850ec] text-[#5850ec] font-semibold shadow-xs'
                        : 'bg-white border-[#e5e7eb] text-[#64748b]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Advanced Optional Drawer */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full flex items-center justify-between text-xs font-bold text-[#0f172a] py-1"
        >
          <span>Advanced (Optional)</span>
          <ChevronDown className={`w-3.5 h-3.5 text-[#94a3b8] transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
        </button>

        {showAdvanced && (
          <div className="p-3 bg-[#f8f9fc] rounded-2xl border border-[#e5e7eb] space-y-2 text-xs animate-in fade-in duration-150">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-[#64748b] uppercase">
                Seed (Optional)
              </label>
              <input
                type="number"
                placeholder="Random seed (e.g. 842731)"
                className="w-full px-2.5 py-1.5 bg-white border border-[#e5e7eb] rounded-xl text-xs text-[#0f172a] focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* 6. Primary Action Bar: Generate & 4 Matrix */}
      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={onGenerate}
          disabled={isGenerating || !prompt.trim()}
          className="flex-1 py-3 px-4 bg-[#5850ec] hover:bg-[#4f46e5] disabled:opacity-50 text-white rounded-2xl font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
        >
          {isGenerating ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Play className="w-4 h-4 fill-white" />
          )}
          <span>{isGenerating ? statusText || 'Generating...' : 'Generate'}</span>
        </button>

        {/* Candidate Matrix Toggle Button */}
        {setCandidateCount && (
          <button
            onClick={() => setCandidateCount(candidateCount === 4 ? 1 : 4)}
            title="Toggle 4 candidates matrix generation"
            className={`p-3 rounded-2xl border transition-all flex items-center justify-center gap-1 cursor-pointer ${
              candidateCount === 4
                ? 'bg-[#eef2ff] border-[#5850ec] text-[#5850ec] font-bold'
                : 'bg-[#f8f9fc] border-[#e5e7eb] text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span className="text-xs font-semibold">4</span>
          </button>
        )}
      </div>
    </div>
  );
}
