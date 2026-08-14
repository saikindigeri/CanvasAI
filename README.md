# CanvasAI — Apple-Inspired AI Image Intelligence Studio

<div align="center">
  <img src="https://raw.githubusercontent.com/saikindigeri/CanvasAI/main/public/preview.png" alt="CanvasAI Preview" width="100%" style="border-radius: 12px; max-width: 800px;" onerror="this.style.display='none'"/>
  
  <p align="center">
    <strong>A minimalist, image-first AI studio with iterative natural editing, multimodal vision conditioning, and cloud intelligence.</strong>
  </p>

  <p align="center">
    <a href="#features">Features</a> •
    <a href="#supported-ai-engines">Supported Engines</a> •
    <a href="#getting-started">Getting Started</a> •
    <a href="#environment-variables">Environment Variables</a> •
    <a href="#deployment">Deployment</a> •
    <a href="#tech-stack">Tech Stack</a>
  </p>
</div>

---

## ✨ Features

- **🎨 Multi-Engine Image Synthesis**: Generate ultra-high-definition images using OpenAI (`gpt-image-1.5`, `gpt-image-1`, `gpt-image-1-mini`), Nebius AI (`Flux Dev`, `Flux Schnell`), Cloudflare Workers AI (`Flux 1 Schnell`, `SDXL Lightning`), and Zero-Cost Free Tier Flux.
- **🔄 Iterative Natural Language Editing**: Modify specific subjects, backgrounds, lighting, and textures non-destructively through natural language instructions (`v1 → v2 → v3`).
- **👁️ Multimodal Vision Reference Conditioning**: Upload any reference photo; GPT-4o Vision extracts exact colors, contours, textures, and geometry to faithfully reproduce the subject in new synthesized scenes.
- **⚡ Cloud Neural Prompt Optimizer**: Enhance basic ideas into photorealistic prompt specifications with atmospheric lighting, 35mm camera optics, and depth of field using OpenAI GPT-4o-mini, Cloudflare Workers AI LLaMA 3.1 8B, and smart fallback synthesis.
- **🔍 Deep Zoom & Pan Inspection**: Inspect full-resolution textures up to 400% with interactive canvas navigation.
- **🌓 Split-Screen Side-by-Side Comparison**: Compare parent and child version iterations seamlessly.
- **📁 Projects & Collections Management**: Organize visual assets into projects, tag favorites, and export in full PNG/WebP fidelity.
- **⌨️ Global Command Palette (`⌘K` / `Ctrl+K`)**: Rapid navigation and actions with keyboard shortcuts.

---

## 🚀 Supported AI Engines

| Engine / Provider | Models Supported | Key Capability |
| :--- | :--- | :--- |
| **OpenAI** | `openai/gpt-image-1.5`, `openai/gpt-image-1`, `openai/gpt-image-1-mini` | State-of-the-art photorealism & visual fidelity |
| **Nebius AI Studio** | `black-forest-labs/flux-dev`, `black-forest-labs/flux-schnell` | Ultra-detailed 28-step & 4-step Flux diffusion |
| **Cloudflare Workers AI** | `@cf/black-forest-labs/flux-1-schnell`, `@cf/bytedance/stable-diffusion-xl-lightning` | 10,000 requests/day 100% Free Serverless Tier |
| **Hugging Face** | `hf/black-forest-labs/FLUX.1-schnell`, `hf/stabilityai/stable-diffusion-xl-base-1.0` | Serverless Inference API |
| **Zero-Cost Free Tier** | `flux-free` (Pollinations Engine) | Instant, zero-cost image synthesis |

---

## 🛠️ Getting Started

### Prerequisites
- Node.js 18.18+ or 20+
- npm, yarn, or pnpm

### 1. Clone the repository
```bash
git clone https://github.com/saikindigeri/CanvasAI.git
cd CanvasAI
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env.local` file from the provided example:
```bash
cp .env.example .env.local
```

Populate your API keys in `.env.local` (see [Environment Variables](#environment-variables) below).

### 4. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Environment Variables

```env
# 1. OpenAI API Key (Ultra-HD Image Synthesis & GPT-4o Multimodal Vision)
OPENAI_API_KEY=sk-proj-your_openai_api_key_here

# 2. Nebius AI Studio API Key (Flux Dev / Schnell Diffusion Models)
NEBIUS_API_KEY=v1.your_nebius_api_key_here

# 3. Cloudflare Workers AI (10,000 requests/day free tier - Optional)
# CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
# CLOUDFLARE_API_TOKEN=your_cloudflare_api_token

# 4. Hugging Face Inference Token (Optional)
# HF_TOKEN=hf_your_token_here

# 5. Database Connection (PostgreSQL - Optional, fallback store active if not configured)
# DATABASE_URL=postgresql://user:password@cloud-host.neon.tech/canvasai?sslmode=require

# 6. Clerk Authentication (Optional)
# NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
# CLERK_SECRET_KEY=sk_test_...
```

---

## 🌐 Deployment

### Option A: Deploy on Vercel (Recommended)

The easiest way to deploy CanvasAI is using Vercel:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsaikindigeri%2FCanvasAI)

1. Push your code to GitHub.
2. Import your repository into **[Vercel](https://vercel.com/new)**.
3. In Project Settings, add your environment variables (`OPENAI_API_KEY`, `NEBIUS_API_KEY`, etc.).
4. Click **Deploy**.

### Option B: Deploy with Docker / Node Server

```bash
# Build the production application
npm run build

# Start the production server
npm run start
```

---

## 🏗️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router, Server Actions, Dynamic API Routes)
- **Language**: JavaScript (ES6+), React 19
- **Styling**: Vanilla CSS, Tailwind CSS utilities, Glassmorphism design system
- **Icons**: Lucide React
- **Database**: PostgreSQL with parameterized connection pooling (`pg`) and resilient fallback data store
- **AI SDKs & APIs**: OpenAI Node SDK, Nebius AI Studio, Cloudflare Workers AI, Hugging Face Inference

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
