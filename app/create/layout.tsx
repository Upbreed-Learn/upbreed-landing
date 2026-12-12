import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Upbreed Create | Teach what you know', template: '%s | Upbreed Create' },
  description: 'Build your own course, set your price, and sell to learners across Africa and beyond. Every course is reviewed before it goes live.',
};

export default function CreateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
