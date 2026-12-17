import {
  AcquisitionLogItem,
  AlgorithmRecord,
  EngineeringIssueRecord,
  FamilyRecord,
  GlossaryTermRecord,
  GraphEdge,
  Language,
  LearningDepth,
  ModelRecord,
  PaperRecord,
  ResearcherRecord,
  ResearchGapRecord,
  RouteId,
  ThemeMode,
  TimelineEventRecord,
  VerificationStatus,
} from '../../types/atlas';
import { escHtml } from '../i18n';

export interface AtlasViewContext {
  route: RouteId;
  lang: Language;
  theme: ThemeMode;
  models: ModelRecord[];
  families: FamilyRecord[];
  researchers: ResearcherRecord[];
  papers: PaperRecord[];
  algorithms: AlgorithmRecord[];
  issues: EngineeringIssueRecord[];
  timeline: TimelineEventRecord[];
  gaps: ResearchGapRecord[];
  glossary: GlossaryTermRecord[];
  edges: GraphEdge[];
  reviewQueue: PaperRecord[];
  acquisitionLogs: AcquisitionLogItem[];

  selectedModelId: string;
  learningDepth: LearningDepth;
  compareModelIds: string[];
  selectedAlgorithmId: string;
  compareAlgorithmId: string;
  algorithmCompareMode: boolean;
  algorithmParams: Record<string, Record<string, number>>;

  // Actions
  navigate: (route: RouteId, modelId?: string) => void;
  setLearningDepth: (depth: LearningDepth) => void;
  focusInSpatial: (modelId: string) => void;
  openGlossaryModal: (termId: string) => void;
  openResearcherById: (id: string) => void;
  toggleCompareModel: (modelId: string) => void;
  addCustomModel: (model: ModelRecord) => void;
  addCustomFamily: (family: FamilyRecord) => void;
  approveQueuedPaper: (paperId: string) => void;
  rejectQueuedPaper: (paperId: string) => void;
  addPapersToCorpus: (papers: PaperRecord[]) => void;
  recordAcquisitionRun: (candidates: PaperRecord[], log: AcquisitionLogItem) => void;
  exportAtlasJson: () => void;
  importAtlasJson: (file: File) => Promise<string>;
}

export function renderVerificationBadge(status: VerificationStatus, lang: Language): string {
  const cls =
    status === 'Verified'
      ? 'status-verified'
      : status === 'Partially Verified'
        ? 'status-partial'
        : 'status-disputed';
  const labels: Record<VerificationStatus, { en: string; fa: string }> = {
    Verified: { en: 'Verified', fa: 'تأییدشده' },
    'Partially Verified': { en: 'Partially Verified', fa: 'تأیید نسبی' },
    Unverified: { en: 'Unverified', fa: 'تأییدنشده' },
    Disputed: { en: 'Disputed', fa: 'مورد مناقشه' },
    Outdated: { en: 'Outdated', fa: 'منسوخ' },
  };
  const label = lang === 'fa' ? labels[status].fa : labels[status].en;
  const mark = status === 'Verified' ? '◆' : status === 'Partially Verified' ? '◈' : '◇';
  return `<span class="mono-num ${cls}" style="font-size:0.78rem;font-weight:600">${mark} ${escHtml(label)}</span>`;
}

export function linkifyGlossaryText(
  text: string,
  glossary: GlossaryTermRecord[],
): string {
  let html = escHtml(text);
  const terms: { id: string; pattern: string }[] = [
    { id: 'glo-attention', pattern: 'Self-Attention' },
    { id: 'glo-kv-cache', pattern: 'KV Cache' },
    { id: 'glo-kv-cache', pattern: 'KV-cache' },
    { id: 'glo-do-calculus', pattern: 'do-Calculus' },
    { id: 'glo-equivariance', pattern: 'SE\\(3\\)' },
    { id: 'glo-elbo', pattern: 'ELBO' },
    { id: 'glo-calibration', pattern: 'Calibration' },
    { id: 'glo-hippo', pattern: 'HiPPO' },
    { id: 'glo-collocation', pattern: 'Collocation' },
  ];
  const validIds = new Set(glossary.map((g) => g.id));
  for (const t of terms) {
    if (!validIds.has(t.id)) continue;
    const re = new RegExp(`\\b(${t.pattern})\\b`, 'i');
    html = html.replace(
      re,
      `<button type="button" class="glossary-term-btn" data-glossary-id="${t.id}">$1</button>`,
    );
  }
  return html;
}
