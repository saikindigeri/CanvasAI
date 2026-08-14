'use client';

import React from 'react';
import { Heart, Trash2, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function FavoritesView({
  generations = [],
  favorites = [],
  onSelect,
  onToggleFavorite,
  onSwitchToCreate,
}) {
  const favoriteItems = generations.filter((item) => favorites.includes(item.id));

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-black/[0.04]">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#1d1d1f]">
            Starred Favorites
          </h2>
          <p className="text-xs text-[#6e6e73]">
            {favoriteItems.length} starred {favoriteItems.length === 1 ? 'artwork' : 'artworks'}.
          </p>
        </div>
      </div>

      {/* Empty State */}
      {favoriteItems.length === 0 ? (
        <div className="py-24 text-center max-w-sm mx-auto space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-[#1d1d1f]">
            No favorites yet
          </h3>
          <p className="text-xs text-[#6e6e73]">
            Click the heart icon on any generated artwork to save it to your curated collection.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={onSwitchToCreate}
            className="mt-2"
          >
            Create Image
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {favoriteItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelect(item)}
              className="group relative rounded-2xl overflow-hidden cursor-pointer bg-white border border-black/[0.06] hover:border-black/[0.15] hover:shadow-md transition-all"
            >
              <div className="aspect-square relative bg-[#f5f5f7] overflow-hidden">
                {item.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image_url}
                    alt={item.prompt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                {/* Remove Favorite Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(item.id);
                  }}
                  className="absolute top-2 right-2 p-1.5 bg-white/90 text-red-500 rounded-lg shadow-2xs hover:bg-white"
                >
                  <Heart className="w-3.5 h-3.5 fill-red-500" />
                </button>
              </div>

              <div className="p-3">
                <p className="text-xs text-[#1d1d1f] font-medium line-clamp-2">
                  {item.prompt}
                </p>
                <span className="text-[10px] text-[#86868b] mt-1 block">
                  {item.model.replace('openai/', '').split('/').pop()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
