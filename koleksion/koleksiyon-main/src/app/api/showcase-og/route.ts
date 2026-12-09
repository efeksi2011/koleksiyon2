import { NextRequest, NextResponse } from 'next/server';
import { findDemoPublicShowcase } from '../../../lib/demo-showcase-data';

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get('slug') ?? '';
  const match = findDemoPublicShowcase(slug);

  const title = match?.exhibition.title ?? 'Koleksiyon Vitrini';
  const subtitle =
    match?.exhibition.shortBio ??
    'Küratörlü koleksiyon sergisi — Koleksiyon Sergileme ve Katalog Platformu';

  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeSub = subtitle
    .slice(0, 110)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0c3f6e" />
        <stop offset="100%" stop-color="#09090b" />
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)" />
    <rect x="48" y="48" width="1104" height="534" rx="24" fill="none" stroke="#36abf7" stroke-width="3" opacity="0.55" />
    <text x="96" y="135" fill="#7cc7fb" font-family="system-ui, sans-serif" font-size="24" font-weight="bold">KOLEKSİYON VİTRİNİ</text>
    <text x="96" y="255" fill="#ffffff" font-family="Georgia, serif" font-size="52" font-weight="bold">${safeTitle}</text>
    <text x="96" y="330" fill="#d4d4d8" font-family="system-ui, sans-serif" font-size="26">${safeSub}</text>
    <text x="96" y="520" fill="#a1a1aa" font-family="monospace" font-size="22">/showcase/${slug.replace(/[^a-z0-9-]/gi, '')}</text>
  </svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
