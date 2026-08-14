'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Search,
  Sliders,
  Copy,
  Download,
  Eye,
  Layers,
  Heart,
  Settings,
  History,
  FolderKanban,
  Globe,
  Cpu,
  ArrowRight,
  X,
} from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';

export function CommandPalette({
  isOpen,
  onClose,
  onNewPrompt,
  onImprovePrompt,
  onCopyPrompt,
  onDeepZoom,
  onToggleCompare,
  onDownload,
  onToggleFavorite,
  onEdit,
  onSwitchModel,
  onNavigate,
  onOpenSettings,
  isFavorite = false,
  hasActiveImage = false,
  hasLineage = false,
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Build command list based on current context
  const commands = [
    {
      id: 'new_prompt',
      group: 'Creation',
      title: 'Focus Prompt Composer',
      desc: 'Start typing a new visual idea',
      icon: Sparkles,
      action: onNewPrompt,
    },
    {
      id: 'improve_prompt',
      group: 'Creation',
      title: 'Improve Prompt with AI',
      desc: 'Enhance current prompt using local Ollama model',
      icon: Sparkles,
      action: onImprovePrompt,
    },
    ...(hasActiveImage
      ? [
          {
            id: 'copy_params',
            group: 'Artwork',
            title: 'Copy Prompt & Parameters',
            desc: 'Copy structured prompt, model, resolution, and seed',
            icon: Copy,
            action: onCopyPrompt,
          },
          {
            id: 'deep_zoom',
            group: 'Artwork',
            title: 'Deep Zoom & Pan Inspection',
            desc: 'Inspect full-resolution textures up to 400%',
            icon: Eye,
            action: onDeepZoom,
          },
          ...(hasLineage
            ? [
                {
                  id: 'toggle_compare',
                  group: 'Artwork',
                  title: 'Toggle Before/After Comparison',
                  desc: 'Split slider between original and edited version',
                  icon: Sliders,
                  action: onToggleCompare,
                },
              ]
            : []),
          {
            id: 'edit_artwork',
            group: 'Artwork',
            title: 'Create Non-Destructive Edit (Next Version)',
            desc: 'Synthesize subject or lighting changes',
            icon: Layers,
            action: onEdit,
          },
          {
            id: 'download',
            group: 'Artwork',
            title: 'Download Full-Resolution PNG',
            desc: 'Save image to disk',
            icon: Download,
            action: onDownload,
          },
          {
            id: 'fav',
            group: 'Artwork',
            title: isFavorite ? 'Remove from Favorites' : 'Add to Starred Favorites',
            desc: 'Save to your curated showcase collection',
            icon: Heart,
            action: onToggleFavorite,
          },
        ]
      : []),
    {
      id: 'model_openai',
      group: 'Engines',
      title: 'Switch to OpenAI GPT-Image 1.5',
      desc: 'Ultra-HD photo synthesis engine',
      icon: Cpu,
      action: () => onSwitchModel('openai/gpt-image-1.5'),
    },
    {
      id: 'model_nebius',
      group: 'Engines',
      title: 'Switch to Nebius Flux Dev',
      desc: 'High-fidelity diffusion synthesis',
      icon: Cpu,
      action: () => onSwitchModel('black-forest-labs/flux-dev'),
    },
    {
      id: 'model_free',
      group: 'Engines',
      title: 'Switch to Flux Free Tier',
      desc: 'Zero-cost fast diffusion engine',
      icon: Cpu,
      action: () => onSwitchModel('flux-free'),
    },
    {
      id: 'nav_history',
      group: 'Navigation',
      title: 'Go to History Gallery',
      desc: 'View all generated artworks',
      icon: History,
      action: () => onNavigate('history'),
    },
    {
      id: 'nav_projects',
      group: 'Navigation',
      title: 'Go to Campaign Projects',
      desc: 'View project folders & collections',
      icon: FolderKanban,
      action: () => onNavigate('projects'),
    },
    {
      id: 'nav_favs',
      group: 'Navigation',
      title: 'Go to Favorites',
      desc: 'View starred artworks',
      icon: Heart,
      action: () => onNavigate('favorites'),
    },
    {
      id: 'nav_settings',
      group: 'Navigation',
      title: 'Open Studio Settings & Keys',
      desc: 'Configure API keys & local models',
      icon: Settings,
      action: onOpenSettings,
    },
    {
      id: 'nav_landing',
      group: 'Navigation',
      title: 'Public Overview & Showcase',
      desc: 'Switch to the public landing page',
      icon: Globe,
      action: () => onNavigate('landing'),
    },
  ];

  // Filter commands by query
  const filtered = commands.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.desc.toLowerCase().includes(query.toLowerCase()) ||
      c.group.toLowerCase().includes(query.toLowerCase())
  );

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % (filtered.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        filtered[selectedIndex].action();
        onClose();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-start justify-center pt-20 sm:pt-28 p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-black/[0.08] overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-black/[0.06]">
          <Search className="w-4 h-4 text-[#86868b] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command or search actions..."
            className="flex-1 bg-transparent text-sm text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none"
          />
          <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#f5f5f7] border border-black/[0.04] text-[#86868b] rounded">
            ESC
          </span>
        </div>

        {/* Command List */}
        <div className="max-h-[340px] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#86868b]">
              No matching commands found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors text-left ${
                    isSelected
                      ? 'bg-[#0071e3] text-white'
                      : 'text-[#1d1d1f] hover:bg-[#f5f5f7]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-[#f5f5f7] text-[#6e6e73]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium truncate">{item.title}</div>
                      <div
                        className={`text-[10px] truncate ${
                          isSelected ? 'text-white/80' : 'text-[#86868b]'
                        }`}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] uppercase font-mono px-1.5 py-0.5 rounded shrink-0 ml-2 ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-[#f5f5f7] text-[#86868b]'
                    }`}
                  >
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 bg-[#fbfbfd] border-t border-black/[0.04] flex items-center justify-between text-[11px] text-[#86868b]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
          </div>
          <span>CanvasAI Command Bar</span>
        </div>
      </div>
    </div>
  );
}
