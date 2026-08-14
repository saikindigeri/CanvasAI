'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, X, Wand2, ArrowRight } from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';

const EDIT_SUGGESTIONS = [
  'Change motorcycle to a red Bajaj Pulsar 150 with dual disc brakes',
  'Change background to cyberpunk city at night with neon lights',
  'Add golden hour sunset lighting with soft lens reflections',
  'Convert to a minimalist luxury studio product advertisement',
  'Add dramatic atmospheric fog and rain on the asphalt',
];

export function ImageEditorDialog({
  isOpen,
  onClose,
  parentGeneration,
  onGenerateEdit,
  isGenerating,
}) {
  const [editInstruction, setEditInstruction] = useState('');
  const [selectedModel, setSelectedModel] = useState(
    parentGeneration?.model || 'openai/gpt-image-1.5'
  );

  useEffect(() => {
    if (parentGeneration?.model) {
      setSelectedModel(parentGeneration.model);
    }
  }, [parentGeneration?.model]);

  if (!isOpen || !parentGeneration) return null;

  const currentVersion = parentGeneration.version || 1;
  const nextVersion = currentVersion + 1;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!editInstruction.trim() || isGenerating) return;
    onGenerateEdit({
      parentId: parentGeneration.id,
      editInstruction: editInstruction.trim(),
      model: selectedModel,
      width: parentGeneration.width || 1024,
      height: parentGeneration.height || 1024,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <GlassPanel className="max-w-lg w-full p-6 space-y-4 rounded-3xl shadow-2xl border-black/[0.08]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.04]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center">
              <Wand2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#1d1d1f]">
                Edit Image
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-[#6e6e73]">
                <span>v{currentVersion}.0</span>
                <ArrowRight className="w-3 h-3 text-[#0071e3]" />
                <span className="font-semibold text-[#0071e3]">v{nextVersion}.0</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isGenerating}
            className="p-1.5 text-[#86868b] hover:text-[#1d1d1f] rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Thumbnail Preview */}
        <div className="flex items-center gap-3 p-3 bg-[#f5f5f7] rounded-2xl border border-black/[0.04]">
          {parentGeneration.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={parentGeneration.image_url}
              alt="Parent image"
              className="w-14 h-14 rounded-xl object-cover border border-black/[0.06] shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold text-[#86868b] uppercase tracking-wider block">
              Base Context
            </span>
            <p className="text-xs text-[#1d1d1f] italic line-clamp-2 mt-0.5">
              &ldquo;{parentGeneration.prompt}&rdquo;
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1d1d1f]">
              What would you like to change?
            </label>
            <textarea
              rows={3}
              value={editInstruction}
              onChange={(e) => setEditInstruction(e.target.value)}
              placeholder="e.g. Change the motorcycle to a red Bajaj Pulsar 150, make the background sunset warmer..."
              className="w-full rounded-xl border border-black/[0.08] bg-white p-3 text-xs text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#0071e3] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/15 transition-all resize-none"
              disabled={isGenerating}
            />
          </div>

          {/* Suggestions */}
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-[#86868b] uppercase tracking-wider">
              Quick Suggestions
            </span>
            <div className="flex flex-wrap gap-1.5">
              {EDIT_SUGGESTIONS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setEditInstruction(preset)}
                  className="text-left px-2.5 py-1 text-[11px] bg-[#f5f5f7] hover:bg-[#ebebef] text-[#1d1d1f] rounded-lg transition-colors border border-black/[0.04] line-clamp-1 max-w-full"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Model Selector */}
          <div className="space-y-1 pt-1">
            <label className="text-[11px] font-medium text-[#86868b]">
              Engine
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              disabled={isGenerating}
              className="w-full px-3 py-2 text-xs bg-[#f5f5f7] border border-black/[0.06] rounded-xl text-[#1d1d1f] focus:outline-none focus:border-[#0071e3]"
            >
              <optgroup label="OpenAI Image Models (Ultra HD)">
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
              <optgroup label="Free & Open Models">
                <option value="flux-free">Flux Free Tier (Zero Cost)</option>
                <option value="black-forest-labs/flux-dev">Nebius Flux Dev</option>
                <option value="black-forest-labs/flux-schnell">Nebius Flux Schnell</option>
              </optgroup>
            </select>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-black/[0.04]">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={isGenerating}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              disabled={isGenerating || !editInstruction.trim()}
              loading={isGenerating}
              icon={Sparkles}
            >
              Generate Version {nextVersion}.0
            </Button>
          </div>
        </form>
      </GlassPanel>
    </div>
  );
}
