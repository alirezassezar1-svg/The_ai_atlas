import {
  AlgorithmRecord,
  EngineeringIssueRecord,
  FamilyRecord,
  GlossaryTermRecord,
  Language,
  ModelRecord,
  PaperRecord,
  ResearcherRecord,
  ResearchGapRecord,
  TimelineEventRecord,
} from '../types/atlas';

export interface SearchableCorpus {
  models: ModelRecord[];
  families: FamilyRecord[];
  algorithms: AlgorithmRecord[];
  researchers: ResearcherRecord[];
  papers: PaperRecord[];
  issues: EngineeringIssueRecord[];
  timeline: TimelineEventRecord[];
  gaps: ResearchGapRecord[];
  glossary: GlossaryTermRecord[];
}

export interface SearchHit {
  id: string;
  recordType: string;
  title: string;
  subtitle: string;
  score: number;
  year?: number;
  domain?: string;
}

function normalizeQuery(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064A\u06CC]/g, 'ی')
    .replace(/[\u0643\u06A9]/g, 'ک')
    .replace(/[\u064B-\u065F\u200C]/g, '')
    .trim();
}

function levenshtein(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 3) return 4;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[b.length];
}

function scoreFields(query: string, primaryFields: string[], secondaryFields: string[]): number {
  if (!query) return 1;
  const q = normalizeQuery(query);
  const terms = q.split(/\s+/).filter(Boolean);
  let total = 0;

  for (const term of terms) {
    let termBest = 0;
    for (const raw of primaryFields) {
      const f = normalizeQuery(raw);
      if (!f) continue;
      if (f === term) termBest = Math.max(termBest, 100);
      else if (f.startsWith(term)) termBest = Math.max(termBest, 80);
      else if (f.includes(term)) termBest = Math.max(termBest, 60);
      else if (term.length >= 4) {
        const words = f.split(/\s+/);
        for (const w of words) {
          const dist = levenshtein(term, w);
          if (dist <= 1) termBest = Math.max(termBest, 42);
          else if (dist === 2 && term.length >= 6) termBest = Math.max(termBest, 24);
        }
      }
    }
    for (const raw of secondaryFields) {
      const f = normalizeQuery(raw);
      if (!f) continue;
      if (f.includes(term)) termBest = Math.max(termBest, 30);
    }
    if (termBest === 0) return 0;
    total += termBest;
  }
  return total;
}

