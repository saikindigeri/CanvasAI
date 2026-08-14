'use client';

import React from 'react';
import {
  Sparkles,
  Command,
  Settings,
  Globe,
  History,
  FolderKanban,
  Heart,
  ChevronDown,
  Cpu,
} from 'lucide-react';
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs';

const VIEW_TABS = [
  { id: 'create', label: 'Studio', icon: Sparkles },
  { id: 'history', label: 'Gallery', icon: History },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'favorites', label: 'Favorites', icon: Heart },
];

export function StudioHeader({
  activeView,
  onSelectView,
  activeModel,
  onSwitchModel,
  onOpenSettings,
  onOpenCommandPalette,
  onGoToLanding,
  historyCount = 0,
}) {
  const hasClerkKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <header className="sticky top-0 z-40 h-14 bg-white/80 backdrop-blur-md border-b border-black/[0.04] px-4 sm:px-6 flex items-center justify-between select-none">
      {/* Left: Brand + Engine Selector */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => onSelectView('create')}
          className="flex items-center gap-2 group cursor-pointer"
        >
          <div className="w-7 h-7 rounded-xl bg-black text-white flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
            <Sparkles className="w-3.5 h-3.5 fill-white" />
          </div>
          <span className="font-semibold text-base tracking-tight text-[#1d1d1f]">
            CanvasAI
          </span>
        </button>

        {/* Engine Switcher Dropdown Pill */}
        <div className="hidden sm:flex items-center">
          <select
            value={activeModel}
            onChange={(e) => onSwitchModel && onSwitchModel(e.target.value)}
            className="text-[11px] font-medium text-[#1d1d1f] bg-[#f5f5f7] border border-black/[0.05] rounded-full px-3 py-1 cursor-pointer focus:outline-none focus:border-[#0071e3]"
          >
            <option value="openai/gpt-image-1.5">✨ OpenAI GPT-Image 1.5</option>
            <option value="openai/gpt-image-1">✨ OpenAI GPT-Image 1</option>
            <option value="flux-free">🌱 Flux Free Tier</option>
            <option value="black-forest-labs/flux-dev">🚀 Nebius Flux Dev</option>
            <option value="black-forest-labs/flux-schnell">⚡ Nebius Flux Schnell</option>
          </select>
        </div>
      </div>

      {/* Center: View Switcher Navigation Tabs */}
      <nav className="flex items-center gap-1 p-1 bg-[#f5f5f7] border border-black/[0.04] rounded-2xl text-xs font-medium">
        {VIEW_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectView(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
                isActive
                  ? 'bg-white text-[#1d1d1f] font-semibold shadow-2xs'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#0071e3]' : ''}`} />
              <span className="hidden md:inline">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right: ⌘K Spotlight + Settings + Landing Toggle + Auth */}
      <div className="flex items-center gap-2">
        {/* Command Palette Trigger Pill */}
        <button
          onClick={onOpenCommandPalette}
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#6e6e73] bg-[#f5f5f7] hover:bg-[#ebebef] border border-black/[0.04] rounded-xl transition-colors"
          title="Command Palette (⌘K)"
        >
          <Command className="w-3.5 h-3.5" />
          <span className="font-mono text-[10px]">⌘K</span>
        </button>

        {/* Public Landing Link */}
        {onGoToLanding && (
          <button
            onClick={onGoToLanding}
            className="flex items-center gap-1 p-2 text-[#6e6e73] hover:text-[#1d1d1f] rounded-lg transition-colors"
            title="Public Overview"
          >
            <Globe className="w-4 h-4" />
          </button>
        )}

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          className="p-2 text-[#6e6e73] hover:text-[#1d1d1f] rounded-lg transition-colors"
          title="Studio Settings & Keys"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Clerk Auth */}
        {hasClerkKey ? (
          <>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="px-3 py-1.5 text-xs font-medium bg-black text-white rounded-lg hover:bg-black/90 transition-colors shadow-2xs">
                  Sign in
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: 'w-7 h-7 rounded-lg',
                  },
                }}
              />
            </SignedIn>
          </>
        ) : null}
      </div>
    </header>
  );
}
