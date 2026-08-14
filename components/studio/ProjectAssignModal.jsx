'use client';

import React, { useState } from 'react';
import { FolderKanban, Plus, Check, X, FolderPlus } from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

const DEFAULT_PROJECTS = [
  'Automotive & Commercial',
  'Product Studio Launch',
  'Architectural Spaces',
  'Fashion & Editorial',
];

export function ProjectAssignModal({
  isOpen,
  onClose,
  generation,
}) {
  const toast = useToast();
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem('canvasai_custom_projects');
      return saved ? JSON.parse(saved) : DEFAULT_PROJECTS;
    } catch {
      return DEFAULT_PROJECTS;
    }
  });

  const [newProjectName, setNewProjectName] = useState('');
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  if (!isOpen || !generation) return null;

  const handleAssign = (projectName) => {
    try {
      const map = JSON.parse(localStorage.getItem('canvasai_project_assignments') || '{}');
      map[generation.id] = projectName;
      localStorage.setItem('canvasai_project_assignments', JSON.stringify(map));
      toast.success(`Assigned to "${projectName}"`);
    } catch {
      toast.success(`Assigned to "${projectName}"`);
    }
    onClose();
  };

  const handleCreateAndAssign = (e) => {
    e.preventDefault();
    const name = newProjectName.trim();
    if (!name) return;

    const updated = [...projects.filter((p) => p !== name), name];
    setProjects(updated);
    try {
      localStorage.setItem('canvasai_custom_projects', JSON.stringify(updated));
    } catch {
      // LocalStorage error
    }

    handleAssign(name);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 select-none animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-black/[0.08] p-5 space-y-4 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center">
              <FolderKanban className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#1d1d1f]">
                Add to Project
              </h3>
              <p className="text-[11px] text-[#86868b]">
                Organize artwork into a campaign
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-[#86868b] hover:text-[#1d1d1f] rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Existing Projects List */}
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {projects.map((proj) => (
            <button
              key={proj}
              onClick={() => handleAssign(proj)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-[#1d1d1f] hover:bg-[#f5f5f7] border border-black/[0.04] transition-colors text-left"
            >
              <div className="flex items-center gap-2">
                <FolderKanban className="w-3.5 h-3.5 text-[#6e6e73]" />
                <span>{proj}</span>
              </div>
              <Check className="w-3.5 h-3.5 text-[#0071e3] opacity-0 hover:opacity-100" />
            </button>
          ))}
        </div>

        {/* Create New Project Toggle / Input */}
        {isCreatingNew ? (
          <form onSubmit={handleCreateAndAssign} className="space-y-2 pt-2 border-t border-black/[0.04]">
            <input
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="Campaign or client name..."
              autoFocus
              className="w-full px-3 py-2 text-xs bg-[#f5f5f7] border border-black/[0.08] rounded-xl focus:outline-none focus:border-[#0071e3]"
            />
            <div className="flex items-center gap-2">
              <Button type="submit" variant="primary" size="sm" className="flex-1">
                Save & Assign
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setIsCreatingNew(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsCreatingNew(true)}
            className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-[#0071e3] hover:bg-[#0071e3]/5 rounded-xl border border-dashed border-[#0071e3]/30 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create New Project Folder</span>
          </button>
        )}
      </div>
    </div>
  );
}
