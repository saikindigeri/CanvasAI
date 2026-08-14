'use client';

import React, { useState } from 'react';
import { StudioPromptCard } from '@/components/studio/StudioPromptCard';
import { StudioCanvasCenter } from '@/components/studio/StudioCanvasCenter';
import { StudioVersionsRight } from '@/components/studio/StudioVersionsRight';
import { StudioBottomOverview } from '@/components/studio/StudioBottomOverview';
import { ImageEditorDialog } from '@/components/studio/ImageEditorDialog';
import { VersionHistoryBar } from '@/components/studio/VersionHistoryBar';
import { ProjectAssignModal } from '@/components/studio/ProjectAssignModal';

/**
 * StudioWorkspaceView
 * -------------------
 * Matches the reference mockup layout:
 * - Top 3-Column Suite: Prompt Controls (Left ~28%) + Hero Canvas (Center ~48%) + Versions Timeline (Right ~24%)
 * - Bottom Overview: Landing Hero Card + All Generations Grid + Projects Manager
 */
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
    <div className="w-full max-w-[1720px] mx-auto p-4 sm:p-6 space-y-6 animate-in fade-in duration-200">
      {/* 1. Main Studio 3-Column Suite */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Column 1: Prompt & Creation Controls (~28% • lg:col-span-3 xl:col-span-3) */}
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

        {/* Column 2: Center Hero Artwork Viewport (~48% • lg:col-span-5 xl:col-span-6) */}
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

        {/* Column 3: Versions Timeline (~24% • lg:col-span-3 xl:col-span-3) */}
        <div className="lg:col-span-3 xl:col-span-3">
          <StudioVersionsRight
            lineage={lineage}
            activeId={activeGeneration?.id}
            onSelectVersion={onSelectVersion}
            onOpenCompare={() => setIsCompareOpen(true)}
          />
        </div>
      </div>

      {/* 2. Integrated Bottom Showcase & Collections Section */}
      <StudioBottomOverview
        generations={history}
        onSelectGeneration={onSelectVersion}
        onOpenStudio={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onSelectPrompt={(p) => {
          setPrompt(p);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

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
