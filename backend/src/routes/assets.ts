import { Router } from 'express';
import { getDemoListings } from '../adapters/DemoCatalogProvider.js';

export const assetsRouter = Router();

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getCategoryGlyph(categorySlug: string): string {
  switch (categorySlug) {
    case 'smartphones':
      return `<rect x="122" y="34" width="76" height="140" rx="10" fill="#FFFFFF" stroke="#171717" stroke-width="2"/>
              <rect x="129" y="43" width="62" height="118" rx="5" fill="#F7F7F5" stroke="#E7E7E7" stroke-width="1"/>
              <rect x="148" y="47" width="24" height="4" rx="2" fill="#171717"/>
              <circle cx="143" cy="60" r="4" fill="#4545E8"/>`;
    case 'laptops':
      return `<rect x="66" y="44" width="188" height="110" rx="6" fill="#FFFFFF" stroke="#171717" stroke-width="2"/>
              <rect x="74" y="52" width="172" height="94" rx="2" fill="#F7F7F5" stroke="#E7E7E7" stroke-width="1"/>
              <path d="M46 158 H274 L264 168 H56 Z" fill="#E7E7E7" stroke="#171717" stroke-width="1.5"/>
              <line x1="144" y1="99" x2="176" y2="99" stroke="#4545E8" stroke-width="2"/>`;
    case 'tablets':
      return `<rect x="80" y="38" width="160" height="134" rx="8" fill="#FFFFFF" stroke="#171717" stroke-width="2"/>
              <rect x="89" y="47" width="142" height="116" rx="3" fill="#F7F7F5" stroke="#E7E7E7" stroke-width="1"/>`;
    case 'headphones':
      return `<path d="M98 118 C98 72 222 72 222 118" fill="none" stroke="#171717" stroke-width="6" stroke-linecap="round"/>
              <rect x="82" y="110" width="28" height="48" rx="8" fill="#FFFFFF" stroke="#171717" stroke-width="2"/>
              <rect x="210" y="110" width="28" height="48" rx="8" fill="#FFFFFF" stroke="#171717" stroke-width="2"/>
              <line x1="96" y1="120" x2="96" y2="148" stroke="#4545E8" stroke-width="2"/>`;
    case 'smartwatches':
      return `<rect x="138" y="28" width="44" height="32" rx="4" fill="#E7E7E7" stroke="#171717" stroke-width="1.5"/>
              <rect x="138" y="150" width="44" height="32" rx="4" fill="#E7E7E7" stroke="#171717" stroke-width="1.5"/>
              <rect x="114" y="56" width="92" height="98" rx="16" fill="#FFFFFF" stroke="#171717" stroke-width="2"/>
              <rect x="124" y="66" width="72" height="78" rx="10" fill="#F7F7F5" stroke="#4545E8" stroke-width="1.5"/>`;
    case 'cameras':
      return `<rect x="76" y="62" width="168" height="102" rx="6" fill="#FFFFFF" stroke="#171717" stroke-width="2"/>
              <rect x="124" y="46" width="56" height="16" rx="3" fill="#E7E7E7" stroke="#171717" stroke-width="1.5"/>
              <circle cx="164" cy="113" r="34" fill="#F7F7F5" stroke="#171717" stroke-width="2.5"/>
              <circle cx="164" cy="113" r="18" fill="#FFFFFF" stroke="#4545E8" stroke-width="2"/>`;
    case 'tvs':
      return `<rect x="52" y="42" width="216" height="118" rx="2" fill="#FFFFFF" stroke="#171717" stroke-width="2"/>
              <rect x="59" y="49" width="202" height="104" fill="#F7F7F5" stroke="#E7E7E7" stroke-width="1"/>
              <path d="M138 160 L124 176 H196 L182 160 Z" fill="#E7E7E7" stroke="#171717" stroke-width="1.5"/>`;
    case 'fashion':
      return `<path d="M112 48 L140 38 L160 52 L180 38 L208 48 L232 82 L208 96 L196 82 L196 168 H124 V82 L112 96 L88 82 Z" fill="#FFFFFF" stroke="#171717" stroke-width="2"/>`;
    case 'footwear':
      return `<path d="M72 138 C96 138 114 94 144 94 C168 94 184 118 248 130 C256 132 258 154 242 156 H74 C64 156 62 138 72 138 Z" fill="#FFFFFF" stroke="#171717" stroke-width="2"/>`;
    default:
      return `<rect x="96" y="48" width="128" height="114" rx="8" fill="#FFFFFF" stroke="#171717" stroke-width="2"/>
              <rect x="114" y="66" width="92" height="54" rx="4" fill="#F7F7F5" stroke="#E7E7E7" stroke-width="1"/>
              <circle cx="160" cy="140" r="6" fill="#4545E8"/>`;
  }
}

assetsRouter.get('/product-art/:id', (req, res) => {
  const id = decodeURIComponent(req.params.id);
  const match = getDemoListings().find((item) => item.canonicalProductId === id);

  const category = match?.categorySlug || 'accessories';
  const brand = escapeXml(match?.brand || 'BuyWise');
  const model = escapeXml(match?.model || 'Product');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" width="320" height="220" role="img" aria-label="${brand} ${model}">
  <rect width="320" height="220" fill="#F7F7F5"/>
  ${getCategoryGlyph(category)}
  <text x="160" y="200" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600" letter-spacing="0.04em" fill="#737373">${brand.toUpperCase()} · ${model.toUpperCase()}</text>
</svg>`;

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(svg);
});
