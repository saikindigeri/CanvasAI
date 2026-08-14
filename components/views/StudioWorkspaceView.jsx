'use client';

import React, { useState } from 'react';
import { StudioPromptCard } from '@/components/studio/StudioPromptCard';
import { StudioCanvasCenter } from '@/components/studio/StudioCanvasCenter';
import { StudioVersionsRight } from '@/components/studio/StudioVersionsRight';
import { ImageEditorDialog } from '@/components/studio/ImageEditorDialog';
import { VersionHistoryBar } from '@/components/studio/VersionHistoryBar';
import { ProjectAssignModal } from '@/components/studio/ProjectAssignModal';
import { Sparkles, Clock, ChevronRight } from 'lucide-react';

export function StudioWorkspaceView({
  prompt,
  setPrompt,
  model,
  setModel,
  aspectRatio,
  setAspectRatio,
  referenceUrl,
  setReferenceUrl,
  referenceStrength,
  setReferenceStrength,
  candidateCount,
  setCandidateCount,
  activeGeneration,
  candidates = [],
  onSelectCandidate,
  parentGeneration,
  history = [],
  status,
  statusText,
  elapsedSeconds,
  errorMessage,
  lineage = [],
  isEditorOpen,
  setIsEditorOpen,
  isCompareOpen,
  setIsCompareOpen,
  isFavorite,
  onToggleFavorite,
  onGenerate,
  onGenerateEdit,
  onVariation,
  onDownload,
  onRegenerate,
  onDelete,
  onSelectVersion,
}) {
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  return (
    <div className="w-full max-w-[1600px] mx-auto p-4 sm:p-6 space-y-6 animate-in fade-in duration-200">
      {/* 1. Main Studio 3-Column Suite */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Column 1: Prompt & Creation Controls */}
        <div className="lg:col-span-4 xl:col-span-3">
          <StudioPromptCard
            prompt={prompt}
            setPrompt={setPrompt}
            model={model}
            setModel={setModel}
            aspectRatio={aspectRatio}
            setAspectRatio={setAspectRatio}
            referenceUrl={referenceUrl}
            setReferenceUrl={setReferenceUrl}
            referenceStrength={referenceStrength}
            setReferenceStrength={setReferenceStrength}
            candidateCount={candidateCount}
            setCandidateCount={setCandidateCount}
            isGenerating={status === 'GENERATING'}
            onGenerate={onGenerate}
            statusText={statusText}
          />
        </div>

        {/* Column 2: Center Hero Artwork Viewport */}
        <div className="lg:col-span-5 xl:col-span-6 flex flex-col">
          <StudioCanvasCenter
            generation={activeGeneration}
            candidates={candidates}
            onSelectCandidate={onSelectCandidate}
            parentGeneration={parentGeneration}
            status={status}
            statusText={statusText}
            elapsedSeconds={elapsedSeconds}
            errorMessage={errorMessage}
            onDownload={onDownload}
            onRegenerate={onRegenerate}
            onDelete={onDelete}
            onEdit={() => setIsEditorOpen(true)}
            onVariation={onVariation}
            onAddToProject={() => setIsProjectModalOpen(true)}
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
            hasLineage={lineage.length > 1}
          />
        </div>

        {/* Column 3: Versions Timeline */}
        <div className="lg:col-span-3 xl:col-span-3">
          <StudioVersionsRight
            lineage={lineage}
            activeId={activeGeneration?.id}
            onSelectVersion={onSelectVersion}
            onOpenCompare={() => setIsCompareOpen(true)}
          />
        </div>
      </div>

      {/* 2. Sleek Recent Creations Filmstrip */}
      {history && history.length > 0 && (
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-black/[0.06] p-4 sm:p-5 space-y-3 shadow-sm select-none">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-tight text-[#0f172a]">
                Recent Generations
              </span>
              <span className="text-[10px] text-[#94a3b8] font-mono px-1.5 py-0.5 bg-[#f8f9fc] rounded-md border border-black/[0.04]">
                {history.length}
              </span>
            </div>
            <span className="text-[11px] text-[#94a3b8]">
              Click any creation to inspect or refine
            </span>
          </div>

          {/* Clean Horizontal Scroll Strip */}
          <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
            {history.slice(0, 12).map((item) => {
              const isSelected = item.id === activeGeneration?.id;
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectVersion && onSelectVersion(item)}
                  className={`group relative shrink-0 w-24 h-24 rounded-xl overflow-hidden border cursor-pointer transition-all ${
                    isSelected
                      ? 'ring-2 ring-[#5850ec] border-[#5850ec] shadow-xs'
                      : 'border-black/[0.06] hover:border-black/[0.15] opacity-85 hover:opacity-100'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image_url}
                    alt={item.prompt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-1.5 flex items-end">
                    <p className="text-[8px] text-white font-medium line-clamp-1">
                      {item.prompt}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modals */}
      <ImageEditorDialog
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        parentGeneration={activeGeneration}
        onGenerateEdit={onGenerateEdit}
        isGenerating={status === 'GENERATING'}
      />

      <VersionHistoryBar
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        lineage={lineage}
        activeId={activeGeneration?.id}
        onSelectVersion={(item) => {
          onSelectVersion(item);
          setIsCompareOpen(false);
        }}
      />

      <ProjectAssignModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        generation={activeGeneration}
      />
    </div>
  );
}
