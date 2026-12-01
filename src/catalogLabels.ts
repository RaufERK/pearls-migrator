/**
 * Pure, dependency-free catalog constants and helpers shared between the
 * offline CLI/seed pipeline and the Next.js runtime
 * (web/lib/pearls.ts, web/app/pearls/[year]/[slug]/page.tsx).
 *
 * Catalog date order lives in src/catalogOrder.ts — do not re-declare sort
 * direction in the web app or CLI. This file must stay free of filesystem,
 * Prisma, and Next imports so both NodeNext CLI and the Next bundler can
 * import it directly.
 */

export type Paragraph = {
  text: string;
};

export const MONTH_NAMES = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

export const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  dictation: 'Диктовка',
  lecture: 'Лекция',
  lectureCourse: 'Курс лекций',
  teaching: 'Учения',
  sermon: 'Проповедь',
  prayer: 'Молитва',
  material: 'Материал',
};

export function getDocumentTypeLabel(documentType: string): string {
  return DOCUMENT_TYPE_LABELS[documentType] ?? documentType;
}

/**
 * The catalog shows a plain title inside «».
 * A title that already names a work in guillemets is left as-is:
 * Лекция № 6 из цикла лекций «Живой огонь любви»
 * stays without a second outer pair.
 */
export function formatCatalogTitle(title: string): string {
  if (/[«»]/u.test(title)) {
    return title;
  }

  return `«${title}»`;
}

export function normalizeAuthorDisplayName(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const normalized = value
    .replace(/^Господа Майтрейи$/u, 'Господь Майтрейя')
    .replace(/^Господа Гималайи$/u, 'Господь Гималайя')
    .replace(/^Архангела Михаила$/u, 'Архангел Михаил')
    .replace(/^возлюбленного Гелиоса$/u, 'Возлюбленный Гелиос')
    .replace(/^возлюбленный/u, 'Возлюбленный')
    .trim();

  return normalized.length > 0 ? normalized : null;
}

type SitePublicationLike = {
  siteLabel: string | null;
  siteMonth: number | null;
  siteYear: number;
};

export function toSitePublicationLabel(pearl: SitePublicationLike): string {
  if (pearl.siteLabel) {
    return pearl.siteLabel;
  }

  if (!pearl.siteMonth) {
    return String(pearl.siteYear);
  }

  return `${MONTH_NAMES[pearl.siteMonth - 1]} ${pearl.siteYear}`;
}

export function toBody(content: string): Paragraph[] {
  return content.split(/\n{2,}/u).map((text) => ({ text })).filter((paragraph) => paragraph.text.trim().length > 0);
}

export function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

export function extractPartTitle(header: string[], documentTitle?: string | null): string | null {
  const partTitle = header.find((line) => /^Часть\s+[IVXLCDM\d]+$/iu.test(line.trim())) ?? null;
  if (!partTitle) {
    return null;
  }

  // Parser often folds the part into documentTitle as "(Часть X)" while leaving
  // the original header line; skip the secondary catalog line in that case.
  if (documentTitle && titleAlreadyIncludesPart(documentTitle, partTitle)) {
    return null;
  }

  return partTitle;
}

function titleAlreadyIncludesPart(documentTitle: string, partTitle: string): boolean {
  const normalizedTitle = documentTitle.replace(/\s+/gu, ' ').toLocaleLowerCase('ru');
  const normalizedPart = partTitle.replace(/\s+/gu, ' ').toLocaleLowerCase('ru');
  return normalizedTitle.includes(normalizedPart);
}