export function searchAtlas(
  corpus: SearchableCorpus,
  query: string,
  lang: Language,
  typeFilter: string = 'all',
): SearchHit[] {
  const hits: SearchHit[] = [];
  const q = query.trim();

  if (typeFilter === 'all' || typeFilter === 'model') {
    for (const m of corpus.models) {
      const score = scoreFields(
        q,
        [m.name_en, m.name_fa, m.acronym, m.canonical_name, ...m.aliases],
        [
          m.description_en, m.description_fa, m.research_domain.en, m.research_domain.fa,
          ...m.algorithms, ...m.applications, ...m.creators, ...m.papers,
        ],
      );
      if (score > 0) {
        hits.push({
          id: m.id,
          recordType: 'model',
          title: lang === 'fa' ? m.name_fa : m.name_en,
          subtitle: `${m.acronym} · ${m.first_publication_year} · ${lang === 'fa' ? m.research_domain.fa : m.research_domain.en}`,
          score,
          year: m.first_publication_year,
          domain: m.family_id,
        });
      }
    }
  }

  if (typeFilter === 'all' || typeFilter === 'family') {
    for (const f of corpus.families) {
      const score = scoreFields(
        q,
        [f.name_en, f.name_fa, f.canonical_name],
        [f.description_en, f.description_fa, ...f.subfamilies.flatMap((s) => [s.en, s.fa])],
      );
      if (score > 0) {
        hits.push({
          id: f.id,
          recordType: 'family',
          title: lang === 'fa' ? f.name_fa : f.name_en,
          subtitle: lang === 'fa' ? f.description_fa : f.description_en,
          score: score * 0.9,
        });
      }
    }
  }

  if (typeFilter === 'all' || typeFilter === 'algorithm') {
    for (const a of corpus.algorithms) {
      const score = scoreFields(
        q,
        [a.name_en, a.name_fa, a.canonical_name],
        [a.description_en, a.description_fa, a.category, a.math_formula],
      );
      if (score > 0) {
        hits.push({
          id: a.id,
          recordType: 'algorithm',
          title: lang === 'fa' ? a.name_fa : a.name_en,
          subtitle: `${a.category} · ${a.time_complexity}`,
          score: score * 0.92,
        });
      }
    }
  }

  if (typeFilter === 'all' || typeFilter === 'researcher') {
    for (const r of corpus.researchers) {
      const score = scoreFields(
        q,
        [r.name_en, r.name_fa, ...r.aliases],
        [r.description_en, r.description_fa, ...r.affiliations, r.specialty.en, r.specialty.fa],
      );
      if (score > 0) {
        hits.push({
          id: r.id,
          recordType: 'researcher',
          title: lang === 'fa' ? r.name_fa : r.name_en,
          subtitle: `${r.affiliations[0] ?? ''} · ${lang === 'fa' ? r.specialty.fa : r.specialty.en}`,
          score: score * 0.94,
        });
      }
    }
  }

  if (typeFilter === 'all' || typeFilter === 'paper') {
    for (const p of corpus.papers) {
      const score = scoreFields(
        q,
        [p.name_en, p.name_fa, p.doi ?? '', p.arxiv_id ?? ''],
        [...p.authors, p.abstract_en, p.abstract_fa, String(p.year), p.venue],
      );
      if (score > 0) {
        hits.push({
          id: p.id,
          recordType: 'paper',
          title: lang === 'fa' ? p.name_fa : p.name_en,
          subtitle: `${p.authors.slice(0, 2).join(', ')} · ${p.year} · ${p.venue}`,
          score: score * 0.9,
          year: p.year,
        });
      }
    }
  }

  if (typeFilter === 'all' || typeFilter === 'engineering_issue') {
    for (const iss of corpus.issues) {
      const score = scoreFields(
        q,
        [iss.name_en, iss.name_fa],
        [iss.description_en, iss.description_fa, iss.common_stage],
      );
      if (score > 0) {
        hits.push({
          id: iss.id,
          recordType: 'engineering_issue',
          title: lang === 'fa' ? iss.name_fa : iss.name_en,
          subtitle: iss.common_stage,
          score: score * 0.85,
        });
      }
    }
  }

  if (typeFilter === 'all' || typeFilter === 'glossary') {
    for (const g of corpus.glossary) {
      const score = scoreFields(
        q,
        [g.name_en, g.name_fa, g.symbol ?? ''],
        [g.description_en, g.description_fa],
      );
      if (score > 0) {
        hits.push({
          id: g.id,
          recordType: 'glossary',
          title: lang === 'fa' ? g.name_fa : g.name_en,
          subtitle: lang === 'fa' ? g.description_fa : g.description_en,
          score: score * 0.85,
        });
      }
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, 60);
}

export function getSearchSuggestions(corpus: SearchableCorpus, prefix: string, lang: Language): string[] {
  const q = normalizeQuery(prefix);
  if (q.length < 2) return [];
  const pool = new Set<string>();
  corpus.models.forEach((m) => {
    pool.add(lang === 'fa' ? m.name_fa : m.name_en);
    if (m.acronym) pool.add(m.acronym);
  });
  corpus.algorithms.forEach((a) => pool.add(lang === 'fa' ? a.name_fa : a.name_en));
  corpus.researchers.forEach((r) => pool.add(lang === 'fa' ? r.name_fa : r.name_en));
  return Array.from(pool)
    .filter((label) => normalizeQuery(label).includes(q))
    .slice(0, 8);
}
