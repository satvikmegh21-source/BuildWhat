import { Niche } from '../types/problem';

export const NICHE_COLORS: Record<Niche, string> = {
  'SaaS & DevTools': '#c4f041',
  'AI & Automation': '#bce6fa',
  'E-Commerce': '#fa8e66',
  'Creator Economy': '#f3bd77',
  'Health & Wellness': '#aac2aa',
  FinTech: '#e0f661',
  Education: '#9ec3d5',
  'Remote Work': '#f5d0c5',
};

export function getNicheColor(niche: Niche): string {
  return NICHE_COLORS[niche] ?? '#c4f041';
}
