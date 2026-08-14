'use client';

import React from 'react';
import {
  Search,
  Bell,
  Pencil,
  Command,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs';

export function StudioTopBar({
  projectTitle = 'Cinematic Car Campaign',
  onOpenCommandPalette,
  onOpenSettings,
  activeModel,
  onSwitchModel,
}) {
  const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <header className="h-14 bg-white border-b border-[#e5e7eb] px-6 flex items-center justify-between select-none">
      {/* Left: Breadcrumb / Active Project Title */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0f172a] bg-[#f8f9fc] border border-[#e5e7eb] px-3 py-1.5 rounded-xl">
          <span className="text-[#94a3b8]">⌘</span>
          <span>{projectTitle}</span>
          <Pencil className="w-3 h-3 text-[#94a3b8] cursor-pointer hover:text-[#5850ec]" />
        </div>

        {/* Active Engine Badge */}
        <div className="hidden lg:flex items-center">
          <select
            value={activeModel}
            onChange={(e) => onSwitchModel && onSwitchModel(e.target.value)}
            className="text-[11px] font-medium text-[#475569] bg-transparent border-0 cursor-pointer focus:outline-none hover:text-[#0f172a]"
          >
            <option value="openai/gpt-image-1.5">OpenAI GPT-Image 1.5</option>
            <option value="openai/gpt-image-1">OpenAI GPT-Image 1</option>
            <option value="flux-free">Flux Free Tier</option>
            <option value="black-forest-labs/flux-dev">Nebius Flux Dev</option>
            <option value="black-forest-labs/flux-schnell">Nebius Flux Schnell</option>
          </select>
        </div>
      </div>

      {/* Right: Search / ⌘K, Notifications & Avatar */}
      <div className="flex items-center gap-3">
        {/* Search / Command Palette Bar */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 px-3 py-1.5 bg-[#f8f9fc] border border-[#e5e7eb] rounded-xl text-xs text-[#94a3b8] hover:border-[#cbd5e1] hover:text-[#64748b] transition-all cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="font-mono text-[10px] px-1.5 py-0.5 bg-white border border-[#e5e7eb] rounded">
            ⌘ K
          </span>
        </button>

        {/* Notification Bell */}
        <button
          onClick={() => alert('All image models and background workers are operating normally.')}
          className="relative p-2 text-[#64748b] hover:text-[#0f172a] hover:bg-[#f8f9fc] rounded-xl transition-colors"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#5850ec] rounded-full ring-2 ring-white" />
        </button>

        {/* User Profile Avatar */}
        {hasClerk ? (
          <>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="px-3 py-1.5 text-xs font-semibold bg-[#5850ec] text-white rounded-xl hover:bg-[#4f46e5] transition-colors">
                  Sign in
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: 'w-8 h-8 rounded-full',
                  },
                }}
              />
            </SignedIn>
          </>
        ) : (
          <div className="w-8 h-8 rounded-full bg-[#e0e7ff] text-[#4338ca] flex items-center justify-center font-bold text-xs">
            S
          </div>
        )}
      </div>
    </header>
  );
}
