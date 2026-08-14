'use client';

import React from 'react';
import { Settings, X, Cpu, ShieldCheck, Database, Server } from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';

export function SettingsView({ isOpen, onClose, activeModel, setModel }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <GlassPanel className="max-w-md w-full p-6 space-y-5 rounded-3xl shadow-2xl border-black/[0.08]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.04]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#1d1d1f]">
                Studio Preferences
              </h3>
              <p className="text-xs text-[#6e6e73]">
                AI Engines, telemetry, and isolation settings.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#86868b] hover:text-[#1d1d1f] rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Engine Settings */}
        <div className="space-y-3 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-[#1d1d1f] block">
              Default Generation Engine
            </label>
            <select
              value={activeModel}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-3 py-2 bg-[#f5f5f7] border border-black/[0.06] rounded-xl text-xs font-medium text-[#1d1d1f] focus:outline-none focus:border-[#0071e3]"
            >
              <optgroup label="OpenAI Image Generation (Ultra HD)">
                <option value="openai/gpt-image-1.5">
                  OpenAI GPT-Image 1.5 (Ultra HD)
                </option>
                <option value="openai/gpt-image-1">
                  OpenAI GPT-Image 1 (Flagship Photorealism)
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
                  Nebius Flux Schnell
                </option>
              </optgroup>
            </select>
          </div>

          {/* System Status Indicators */}
          <div className="space-y-2 pt-2 border-t border-black/[0.04]">
            <span className="text-[10px] font-semibold text-[#86868b] uppercase tracking-wider block">
              Connected Services
            </span>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between p-2.5 bg-[#f5f5f7] rounded-xl">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium text-[#1d1d1f]">OpenAI API Key</span>
                </div>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 font-medium">
                  Active
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-[#f5f5f7] rounded-xl">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-[#0071e3]" />
                  <span className="font-medium text-[#1d1d1f]">Local Ollama LLM</span>
                </div>
                <span className="text-[10px] text-[#0071e3] bg-[#0071e3]/10 px-2 py-0.5 rounded-full font-medium">
                  localhost:11434
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-[#f5f5f7] rounded-xl">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#86868b]" />
                  <span className="font-medium text-[#1d1d1f]">Local Disk Storage</span>
                </div>
                <span className="text-[10px] text-[#86868b] font-mono">
                  ./storage/
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2 border-t border-black/[0.04]">
          <Button variant="primary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </GlassPanel>
    </div>
  );
}
