import { Inter } from 'next/font/google';
import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import { ToastProvider } from '@/components/ui/Toast';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

export const metadata = {
  title: 'CanvasAI — Apple-Inspired AI Image Intelligence Studio',
  description:
    'A minimalist, image-first AI studio powered by OpenAI GPT-Image 1.5, Flux, and local Ollama multimodal intelligence.',
  keywords: [
    'AI image generation',
    'CanvasAI',
    'OpenAI GPT-Image',
    'Flux Dev',
    'Prompt Optimization',
  ],
};

export default function RootLayout({ children }) {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  const content = (
    <html lang="en" className="light">
      <body
        className={`${inter.variable} min-h-screen bg-[#fbfbfd] text-[#1d1d1f] antialiased selection:bg-[#0071e3]/15`}
      >
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );

  if (clerkKey) {
    return <ClerkProvider publishableKey={clerkKey}>{content}</ClerkProvider>;
  }

  return content;
}
