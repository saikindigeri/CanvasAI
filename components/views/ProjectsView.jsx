'use client';

import React, { useState } from 'react';
import { FolderKanban, Plus, Image as ImageIcon, Sparkles } from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';

const DEFAULT_PROJECTS = [
  {
    id: 'proj_automotive',
    title: 'Automotive & Commercial',
    description: 'Motorcycle & luxury automotive advertising concepts.',
    tag: 'Automotive',
    coverImage: '/storage/openai_gpt_1786609671403_4853b503620f.png',
  },
  {
    id: 'proj_products',
    title: 'Product Studio Launch',
    description: 'Matte black cosmetics, perfumes, and luxury packaging.',
    tag: 'Product',
    coverImage: '/storage/openai_gpt_1786609087771_738d44bd134f.png',
  },
  {
    id: 'proj_architecture',
    title: 'Architectural Spaces',
    description: 'Concrete minimalist villas and twilight environments.',
    tag: 'Architecture',
    coverImage: '/storage/canvas_free_1786603697815_23156647bb10.jpg',
  },
];

export function ProjectsView({
  generations = [],
  onSelectGeneration,
  onSwitchToCreate,
}) {
  const [selectedTag, setSelectedTag] = useState('ALL');

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-black/[0.04]">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#1d1d1f]">
            Creative Projects
          </h2>
          <p className="text-xs text-[#6e6e73]">
            Curate and group your generated imagery into campaign collections.
          </p>
        </div>
      </div>

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {DEFAULT_PROJECTS.map((proj) => {
          // Count related generations
          const matchedGens = generations.filter((g) =>
            proj.tag === 'Automotive'
              ? g.prompt.toLowerCase().includes('motorcycle') ||
                g.prompt.toLowerCase().includes('car') ||
                g.prompt.toLowerCase().includes('pulsar')
              : proj.tag === 'Product'
              ? g.prompt.toLowerCase().includes('perfume') ||
                g.prompt.toLowerCase().includes('bottle')
              : g.prompt.toLowerCase().includes('villa') ||
                g.prompt.toLowerCase().includes('architecture') ||
                g.prompt.toLowerCase().includes('helmet')
          );

          const count = matchedGens.length || 1;
          const cover = matchedGens[0]?.image_url || proj.coverImage;

          return (
            <div
              key={proj.id}
              onClick={() => {
                if (matchedGens[0]) {
                  onSelectGeneration(matchedGens[0]);
                }
              }}
              className="group rounded-3xl overflow-hidden bg-white border border-black/[0.06] hover:border-black/[0.15] hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col"
            >
              {/* Image Cover */}
              <div className="h-52 relative bg-[#f5f5f7] overflow-hidden">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cover}
                    alt={proj.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#86868b]">
                    <ImageIcon className="w-8 h-8 opacity-40" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                <div className="absolute bottom-3 left-3 text-white">
                  <span className="text-[11px] font-mono px-2 py-0.5 bg-black/40 backdrop-blur-xs rounded-full">
                    {count} {count === 1 ? 'asset' : 'assets'}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 space-y-1">
                <h3 className="font-semibold text-sm text-[#1d1d1f]">
                  {proj.title}
                </h3>
                <p className="text-xs text-[#6e6e73] line-clamp-2">
                  {proj.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
