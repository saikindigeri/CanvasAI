'use client';

import React from 'react';
import { StudioLeftSidebar } from '@/components/studio/StudioLeftSidebar';
import { StudioTopBar } from '@/components/studio/StudioTopBar';

export function AppShell({
  activeView = 'create',
  onSelectView,
  activeModel = 'openai/gpt-image-1.5',
  onSwitchModel,
  onOpenSettings,
  onOpenCommandPalette,
  historyCount = 0,
  favoritesCount = 0,
  children,
}) {
  return (
    <div className="min-h-screen bg-[#f8f9fc] text-[#0f172a] flex selection:bg-[#5850ec]/15">
      {/* Left Sidebar */}
      <StudioLeftSidebar
        activeNav={activeView}
        onSelectNav={onSelectView}
        onOpenSettings={onOpenSettings}
        historyCount={historyCount}
        favoritesCount={favoritesCount}
      />

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <StudioTopBar
          projectTitle="Cinematic Car Campaign"
          onOpenCommandPalette={onOpenCommandPalette}
          onOpenSettings={onOpenSettings}
          activeModel={activeModel}
          onSwitchModel={onSwitchModel}
        />

        {/* Studio Viewport */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
