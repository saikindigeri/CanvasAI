'use client';

import React from 'react';
import {
  Search,
  Bell,
  Pencil,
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
    <header className="h-13 bg-white border-b border-black/[0.06] px-5 sm:px-6 flex items-center justify-between select-none transition-all">
      {/* Left: Project Title & Engine */}
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0f172a] bg-[#f8f9fc] border border-black/[0.04] px-2.5 py-1 rounded-lg">
          <span className="text-[#94a3b8]">⌘</span>
          <span>{projectTitle}</span>
        </div>

        {/* Engine Dropdown */}
        <div className="hidden sm:flex items-center">
          <select
            value={activeModel}
            onChange={(e) => onSwitchModel && onSwitchModel(e.target.value)}
            className="text-[11px] font-medium text-[#64748b] bg-transparent border-0 cursor-pointer focus:outline-none hover:text-[#0f172a]"
          >
            <option value="hf/black-forest-labs/FLUX.1-schnell">Hugging Face Flux 1 Schnell</option>
            <option value="hf/stabilityai/stable-diffusion-xl-base-1.0">Hugging Face SDXL 1.0</option>
            <option value="@cf/black-forest-labs/flux-1-schnell">Cloudflare Flux 1 Schnell</option>
            <option value="@cf/bytedance/stable-diffusion-xl-lightning">Cloudflare SDXL Lightning</option>
            <option value="flux-free">Flux Zero-Cost Free Tier</option>
            <option value="openai/gpt-image-1.5">OpenAI GPT-Image 1.5</option>
            <option value="openai/gpt-image-1">OpenAI GPT-Image 1</option>
            <option value="black-forest-labs/flux-dev">Nebius Flux Dev</option>
            <option value="black-forest-labs/flux-schnell">Nebius Flux Schnell</option>
          </select>
        </div>
      </div>

      {/* Right: Quick Search, Shortcuts, Avatar */}
      <div className="flex items-center gap-2.5">
        {/* Search Command Palette Trigger */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 px-2.5 py-1 bg-[#f8f9fc] border border-black/[0.06] rounded-lg text-xs text-[#94a3b8] hover:border-black/[0.12] hover:text-[#64748b] transition-all cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="font-mono text-[10px] px-1 py-0.2 bg-white border border-black/[0.06] rounded text-[#64748b]">
            ⌘K
          </span>
        </button>

        {/* User Profile Avatar */}
        {hasClerk ? (
          <>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="px-2.5 py-1 text-xs font-semibold bg-[#5850ec] text-white rounded-lg hover:bg-[#4f46e5] transition-colors">
                  Sign in
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: 'w-7 h-7 rounded-full',
                  },
                }}
              />
            </SignedIn>
          </>
        ) : (
          <div className="w-7 h-7 rounded-full bg-[#e0e7ff] text-[#4338ca] flex items-center justify-center font-bold text-xs">
            S
          </div>
        )}
      </div>
    </header>
  );
}
