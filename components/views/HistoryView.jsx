'use client';

import React, { useState } from 'react';
import {
  Search,
  Download,
  Trash2,
  Heart,
  Layers,
  Sparkles,
  Maximize2,
} from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';

export function HistoryView({
  generations = [],
  activeId,
  onSelect,
  onDelete,
  favorites = [],
  onToggleFavorite,
  isLoading = false,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModel, setFilterModel] = useState('ALL');

  // Filter for completed images with valid URLs
  const completedGens = generations.filter((item) => item.image_url);

  const filtered = completedGens.filter((item) => {
    if (filterModel !== 'ALL' && !item.model.toLowerCase().includes(filterModel.toLowerCase())) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.prompt.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-black/[0.04]">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#1d1d1f]">
            Creation History
          </h2>
          <p className="text-xs text-[#6e6e73]">
            {filtered.length} generated visual assets and lineage iterations.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#86868b]" />
            <input
              type="text"
              placeholder="Search prompts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-black/[0.06] rounded-xl text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none focus:border-[#0071e3] shadow-2xs"
            />
          </div>

          <select
            value={filterModel}
            onChange={(e) => setFilterModel(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-black/[0.06] rounded-xl text-[#1d1d1f] focus:outline-none focus:border-[#0071e3] shadow-2xs"
          >
            <option value="ALL">All Models</option>
            <option value="openai">OpenAI GPT-Image</option>
            <option value="flux">Flux Diffusion</option>
          </select>
        </div>
      </div>

      {/* Visual Image Grid */}
      {isLoading ? (
        <div className="py-24 text-center text-xs text-[#86868b]">
          Loading history...
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-24 text-center text-xs text-[#86868b] space-y-2">
          <p>No creations found matching your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((item) => {
            const isActive = activeId === item.id;
            const isFav = favorites.includes(item.id);

            return (
              <div
                key={item.id}
                onClick={() => onSelect(item)}
                className={`group relative rounded-2xl overflow-hidden cursor-pointer transition-all bg-white border ${
                  isActive
                    ? 'border-[#0071e3] ring-2 ring-[#0071e3]/20 shadow-md scale-[1.01]'
                    : 'border-black/[0.06] hover:border-black/[0.15] hover:shadow-md'
                }`}
              >
                {/* Artwork Viewport */}
                <div className="aspect-square relative bg-[#f5f5f7] flex items-center justify-center overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image_url}
                    alt={item.prompt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Top-right Actions on Hover */}
                  <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {/* Favorite */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite && onToggleFavorite(item.id);
                      }}
                      className="p-1.5 bg-white/90 backdrop-blur-xs text-[#1d1d1f] hover:text-red-500 rounded-lg shadow-2xs transition-colors"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isFav ? 'fill-red-500 text-red-500' : ''
                        }`}
                      />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete && onDelete(item.id, e);
                      }}
                      className="p-1.5 bg-white/90 backdrop-blur-xs text-[#86868b] hover:text-red-600 rounded-lg shadow-2xs transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Version Pill */}
                  {item.version && item.version > 1 && (
                    <span className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-black/60 backdrop-blur-xs text-white text-[9px] font-medium rounded">
                      v{item.version}.0
                    </span>
                  )}

                  {/* Hover Overlay with Prompt */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end text-white">
                    <p className="text-[11px] leading-snug line-clamp-3 font-medium">
                      {item.prompt}
                    </p>
                    <div className="flex items-center justify-between text-[9px] text-white/80 pt-1.5">
                      <span>{new Date(item.created_at).toLocaleDateString()}</span>
                      <span>{item.model.replace('openai/', '').split('/').pop()}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
