import { Metadata } from 'next';
import Downloads from './downloads';

export const metadata: Metadata = {
  title: 'Upbreed Learn | My downloads',
  description: 'Your presets, guides and templates.',
  robots: { index: false },
};

export default function DownloadsPage() {
  return <Downloads />;
}
