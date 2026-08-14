'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import {
  Download,
  Wand2,
  Layers,
  Heart,
  Trash2,
  RotateCw,
  Eye,
  Sparkles,
  FolderPlus,
} from 'lucide-react';

// Floating action toolbar for the active image
export function FloatingToolbar({
  onEdit,
  onCompare,
  isCompareActive = false,
  onZoom,
  onVariation,
  onAddToProject,
  onDownload,
  onRegenerate,
  onToggleFavorite,
  isFavorite = false,
  onDelete,
  hasLineage = false,
  className,
}) {
  return (
    <div
      className={cn(
        'glass-floating inline-flex items-center gap-1 p-1.5 rounded-2xl animate-image-reveal shadow-lg flex-wrap justify-center',
        className
      )}
    >
      {/* Edit Image */}
      {onEdit && (
        <button
          onClick={onEdit}
          title="Edit image"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0071e3] hover:bg-[#0071e3]/10 rounded-xl transition-colors"
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>Edit</span>
        </button>
      )}

      {/* Variation */}
      {onVariation && (
        <button
          onClick={onVariation}
          title="Generate variation"
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#1d1d1f] hover:bg-black/[0.04] rounded-xl transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#0071e3]" />
          <span>Variation</span>
        </button>
      )}

      {/* Compare */}
      {hasLineage && onCompare && (
        <button
          onClick={onCompare}
          title="Compare with previous version"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-xl transition-colors ${
            isCompareActive
              ? 'bg-[#0071e3] text-white shadow-2xs'
              : 'text-[#1d1d1f] hover:bg-black/[0.04]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Compare</span>
        </button>
      )}

      {/* Zoom */}
      {onZoom && (
        <button
          onClick={onZoom}
          title="Zoom image"
          className="p-2 text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-black/[0.04] rounded-xl transition-colors"
        >
          <Eye className="w-4 h-4" />
        </button>
      )}

      {/* Add to Project */}
      {onAddToProject && (
        <button
          onClick={onAddToProject}
          title="Add to project"
          className="p-2 text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-black/[0.04] rounded-xl transition-colors"
        >
          <FolderPlus className="w-4 h-4" />
        </button>
      )}

      {/* Download */}
      {onDownload && (
        <button
          onClick={onDownload}
          title="Download image"
          className="p-2 text-[#1d1d1f] hover:bg-black/[0.04] rounded-xl transition-colors"
        >
          <Download className="w-4 h-4" />
        </button>
      )}

      {/* Regenerate */}
      {onRegenerate && (
        <button
          onClick={onRegenerate}
          title="Regenerate"
          className="p-2 text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-black/[0.04] rounded-xl transition-colors"
        >
          <RotateCw className="w-4 h-4" />
        </button>
      )}

      {/* Favorite Toggle */}
      {onToggleFavorite && (
        <button
          onClick={onToggleFavorite}
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          className={`p-2 rounded-xl transition-colors ${
            isFavorite
              ? 'text-red-500 bg-red-50'
              : 'text-[#6e6e73] hover:text-red-500 hover:bg-black/[0.04]'
          }`}
        >
          <Heart
            className={`w-4 h-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`}
          />
        </button>
      )}

      {/* Delete */}
      {onDelete && (
        <button
          onClick={onDelete}
          title="Delete generation"
          className="p-2 text-[#86868b] hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
