import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Parth Gupta — CS Undergrad × AI Engineer × Full-Stack',
  description:
    'Portfolio of Parth Gupta — NSUT CSE (AI) undergrad building ML systems, full-stack products, and anything interesting.',
  keywords: ['Parth Gupta', 'Portfolio', 'NSUT', 'AI', 'Full Stack', 'Machine Learning'],
  authors: [{ name: 'Parth Gupta' }],
  openGraph: {
    title: 'Parth Gupta — CS Undergrad × AI Engineer × Full-Stack',
    description: 'Building ML systems and scalable web applications.',
    type: 'website',
  },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='6' fill='%23020208'/><text x='50%25' y='52%25' dominant-baseline='middle' text-anchor='middle' font-family='system-ui,sans-serif' font-weight='900' font-size='14' fill='none' stroke='%2300E5FF' stroke-width='1'>PG</text><circle cx='23' cy='9' r='3' fill='%23AAFF00'/></svg>",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="scanline">
        <div className="noise-overlay" />
        {children}
      </body>
    </html>
  );
}