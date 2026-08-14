import { Inter, Instrument_Serif } from 'next/font/google';

export const interFont = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-instrument',
});

export const inter = interFont.className;
export const instrument = instrumentSerif.className;
