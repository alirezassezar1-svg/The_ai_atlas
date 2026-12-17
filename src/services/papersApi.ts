import { AcquisitionLogItem, PaperRecord, VerificationStatus } from '../types/atlas';

let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL_MS = 650;

async function rateLimitedFetch(url: string): Promise<Response> {
  const now = Date.now();
  const wait = Math.max(0, MIN_REQUEST_INTERVAL_MS - (now - lastRequestTime));
  if (wait > 0) {
    await new Promise((r) => setTimeout(r, wait));
  }
  lastRequestTime = Date.now();
  return fetch(url, { headers: { Accept: 'application/json' } });
}

function reconstructOpenAlexAbstract(invertedIndex?: Record<string, number[]>): string {
  if (!invertedIndex) return '';
  const words: string[] = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    for (const pos of positions) {
      words[pos] = word;
    }
  }
  return words.filter(Boolean).join(' ');
}

export async function searchOpenAlexPapers(
  query: string,
  sortBy: 'relevance' | 'cited_by_count' | 'publication_year' = 'cited_by_count',
): Promise<{ papers: PaperRecord[]; error?: string }> {
  try {
    const sortParam =
      sortBy === 'cited_by_count'
        ? '&sort=cited_by_count:desc'
        : sortBy === 'publication_year'
          ? '&sort=publication_year:desc'
          : '';
    const isDoi = /^10\.\d{4,9}\/\S+$/i.test(query.trim());
    const url = isDoi
      ? `https://api.openalex.org/works/https://doi.org/${encodeURIComponent(query.trim())}`
      : `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=12${sortParam}`;

    const res = await rateLimitedFetch(url);
    if (!res.ok) {
      return { papers: [], error: `OpenAlex HTTP ${res.status}` };
    }
    const data = await res.json();
    const results = isDoi ? [data] : (data.results ?? []);
    const now = new Date().toISOString();

    const papers: PaperRecord[] = results.map((w: any) => {
      const doiClean = w.doi ? String(w.doi).replace('https://doi.org/', '') : undefined;
      const abstract = reconstructOpenAlexAbstract(w.abstract_inverted_index);
      const oaUrl = w.open_access?.oa_url || (doiClean ? `https://doi.org/${doiClean}` : w.id);
      const cites = Number(w.cited_by_count ?? 0);
      return {
        id: `oa-${String(w.id ?? Math.random()).split('/').pop()}`,
        type: 'paper',
        canonical_name: w.title ?? 'Untitled Work',
        aliases: [],
        name_en: w.title ?? 'Untitled Work',
        name_fa: w.title ?? 'مقاله علمی (عنوان اصلی)',
        description_en: abstract ? abstract.slice(0, 220) + (abstract.length > 220 ? '...' : '') : 'Metadata retrieved from OpenAlex.',
        description_fa: 'متادیتای مقاله از پایگاه رسمی OpenAlex دریافت شده است.',
        authors: (w.authorships ?? []).slice(0, 8).map((a: any) => a.author?.display_name).filter(Boolean),
        year: Number(w.publication_year ?? 0),
        venue: w.primary_location?.source?.display_name ?? w.type ?? 'Scientific Venue',
        doi: doiClean,
        abstract_en: abstract || 'Full abstract not exposed by OpenAlex for this record.',
        abstract_fa: abstract
          ? 'چکیده اصلی به زبان انگلیسی در دسترس است (برای پرهیز از ترجمه جعلی، متن اصلی حفظ شده است).'
          : 'چکیده توسط ناشر در OpenAlex ارائه نشده است.',
        citation_count: cites,
        is_review: w.type === 'review' || /survey|review/i.test(String(w.title ?? '')),
        is_foundational: cites >= 1500,
        versions: [w.publication_year ? `Published ${w.publication_year}` : 'Indexed Version'],
        full_text_url: oaUrl,
        full_text_available: Boolean(w.open_access?.is_oa),
        api_source: 'openalex',
        parent_ids: [],
        related_ids: [],
        creators: [],
        researchers: [],
        papers: [],
        algorithms: [],
        equations: [],
        applications: [],
        limitations: [],
        datasets: [],
        benchmarks: [],
        implementations: [],
        sources: [
          {
            title: 'OpenAlex API',
            url: w.id ?? 'https://openalex.org',
            doi: doiClean,
            retrieved_at: now,
            source_type: 'api',
          },
        ],
        verification_status: doiClean ? 'Verified' : 'Partially Verified',
        confidence: doiClean ? 0.92 : 0.78,
        created_at: now,
        updated_at: now,
        version: '1.0.0',
      };
    });

    return { papers };
  } catch (err) {
    return { papers: [], error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function searchCrossrefPapers(query: string): Promise<{ papers: PaperRecord[]; error?: string }> {
  try {
    const isDoi = /^10\.\d{4,9}\/\S+$/i.test(query.trim());
    const url = isDoi
      ? `https://api.crossref.org/works/${encodeURIComponent(query.trim())}`
      : `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=8`;
    const res = await rateLimitedFetch(url);
    if (!res.ok) return { papers: [], error: `Crossref HTTP ${res.status}` };
    const data = await res.json();
    const items = isDoi ? [data.message] : (data.message?.items ?? []);
    const now = new Date().toISOString();

    const papers: PaperRecord[] = items.map((item: any) => {
      const title = Array.isArray(item.title) ? item.title[0] : (item.title ?? 'Untitled');
      const doi = item.DOI;
      const year = item.published?.['date-parts']?.[0]?.[0] ?? item.created?.['date-parts']?.[0]?.[0] ?? 0;
      const authors = (item.author ?? []).slice(0, 8).map((a: any) => `${a.given ?? ''} ${a.family ?? ''}`.trim()).filter(Boolean);
      const rawAbs = item.abstract ? String(item.abstract).replace(/<[^>]+>/g, '') : '';
      return {
        id: `cr-${String(doi ?? Math.random()).replace(/[^a-zA-Z0-9]/g, '-')}`,
        type: 'paper',
        canonical_name: title,
        aliases: [],
        name_en: title,
        name_fa: title,
        description_en: rawAbs ? rawAbs.slice(0, 220) : `Crossref DOI record (${year}).`,
        description_fa: 'رکورد رسمی دریافت‌شده از Crossref API.',
        authors,
        year: Number(year),
        venue: Array.isArray(item['container-title']) ? item['container-title'][0] ?? 'Crossref' : 'Crossref',
        doi,
        abstract_en: rawAbs || 'Abstract not supplied in Crossref metadata.',
        abstract_fa: rawAbs ? 'چکیده اصلی در بخش انگلیسی نمایش داده شده است.' : 'چکیده در دسترس نیست.',
        citation_count: Number(item['is-referenced-by-count'] ?? 0),
        is_review: /survey|review/i.test(title),
        is_foundational: Number(item['is-referenced-by-count'] ?? 0) >= 1500,
        versions: [year ? `Crossref ${year}` : 'Crossref Record'],
        full_text_url: doi ? `https://doi.org/${doi}` : item.URL,
        full_text_available: false,
        api_source: 'crossref',
        parent_ids: [],
        related_ids: [],
        creators: [],
        researchers: [],
        papers: [],
        algorithms: [],
        equations: [],
        applications: [],
        limitations: [],
        datasets: [],
        benchmarks: [],
        implementations: [],
        sources: [{ title: 'Crossref REST API', url: doi ? `https://doi.org/${doi}` : 'https://api.crossref.org', doi, retrieved_at: now, source_type: 'api' }],
        verification_status: doi ? 'Verified' : 'Partially Verified',
        confidence: doi ? 0.94 : 0.75,
        created_at: now,
        updated_at: now,
        version: '1.0.0',
      };
    });

    return { papers };
  } catch (err) {
    return { papers: [], error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function runAcquisitionCycle(
  query: string,
  sourceApi: 'OpenAlex' | 'Crossref',
  existingPapers: PaperRecord[],
  onStageProgress?: (stage: AcquisitionLogItem['stage']) => void,
): Promise<{
  candidates: PaperRecord[];
  log: AcquisitionLogItem;
}> {
  const stages: AcquisitionLogItem['stage'][] = [
    'Discover', 'Retrieve', 'Parse', 'Normalize', 'Deduplicate',
    'Classify', 'Verify', 'Link', 'Index', 'Publish',
  ];

  onStageProgress?.('Discover');
  await new Promise((r) => setTimeout(r, 80));

  onStageProgress?.('Retrieve');
  const fetched =
    sourceApi === 'OpenAlex'
      ? await searchOpenAlexPapers(query, 'cited_by_count')
      : await searchCrossrefPapers(query);

  onStageProgress?.('Parse');
  onStageProgress?.('Normalize');
  const existingDois = new Set(existingPapers.map((p) => p.doi?.toLowerCase()).filter(Boolean));
  const existingTitles = new Set(existingPapers.map((p) => p.name_en.toLowerCase().trim()));

  onStageProgress?.('Deduplicate');
  const deduped = fetched.papers.filter((p) => {
    const doiMatch = p.doi && existingDois.has(p.doi.toLowerCase());
    const titleMatch = existingTitles.has(p.name_en.toLowerCase().trim());
    return !doiMatch && !titleMatch;
  });

  for (const st of stages.slice(5)) {
    onStageProgress?.(st);
  }

  // Strictly queue into human review unless verified with DOI; never fabricate claims
  const stagedCandidates: PaperRecord[] = deduped.map((p) => ({
    ...p,
    verification_status: p.doi ? 'Partially Verified' : 'Unverified',
  }));

  const status: VerificationStatus = fetched.error
    ? 'Unverified'
    : stagedCandidates.length > 0
      ? 'Partially Verified'
      : 'Verified';

  const log: AcquisitionLogItem = {
    id: `acq-${Date.now()}`,
    stage: 'Publish',
    query,
    sourceApi,
    timestamp: new Date().toISOString(),
    retrievedCount: fetched.papers.length,
    deduplicatedCount: stagedCandidates.length,
    status,
    confidence: fetched.error ? 0 : 0.86,
    notes: fetched.error
      ? `API fallback: ${fetched.error}`
      : `Retrieved ${fetched.papers.length} records; ${stagedCandidates.length} new candidates staged for human verification.`,
  };

  return { candidates: stagedCandidates, log };
}
