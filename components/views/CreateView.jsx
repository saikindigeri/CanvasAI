'use client';

import React, { useState } from 'react';
import { CanvasStudioViewport } from '@/components/studio/CanvasStudioViewport';
import { HistoryFilmstrip } from '@/components/studio/HistoryFilmstrip';
import { FloatingPromptDock } from '@/components/studio/FloatingPromptDock';
import { ImageEditorDialog } from '@/components/studio/ImageEditorDialog';
import { VersionHistoryBar } from '@/components/studio/VersionHistoryBar';
import { ProjectAssignModal } from '@/components/studio/ProjectAssignModal';

/**
 * CreateView — Floating Dock Studio (Midjourney / Apple Freeform Style)
 * --------------------------------------------------------------------
 * - Expansive edge-to-edge canvas with centered hero artwork
 * - Bottom thumbnail filmstrip for rapid creation switching
 * - Translucent floating prompt dock with style chips & quick settings
 */
export function CreateView({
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
  lineage,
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
  onNewCreation,
}) {
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-between relative min-h-screen">
      {/* 1. Expansive Hero Canvas Viewport */}
      <CanvasStudioViewport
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
        onSelectPrompt={(p) => setPrompt(p)}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        hasLineage={lineage.length > 1}
      />

      {/* 2. Bottom History Filmstrip Carousel (Above Dock) */}
      <HistoryFilmstrip
        generations={history}
        activeId={activeGeneration?.id}
        onSelectGeneration={onSelectVersion}
        onNewCreation={onNewCreation}
      />

      {/* 3. Floating Liquid Glass Prompt Dock */}
      <FloatingPromptDock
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

      {/* Modals & Dialogs */}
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
