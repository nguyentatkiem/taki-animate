import type { Metadata } from 'next';
import '@fontsource/montserrat/latin-400.css';
import '@fontsource/montserrat/vietnamese-400.css';
import '@fontsource/montserrat/latin-500.css';
import '@fontsource/montserrat/vietnamese-500.css';
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/vietnamese-600.css';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/vietnamese-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/vietnamese-800.css';
import '@fontsource/be-vietnam-pro/latin-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-400.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/latin-600.css';
import '@fontsource/be-vietnam-pro/vietnamese-600.css';
import '@fontsource/be-vietnam-pro/latin-700.css';
import '@fontsource/be-vietnam-pro/vietnamese-700.css';
import '@fontsource/be-vietnam-pro/latin-800.css';
import '@fontsource/be-vietnam-pro/vietnamese-800.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/vietnamese-700.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/vietnamese-800.css';
import '@fontsource/lora/latin-700.css';
import '@fontsource/lora/vietnamese-700.css';
import '@fontsource/patrick-hand/latin-400.css';
import '@fontsource/patrick-hand/vietnamese-400.css';
import './globals.css';
import { TEN_SP } from '@/lib/kho';

export const metadata: Metadata = { title: `${TEN_SP} · Studio`, description: 'Làm phim hoạt hình giải thích bằng code và AI agent' };
export default function Khung({ children }: { children: React.ReactNode }) {
  return (<html lang="vi"><body>{children}</body></html>);
}
