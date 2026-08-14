'use client';

import React from 'react';
import {
  Sparkles,
  ArrowRight,
  Wand2,
  Layers,
  ShieldCheck,
  Eye,
  Sliders,
  Cpu,
  CheckCircle2,
  Maximize2,
  FolderKanban,
  Heart,
} from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';

const SHOWCASE_ITEMS = [
  {
    id: 'showcase_1',
    category: 'Automotive & Commercial',
    title: 'Red Pulsar 150 Dual Disc at Twilight',
    prompt: 'A Vibrant Red Sports Motorcycle with Dual Disc Brakes against Golden Hour Sunset Sky...',
    imageUrl: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80',
    model: 'OpenAI GPT-Image 1.5',
    score: '96%',
  },
  {
    id: 'showcase_2',
    category: 'Luxury Product Photography',
    title: 'Matte Black Perfume Bottle & Gold Mist',
    prompt: 'Commercial luxury photography of a minimalist matte black perfume bottle with gold mist particles...',
    imageUrl: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1200&q=80',
    model: 'OpenAI GPT-Image 1.5',
    score: '94%',
  },
  {
    id: 'showcase_3',
    category: 'Architectural Spaces',
    title: 'Minimalist Concrete Twilight Villa',
    prompt: 'Cinematic architectural photography of a minimalist concrete villa surrounded by pine trees during twilight.',
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    model: 'Flux Diffusion',
    score: '92%',
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: 'High-Fidelity Generation',
    desc: 'Synthesize photorealistic imagery using OpenAI GPT-Image 1.5 and Flux engines with commercial-grade fidelity.',
  },
  {
    icon: Wand2,
    title: 'Iterative Natural Editing',
    desc: 'Modify subjects, lighting, and backgrounds non-destructively through simple natural language instructions.',
  },
  {
    icon: Eye,
    title: 'Multimodal Vision References',
    desc: 'Condition creations on your uploaded photos. GPT-4o Vision extracts exact colors, contours, and geometry.',
  },
  {
    icon: Cpu,
    title: 'AI Prompt Optimizer',
    desc: 'Intelligent reasoning models enhance simple prompts into structured photographic camera and lighting specifications.',
  },
  {
    icon: ShieldCheck,
    title: 'Multimodal AI Evaluation',
    desc: 'Automated evaluation metrics assess prompt adherence, composition, and visual quality for every generation.',
  },
  {
    icon: Layers,
    title: 'Version Evolution & Comparison',
    desc: 'Track complete parent-child version lineages (v1 → v2 → v3) with interactive side-by-side visual comparison.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Describe',
    desc: 'State your vision or attach an existing reference photo for multimodal conditioning.',
  },
  {
    step: '02',
    title: 'Generate',
    desc: 'OpenAI GPT-Image and Flux synthesize ultra-high-definition binary pixels in seconds.',
  },
  {
    step: '03',
    title: 'Refine',
    desc: 'Iterate non-destructively using natural language edits and side-by-side comparison.',
  },
  {
    step: '04',
    title: 'Export',
    desc: 'Download full-resolution artifacts and organize your campaign collections into projects.',
  },
];

