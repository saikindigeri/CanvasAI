'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { StudioWorkspaceView } from '@/components/views/StudioWorkspaceView';
import { HistoryView } from '@/components/views/HistoryView';
import { ProjectsView } from '@/components/views/ProjectsView';
import { FavoritesView } from '@/components/views/FavoritesView';
import { SettingsView } from '@/components/views/SettingsView';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { useToast } from '@/components/ui/Toast';

const ASPECT_MAP = {
  '1:1': { width: 1024, height: 1024 },
  '16:9': { width: 1536, height: 1024 },
  '9:16': { width: 1024, height: 1536 },
};

export default function CanvasAIApp() {
  const toast = useToast();

  // Navigation View State: 'create' | 'studio' | 'history' | 'projects' | 'favorites'
  const [activeView, setActiveView] = useState('create');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Creative Prompt and Settings State
  const [prompt, setPrompt] = useState(
    'A black sports car driving on a coastal highway at sunset, cinematic lighting, professional automotive photography.'
  );
  const [model, setModel] = useState('openai/gpt-image-1.5');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [referenceUrl, setReferenceUrl] = useState('/api/storage/openai_gpt_1786609671403_4853b503620f.png');
  const [referenceStrength, setReferenceStrength] = useState(70);
  const [candidateCount, setCandidateCount] = useState(1);

  // Active Generation & Canvas State
  const [activeGeneration, setActiveGeneration] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [status, setStatus] = useState('IDLE');
  const [statusText, setStatusText] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState(null);

  // History & Collections State
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);

  // Version Lineage & Editing State
  const [lineage, setLineage] = useState([]);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const timerRef = useRef(null);

  // Global ⌘K / Ctrl+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Load favorites from local storage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('canvasai_favorites');
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch {
      // LocalStorage access not available
    }
  }, []);

  const toggleFavorite = (id) => {
    setFavorites((prev) => {
      const isFav = prev.includes(id);
      const updated = isFav
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem('canvasai_favorites', JSON.stringify(updated));
      } catch {
        // LocalStorage save error
      }
      toast.info(isFav ? 'Removed from favorites' : 'Saved to favorites');
      return updated;
    });
  };

  // Fetch generation history from backend
  const fetchHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      const res = await fetch('/api/generations?limit=50');
      if (res.ok) {
        const data = await res.json();
        const list = data.generations || [];
        setHistory(list);
        setActiveGeneration((current) => {
          if (!current && list.length > 0) {
            const completed = list.find((g) => g.status === 'COMPLETED') || list[0];
            return completed;
          }
          return current;
        });
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  // Fetch version lineage tree for the active generation
  const fetchLineage = useCallback(async (id) => {
    if (!id) {
      setLineage([]);
      return;
    }
    try {
      const res = await fetch(`/api/generations/${id}/lineage`);
      if (res.ok) {
        const data = await res.json();
        setLineage(data.lineage || []);
      }
    } catch (err) {
      console.error('Failed to fetch lineage:', err);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [fetchHistory]);

  useEffect(() => {
    if (activeGeneration?.id) {
      fetchLineage(activeGeneration.id);
    } else {
      setLineage([]);
    }
  }, [activeGeneration?.id, fetchLineage]);

  // Find parent generation for Before/After split comparison
  const parentGeneration = activeGeneration?.parent_id
    ? history.find((h) => h.id === activeGeneration.parent_id) || lineage[0]
    : lineage.length > 1 && lineage[0].id !== activeGeneration?.id
    ? lineage[0]
    : null;

  // Main Image Generation Handler
  const handleGenerate = async () => {
    if (!prompt.trim() || status === 'GENERATING') return;

    setStatus('GENERATING');
    setStatusText(
      candidateCount > 1
        ? `Synthesizing ${candidateCount} candidates in parallel...`
        : 'Synthesizing artwork with AI...'
    );
    setErrorMessage(null);
    setElapsedSeconds(0);
    setCandidates([]);

    const startTime = Date.now();
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setElapsedSeconds((Date.now() - startTime) / 1000);
    }, 100);

    const dims = ASPECT_MAP[aspectRatio] || { width: 1536, height: 1024 };

    try {
      const requests = Array.from({ length: candidateCount }).map((_, i) =>
        fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: prompt.trim(),
            model,
            width: dims.width,
            height: dims.height,
            referenceImageUrl: referenceUrl,
            referenceStrength,
            seed: candidateCount > 1 ? Math.floor(Math.random() * 1000000) : undefined,
          }),
        }).then((res) => res.json())
      );

      const results = await Promise.all(requests);

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      const successful = results
        .filter((r) => r.success && r.generation)
        .map((r) => ({
          id: r.generation.id,
          user_id: 'guest',
          prompt: r.generation.prompt,
          model: r.generation.model,
          status: 'COMPLETED',
          image_url: r.generation.imageUrl,
          width: r.generation.width,
          height: r.generation.height,
          seed: r.generation.seed,
          duration_ms: r.generation.durationMs,
          version: r.generation.version || 1,
          parent_id: r.generation.parentId || null,
          created_at: r.generation.createdAt || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }));

      if (successful.length > 0) {
        setActiveGeneration(successful[0]);
        setCandidates(successful);
        setStatus('COMPLETED');
        setHistory((prev) => [
          ...successful,
          ...prev.filter((p) => !successful.some((s) => s.id === p.id)),
        ]);
        toast.success(
          successful.length > 1
            ? `${successful.length} candidates generated`
            : 'Artwork generated successfully'
        );
      } else {
        throw new Error(results[0]?.error || 'Failed to generate image');
      }
    } catch (err) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setStatus('FAILED');
      setErrorMessage(err.message || 'Image generation failed');
      toast.error('Image generation failed');
    }
  };

  // Iterative Version Editing Handler
  const handleGenerateEdit = async (editParams) => {
    setIsEditorOpen(false);
    setStatus('GENERATING');
    setStatusText(`Synthesizing Version ${((activeGeneration?.version || 1) + 1)}...`);
    setErrorMessage(null);
    setElapsedSeconds(0);
    setCandidates([]);

    const startTime = Date.now();
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setElapsedSeconds((Date.now() - startTime) / 1000);
    }, 100);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editParams),
      });

      const data = await response.json();

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      if (response.ok && data.success && data.generation) {
        const newRecord = {
          id: data.generation.id,
          user_id: 'guest',
          prompt: data.generation.prompt,
          model: data.generation.model,
          status: 'COMPLETED',
          image_url: data.generation.imageUrl,
          width: data.generation.width,
          height: data.generation.height,
          seed: data.generation.seed,
          duration_ms: data.generation.durationMs,
          version: data.generation.version || 2,
          parent_id: data.generation.parentId,
          created_at: data.generation.createdAt || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        setActiveGeneration(newRecord);
        setStatus('COMPLETED');
        setHistory((prev) => [newRecord, ...prev.filter((item) => item.id !== newRecord.id)]);
        fetchLineage(newRecord.id);
        toast.success(`Version ${newRecord.version}.0 created`);
      } else {
        throw new Error(data.error || 'Failed to generate edited version');
      }
    } catch (err) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setStatus('FAILED');
      setErrorMessage(err.message || 'Image editing failed');
      toast.error('Edit synthesis failed');
    }
  };

  // Generate Variation Action
  const handleGenerateVariation = async () => {
    if (!activeGeneration || status === 'GENERATING') return;

    await handleGenerateEdit({
      parentId: activeGeneration.id,
      prompt: activeGeneration.prompt,
      editInstruction: 'Synthesize a subtle creative variation with refined lighting, textures, and composition fidelity.',
      model: activeGeneration.model || model,
      width: activeGeneration.width || 1536,
      height: activeGeneration.height || 1024,
      seed: Math.floor(Math.random() * 1000000),
    });
  };

  // Download Handler
  const handleDownload = () => {
    if (!activeGeneration?.image_url) return;
    const link = document.createElement('a');
    link.href = activeGeneration.image_url;
    link.download = `canvasai_${activeGeneration.id || 'artwork'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Download started');
  };

  // Delete Handler
  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    if (!confirm('Are you sure you want to delete this artwork?')) return;

    try {
      const res = await fetch(`/api/generations/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setHistory((prev) => prev.filter((item) => item.id !== id));
        if (activeGeneration?.id === id) {
          setActiveGeneration(null);
          setStatus('IDLE');
        }
        toast.info('Artwork deleted');
      }
    } catch (err) {
      console.error('Failed to delete generation:', err);
      toast.error('Failed to delete artwork');
    }
  };

  // Select Item Handler
  const handleSelectGeneration = (gen) => {
    setActiveGeneration(gen);
    setPrompt(gen.prompt);
    setModel(gen.model);
    setCandidates([]);
    if (gen.status === 'COMPLETED') {
      setStatus('COMPLETED');
    } else if (gen.status === 'FAILED') {
      setStatus('FAILED');
      setErrorMessage(gen.error_message || 'Generation failed');
    }
    setActiveView('create');
  };

  return (
    <AppShell
      activeView={activeView}
      onSelectView={setActiveView}
      activeModel={model}
      onSwitchModel={(m) => {
        setModel(m);
        toast.success(`Engine: ${m.split('/').pop()}`);
      }}
      onOpenSettings={() => setIsSettingsOpen(true)}
      onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      historyCount={history.length}
      favoritesCount={favorites.length}
    >
      {/* View 1: Studio Suite (Matching Mockup) */}
      {(activeView === 'create' || activeView === 'studio') && (
        <StudioWorkspaceView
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
          activeGeneration={activeGeneration}
          candidates={candidates}
          onSelectCandidate={(cand) => setActiveGeneration(cand)}
          parentGeneration={parentGeneration}
          history={history}
          status={status}
          statusText={statusText}
          elapsedSeconds={elapsedSeconds}
          errorMessage={errorMessage}
          lineage={lineage}
          isEditorOpen={isEditorOpen}
          setIsEditorOpen={setIsEditorOpen}
          isCompareOpen={isCompareOpen}
          setIsCompareOpen={setIsCompareOpen}
          isFavorite={activeGeneration ? favorites.includes(activeGeneration.id) : false}
          onToggleFavorite={() => activeGeneration && toggleFavorite(activeGeneration.id)}
          onGenerate={handleGenerate}
          onGenerateEdit={handleGenerateEdit}
          onVariation={handleGenerateVariation}
          onDownload={handleDownload}
          onRegenerate={handleGenerate}
          onDelete={activeGeneration ? () => handleDelete(activeGeneration.id) : undefined}
          onSelectVersion={handleSelectGeneration}
        />
      )}

      {/* View 2: History Visual Gallery */}
      {activeView === 'history' && (
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1720px] w-full mx-auto">
          <HistoryView
            generations={history}
            activeId={activeGeneration?.id}
            onSelect={handleSelectGeneration}
            onDelete={handleDelete}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            isLoading={historyLoading}
          />
        </div>
      )}

      {/* View 3: Creative Projects Collections */}
      {activeView === 'projects' && (
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1720px] w-full mx-auto">
          <ProjectsView
            generations={history}
            onSelectGeneration={handleSelectGeneration}
            onSwitchToCreate={() => setActiveView('create')}
          />
        </div>
      )}

      {/* View 4: Starred Favorites */}
      {activeView === 'favorites' && (
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1720px] w-full mx-auto">
          <FavoritesView
            generations={history}
            favorites={favorites}
            onSelect={handleSelectGeneration}
            onToggleFavorite={toggleFavorite}
            onSwitchToCreate={() => setActiveView('create')}
          />
        </div>
      )}

      {/* Settings Modal */}
      <SettingsView
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        activeModel={model}
        setModel={setModel}
      />

      {/* Command Palette (⌘K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNewPrompt={() => {
          setActiveView('create');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onImprovePrompt={() => {
          setActiveView('create');
          toast.info('Opening AI Prompt Optimizer');
        }}
        onCopyPrompt={() => {
          if (activeGeneration) {
            navigator.clipboard.writeText(activeGeneration.prompt);
            toast.success('Prompt copied to clipboard');
          }
        }}
        onDeepZoom={() => {}}
        onToggleCompare={() => setIsCompareOpen(true)}
        onDownload={handleDownload}
        onToggleFavorite={() => activeGeneration && toggleFavorite(activeGeneration.id)}
        onEdit={() => setIsEditorOpen(true)}
        onSwitchModel={(newModel) => {
          setModel(newModel);
          toast.success(`Engine: ${newModel.split('/').pop()}`);
        }}
        onNavigate={(view) => setActiveView(view)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isFavorite={activeGeneration ? favorites.includes(activeGeneration.id) : false}
        hasActiveImage={Boolean(activeGeneration)}
        hasLineage={lineage.length > 1}
      />
    </AppShell>
  );
}
