import { Language, RouteId } from '../types/atlas';

export const NAV_ITEMS: { id: RouteId; en: string; fa: string; primary?: boolean }[] = [
  { id: 'home', en: 'HOME', fa: 'خانه', primary: true },
  { id: 'models', en: 'MODEL ATLAS', fa: 'اطلس مدل‌ها', primary: true },
  { id: 'families', en: 'MODEL FAMILIES', fa: 'خانواده‌ها', primary: true },
  { id: 'algorithms', en: 'ALGORITHMS', fa: 'الگوریتم‌ها', primary: true },
  { id: 'graph', en: 'KNOWLEDGE GRAPH', fa: 'گراف دانش', primary: true },
  { id: 'researchers', en: 'RESEARCHERS', fa: 'پژوهشگران' },
  { id: 'papers', en: 'PAPERS', fa: 'مقالات' },
  { id: 'temporal', en: 'TEMPORAL MODELS', fa: 'مدل‌های زمانی' },
  { id: 'causal', en: 'CAUSAL MODELS', fa: 'مدل‌های علّی' },
  { id: 'memory', en: 'MEMORY MODELS', fa: 'مدل‌های حافظه' },
  { id: 'cognitive', en: 'COGNITIVE MODELS', fa: 'مدل‌های شناختی' },
  { id: 'lab', en: 'MODEL LAB', fa: 'آزمایشگاه مدل' },
  { id: 'studio', en: 'CONSTRUCTION STUDIO', fa: 'استودیوی ساخت' },
  { id: 'comparison', en: 'COMPARISON', fa: 'مقایسه مدل‌ها' },
  { id: 'gaps', en: 'RESEARCH GAPS', fa: 'شکاف‌های پژوهشی' },
  { id: 'timeline', en: 'TIMELINE', fa: 'خط زمانی' },
  { id: 'glossary', en: 'GLOSSARY', fa: 'واژه‌نامه' },
  { id: 'acquisition', en: 'ACQUISITION & DATA', fa: 'توسعه خودکار و داده' },
  { id: 'about', en: 'ABOUT', fa: 'درباره اطلس' },
];

export const UI_STRINGS = {
  brand: { en: 'THE AI ATLAS', fa: 'اطلس جامع هوش مصنوعی' },
  subtitle: {
    en: 'A Universal Map of Computational Intelligence',
    fa: 'نقشه جامع هوش محاسباتی، مدل‌ها، ریاضیات و ادبیات علمی',
  },
  corePrinciple: {
    en: 'UNDERSTAND THE MODEL. TRACE ITS ORIGINS. EXPLORE ITS MATHEMATICS. BUILD ITS ARCHITECTURE. VERIFY ITS EVIDENCE. DISCOVER WHAT COMES NEXT.',
    fa: 'مدل را درک کن. ریشه‌هایش را دنبال کن. ریاضیاتش را بکاو. معماری‌اش را بساز. شواهدش را راستی‌آزمایی کن. آینده پژوهش را کشف کن.',
  },
  searchPlaceholder: {
    en: 'Search models, acronyms, equations, authors, DOIs, algorithms...',
    fa: 'جست‌وجوی مدل‌ها، مخفف‌ها، معادلات، پژوهشگران، DOI و الگوریتم‌ها...',
  },
  searchBtn: { en: 'Search', fa: 'جست‌وجو' },
  menuBtn: { en: 'Atlas Index', fa: 'فهرست جامع' },
  spatialModeOn: { en: '3D Observatory', fa: 'رصدخانه سه‌بعدی' },
  spatialModeOff: { en: 'Encyclopedia View', fa: 'نمای دانشنامه' },
  themeDark: { en: 'Dark', fa: 'تاریک' },
  themeLight: { en: 'Light', fa: 'روشن' },
  depthBeginner: { en: 'BEGINNER', fa: 'مبتدی' },
  depthIntermediate: { en: 'INTERMEDIATE', fa: 'میانی' },
  depthAdvanced: { en: 'ADVANCED', fa: 'پیشرفته' },
  verified: { en: 'Verified', fa: 'تأییدشده' },
  partial: { en: 'Partially Verified', fa: 'تأیید نسبی' },
  estimated: { en: 'Estimated', fa: 'تخمینی' },
  unknown: { en: 'Unknown', fa: 'نامشخص' },
};

export function t(pair: { en: string; fa: string }, lang: Language): string {
  return lang === 'fa' ? pair.fa : pair.en;
}

export function escHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