export function LandingPage({ onOpenStudio, onSelectShowcasePrompt }) {
  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f] selection:bg-[#0071e3]/15 flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 h-16 bg-white/80 backdrop-blur-md border-b border-black/[0.04] px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4 fill-white" />
          </div>
          <span className="font-semibold text-lg tracking-tight text-[#1d1d1f]">
            CanvasAI
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-[#6e6e73]">
          <a href="#features" className="hover:text-[#1d1d1f] transition-colors">
            Features
          </a>
          <a href="#how-it-works" className="hover:text-[#1d1d1f] transition-colors">
            How It Works
          </a>
          <a href="#intelligence" className="hover:text-[#1d1d1f] transition-colors">
            Intelligence
          </a>
          <a href="#showcase" className="hover:text-[#1d1d1f] transition-colors">
            Showcase
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenStudio}
            icon={ArrowRight}
            className="rounded-xl px-4 py-2 font-semibold shadow-xs"
          >
            Launch Studio
          </Button>
        </div>
      </header>

      {/* Main Landing Content */}
      <main className="flex-1 flex flex-col gap-24 sm:gap-32 pb-24">
        {/* 1. Hero Section */}
        <section className="pt-12 sm:pt-20 px-4 sm:px-8 max-w-6xl mx-auto w-full text-center space-y-10">
          {/* Eyebrow & Headline */}
          <div className="space-y-4 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-black/[0.06] rounded-full text-xs font-medium text-[#6e6e73] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#0071e3] animate-pulse" />
              <span>AI IMAGE CREATION PLATFORM</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#1d1d1f] leading-[1.1] text-balance">
              Turn your ideas into stunning visuals.
            </h1>

            <p className="text-base sm:text-lg text-[#6e6e73] font-normal leading-relaxed text-balance max-w-2xl mx-auto">
              Create, refine and transform imagery with an AI-powered creative workflow designed for speed, precision, and commercial quality.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={onOpenStudio}
                icon={Sparkles}
                className="rounded-2xl px-6 py-3 text-sm font-semibold shadow-md"
              >
                Start Creating
              </Button>
              <a
                href="#showcase"
                className="px-5 py-3 text-sm font-medium text-[#1d1d1f] bg-white hover:bg-[#f5f5f7] border border-black/[0.06] rounded-2xl transition-colors shadow-2xs"
              >
                Explore Showcase
              </a>
            </div>
          </div>

          {/* Hero Visual Canvas */}
          <div className="relative max-w-4xl mx-auto rounded-3xl overflow-hidden border border-black/[0.08] bg-white shadow-2xl p-2 sm:p-3">
            <div className="relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-[#f5f5f7]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1600&q=80"
                alt="CanvasAI Hero Generation"
                className="w-full h-full object-cover"
              />

              {/* Liquid Glass Overlay Badges */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="glass-pill px-3 py-1 text-xs font-semibold text-[#1d1d1f] shadow-xs">
                  ✨ OpenAI GPT-Image 1.5
                </span>
                <span className="glass-pill px-2.5 py-1 text-[11px] font-medium text-emerald-700 bg-emerald-50/90 shadow-xs">
                  AI Score 96%
                </span>
              </div>

              <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-auto max-w-md text-left">
                <GlassPanel className="p-3 sm:p-3.5 space-y-1 shadow-lg bg-white/90">
                  <span className="text-[10px] font-bold text-[#86868b] uppercase tracking-wider block">
                    Commercial Automotive Campaign
                  </span>
                  <p className="text-xs text-[#1d1d1f] font-medium line-clamp-2 leading-relaxed italic">
                    &ldquo;A Vibrant Red Bajaj Pulsar 150 Motorcycle with Dual Disc Brakes against Golden Hour Sky in Hyderabad...&rdquo;
                  </p>
                </GlassPanel>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Social Proof / Creator Statement */}
        <section className="px-4 sm:px-8 max-w-5xl mx-auto w-full text-center space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#86868b]">
            Built for creators, designers, and creative teams
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12 opacity-70 text-xs font-medium text-[#6e6e73]">
            <span>Commercial Advertising</span>
            <span>•</span>
            <span>Product Photography</span>
            <span>•</span>
            <span>Architectural Visualization</span>
            <span>•</span>
            <span>Concept Art & Storyboarding</span>
          </div>
        </section>

        {/* 3. Features Section */}
        <section id="features" className="px-4 sm:px-8 max-w-6xl mx-auto w-full space-y-12">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-bold text-[#0071e3] uppercase tracking-wider">
              Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1d1d1f]">
              Engineered for creative excellence.
            </h2>
            <p className="text-xs sm:text-sm text-[#6e6e73]">
              Every tool and layer is designed to elevate quality from concept to final export.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="p-6 bg-white rounded-3xl border border-black/[0.06] hover:border-black/[0.15] hover:shadow-lg transition-all space-y-3 flex flex-col justify-between"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#f5f5f7] border border-black/[0.04] text-[#0071e3] flex items-center justify-center shadow-2xs">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-sm sm:text-base text-[#1d1d1f]">
                      {feat.title}
                    </h3>
                    <p className="text-xs text-[#6e6e73] leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. How It Works Section */}
        <section id="how-it-works" className="px-4 sm:px-8 max-w-6xl mx-auto w-full space-y-12">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <span className="text-xs font-bold text-[#0071e3] uppercase tracking-wider">
              Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1d1d1f]">
              How CanvasAI Works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORKFLOW_STEPS.map((item, idx) => (
              <div
                key={idx}
                className="p-6 bg-white rounded-3xl border border-black/[0.06] space-y-3 relative flex flex-col justify-between"
              >
                <span className="text-2xl font-bold font-mono text-[#0071e3]/30">
                  {item.step}
                </span>
                <div className="space-y-1">
                  <h3 className="font-semibold text-base text-[#1d1d1f]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#6e6e73] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. AI Intelligence Section (Differentiation) */}
        <section id="intelligence" className="px-4 sm:px-8 max-w-6xl mx-auto w-full">
          <div className="p-8 sm:p-12 bg-white rounded-3xl border border-black/[0.06] shadow-lg space-y-8">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-bold text-[#0071e3] uppercase tracking-wider">
                Intelligence Pipeline
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1d1d1f]">
                More than an image generator.
              </h2>
              <p className="text-xs sm:text-sm text-[#6e6e73] leading-relaxed">
                CanvasAI doesn&apos;t just fire API requests. It reasons on your prompt, conditions on reference images with multimodal vision, and evaluates composition before you export.
              </p>
            </div>

            {/* Pipeline Flowchart */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs font-medium text-center">
              <div className="p-4 bg-[#f5f5f7] rounded-2xl border border-black/[0.04] space-y-1">
                <span className="font-bold text-[#1d1d1f] block">1. Concept</span>
                <span className="text-[11px] text-[#6e6e73]">Raw User Prompt</span>
              </div>
              <div className="p-4 bg-[#f0f7ff] text-[#0071e3] rounded-2xl border border-[#0071e3]/20 space-y-1">
                <span className="font-bold block">2. LLM Reasoning</span>
                <span className="text-[11px] opacity-80">AI Prompt Optimizer</span>
              </div>
              <div className="p-4 bg-[#f5f5f7] rounded-2xl border border-black/[0.04] space-y-1">
                <span className="font-bold text-[#1d1d1f] block">3. Vision Condition</span>
                <span className="text-[11px] text-[#6e6e73]">GPT-4o Feature Extraction</span>
              </div>
              <div className="p-4 bg-black text-white rounded-2xl space-y-1 shadow-xs">
                <span className="font-bold block">4. Ultra-HD Synthesis</span>
                <span className="text-[11px] text-white/70">OpenAI & Flux Engines</span>
              </div>
              <div className="p-4 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-200/60 space-y-1">
                <span className="font-bold block">5. AI Evaluation</span>
                <span className="text-[11px] opacity-80">Quality & Adherence Score</span>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Editorial Showcase Section */}
        <section id="showcase" className="px-4 sm:px-8 max-w-6xl mx-auto w-full space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#0071e3] uppercase tracking-wider">
                Editorial Showcase
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1d1d1f]">
                Masterpieces synthesized on CanvasAI.
              </h2>
            </div>
            <Button variant="secondary" size="sm" onClick={onOpenStudio}>
              Create your own
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SHOWCASE_ITEMS.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectShowcasePrompt(item.prompt);
                  onOpenStudio();
                }}
                className="group rounded-3xl overflow-hidden bg-white border border-black/[0.06] hover:border-black/[0.15] hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] relative bg-[#f5f5f7] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/60 backdrop-blur-xs text-white text-[10px] font-medium rounded-full">
                    {item.category}
                  </span>
                  <span className="absolute top-3 right-3 px-2 py-0.5 bg-emerald-600/80 backdrop-blur-xs text-white text-[10px] font-medium rounded-full">
                    {item.score}
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="font-semibold text-sm text-[#1d1d1f]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#6e6e73] line-clamp-2 italic">
                    &ldquo;{item.prompt}&rdquo;
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Final Call to Action */}
        <section className="px-4 sm:px-8 max-w-4xl mx-auto w-full text-center">
          <div className="p-10 sm:p-16 bg-white rounded-3xl border border-black/[0.08] shadow-xl space-y-6">
            <div className="space-y-2">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1d1d1f]">
                Your next idea deserves to exist.
              </h2>
              <p className="text-xs sm:text-sm text-[#6e6e73] max-w-md mx-auto">
                Launch the studio now and experience intelligent AI image generation.
              </p>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={onOpenStudio}
              icon={Sparkles}
              className="rounded-2xl px-8 py-3.5 text-sm font-semibold shadow-md"
            >
              Start Creating on CanvasAI
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/[0.04] bg-white py-10 px-4 sm:px-8 text-xs text-[#6e6e73]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-black text-white flex items-center justify-center">
              <Sparkles className="w-3 h-3 fill-white" />
            </div>
            <span className="font-semibold text-sm text-[#1d1d1f]">
              CanvasAI
            </span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-[#1d1d1f]">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#1d1d1f]">
              How It Works
            </a>
            <a href="#showcase" className="hover:text-[#1d1d1f]">
              Showcase
            </a>
            <button onClick={onOpenStudio} className="hover:text-[#0071e3] font-medium">
              Studio
            </button>
          </div>

          <p className="text-[11px] text-[#86868b]">
            © {new Date().getFullYear()} CanvasAI Studio. Apple-inspired Creative Intelligence.
          </p>
        </div>
      </footer>
    </div>
  );
}
