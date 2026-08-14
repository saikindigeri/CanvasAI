'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  Filter,
  LayoutGrid,
  Plus,
  MoreHorizontal,
  ArrowRight,
  Check,
  FolderKanban,
  Box,
  Megaphone,
  Building,
  Car,
  Share2,
  ShoppingBag,
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

const CATEGORIES = [
  { id: 'product', label: 'Product Design', icon: Box },
  { id: 'marketing', label: 'Marketing', icon: Megaphone },
  { id: 'architecture', label: 'Architecture', icon: Building },
  { id: 'automotive', label: 'Automotive', icon: Car },
  { id: 'social', label: 'Social Media', icon: Share2 },
  { id: 'ecommerce', label: 'E-commerce', icon: ShoppingBag },
];

export function StudioBottomOverview({
  generations = [],
  onSelectGeneration,
  onOpenStudio,
  onSelectPrompt,
}) {
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredGenerations = generations.filter((g) =>
    g.prompt.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 select-none">
      {/* 1. Left Card: Landing Hero Showcase Preview (~35% • lg:col-span-4) */}
      <div className="lg:col-span-4 bg-white rounded-3xl border border-[#e5e7eb] p-5 space-y-4 shadow-sm flex flex-col justify-between">
        {/* Mini Header */}
        <div className="flex items-center justify-between text-[11px] pb-2 border-b border-[#e5e7eb]">
          <div className="flex items-center gap-1.5 font-bold text-[#0f172a]">
            <div className="w-4 h-4 rounded-md bg-[#5850ec] text-white flex items-center justify-center text-[9px]">
              C
            </div>
            <span>CanvasAI</span>
          </div>

          <div className="flex items-center gap-2 text-[#64748b]">
            <span>Product</span>
            <span>Features</span>
            <span>Pricing ▾</span>
          </div>

          <button
            onClick={onOpenStudio}
            className="px-2 py-0.5 bg-[#5850ec] text-white font-semibold rounded-lg text-[10px]"
          >
            Start creating
          </button>
        </div>

        {/* Hero Copy */}
        <div className="space-y-2">
          <span className="inline-block px-2 py-0.5 bg-[#eef2ff] text-[#5850ec] text-[9px] font-bold rounded-full uppercase tracking-wider">
            AI IMAGE CREATION PLATFORM
          </span>

          <h2 className="text-xl font-bold tracking-tight text-[#0f172a] leading-tight">
            Turn ideas into <span className="text-[#5850ec]">stunning visuals.</span>
          </h2>

          <p className="text-[11px] text-[#64748b] leading-relaxed">
            Generate, refine and transform images with an AI-powered creative workflow designed for speed, quality and control.
          </p>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={onOpenStudio}
              className="px-3.5 py-1.5 bg-[#5850ec] hover:bg-[#4f46e5] text-white font-semibold rounded-xl text-xs shadow-sm transition-all"
            >
              Start creating
            </button>
            <button
              onClick={onOpenStudio}
              className="px-3 py-1.5 bg-[#f8f9fc] hover:bg-[#f1f3f9] text-[#0f172a] font-medium border border-[#e5e7eb] rounded-xl text-xs transition-colors"
            >
              Explore examples
            </button>
          </div>
        </div>

        {/* Hero Artwork Card with AI Score Badge */}
        <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#f8f9fc] border border-[#e5e7eb]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80"
            alt="Hero showcase"
            className="w-full h-full object-cover"
          />

          <div className="absolute bottom-2 right-2 px-2.5 py-1 bg-white/90 backdrop-blur-md rounded-xl border border-black/[0.06] text-[10px] font-bold text-[#0f172a] shadow-sm">
            AI Score: <span className="text-[#5850ec]">94</span>/100
          </div>
        </div>

        {/* Category Pills Strip */}
        <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[#e5e7eb]">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  onSelectPrompt && onSelectPrompt(`Commercial high-end photography for ${cat.label.toLowerCase()}`);
                  toast.info(`Filtered by ${cat.label}`);
                }}
                className="flex items-center justify-center gap-1 py-1.5 px-1 bg-[#f8f9fc] hover:bg-[#eef2ff] hover:text-[#5850ec] rounded-xl text-[10px] font-medium text-[#64748b] transition-colors truncate"
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span className="truncate">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Center Card: All Generations Gallery (~45% • lg:col-span-5) */}
      <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e5e7eb] p-5 space-y-4 shadow-sm flex flex-col justify-between">
        {/* Header & Controls */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#e5e7eb]">
          <div className="flex items-center gap-1 font-bold text-xs text-[#0f172a]">
            <span>All Generations</span>
            <span className="text-[#94a3b8]">▾</span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Search */}
            <div className="relative">
              <Search className="w-3 h-3 text-[#94a3b8] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="pl-7 pr-2 py-1 bg-[#f8f9fc] border border-[#e5e7eb] rounded-xl text-[11px] text-[#0f172a] focus:outline-none w-28 focus:w-36 transition-all"
              />
            </div>

            <button className="p-1.5 bg-[#f8f9fc] border border-[#e5e7eb] rounded-xl text-[#64748b] hover:text-[#0f172a]">
              <Filter className="w-3 h-3" />
            </button>
            <button className="p-1.5 bg-[#f8f9fc] border border-[#e5e7eb] rounded-xl text-[#5850ec]">
              <LayoutGrid className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* 6-Card Visual Matrix */}
        <div className="grid grid-cols-3 gap-2.5 flex-1 min-h-[300px]">
          {filteredGenerations.slice(0, 6).map((item, idx) => (
            <div
              key={item.id || idx}
              onClick={() => onSelectGeneration && onSelectGeneration(item)}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-[#f8f9fc] border border-[#e5e7eb] hover:border-[#5850ec] cursor-pointer transition-all shadow-2xs hover:shadow-md"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image_url}
                alt={item.prompt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />

              {idx === 0 && (
                <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#5850ec] text-white rounded-full flex items-center justify-center shadow-xs">
                  <Check className="w-2.5 h-2.5" />
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2 flex items-end">
                <p className="text-[9px] text-white font-medium line-clamp-2 italic">
                  {item.prompt}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Right Card: Projects Manager (~20% • lg:col-span-3) */}
      <div className="lg:col-span-3 bg-white rounded-3xl border border-[#e5e7eb] p-5 space-y-4 shadow-sm flex flex-col justify-between">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-[#e5e7eb]">
          <h3 className="text-xs font-bold text-[#0f172a]">Projects</h3>
          <button
            onClick={() => toast.success('New Project modal opened')}
            className="flex items-center gap-1 px-2 py-1 bg-[#5850ec] text-white font-semibold text-[10px] rounded-lg shadow-2xs"
          >
            <Plus className="w-3 h-3" />
            <span>New Project</span>
          </button>
        </div>

        {/* Project Folders List */}
        <div className="space-y-3 flex-1 overflow-y-auto no-scrollbar">
          {[
            { name: 'Automotive Campaign', count: '24 Images' },
            { name: 'Product Launch', count: '18 Images' },
            { name: 'Instagram Campaign', count: '32 Images' },
            { name: 'Architecture Visuals', count: '16 Images' },
          ].map((proj, idx) => (
            <div
              key={idx}
              className="p-2.5 bg-[#f8f9fc] rounded-2xl border border-[#e5e7eb] hover:border-[#cbd5e1] transition-all space-y-2 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-[#0f172a]">{proj.name}</h4>
                  <p className="text-[10px] text-[#94a3b8]">{proj.count}</p>
                </div>
                <MoreHorizontal className="w-3.5 h-3.5 text-[#94a3b8]" />
              </div>

              {/* 3 Thumbnail Trios */}
              <div className="grid grid-cols-3 gap-1">
                {generations.slice(idx * 2, idx * 2 + 3).map((item, i) => (
                  <div key={i} className="aspect-square rounded-lg overflow-hidden bg-white border border-black/[0.04]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image_url}
                      alt="Project asset"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
