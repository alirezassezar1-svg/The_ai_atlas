import { INITIAL_ALGORITHMS } from '../data/algorithms';
import { INITIAL_FAMILIES } from '../data/families';
import { INITIAL_MODELS } from '../data/models';
import { INITIAL_PAPERS } from '../data/papers';
import { INITIAL_RESEARCHERS } from '../data/researchers';
import { INITIAL_ENGINEERING_ISSUES } from '../data/studioAndIssues';
import {
  INITIAL_GLOSSARY,
  INITIAL_GRAPH_EDGES,
  INITIAL_RESEARCH_GAPS,
  INITIAL_TIMELINE,
} from '../data/timelineGapsGlossary';
import { runAcquisitionCycle, searchCrossrefPapers, searchOpenAlexPapers } from '../services/papersApi';
import {
  FullAtlasSnapshot,
  loadLanguagePreference,
  loadPersistedAtlasState,
  loadThemePreference,
  saveLanguagePreference,
  savePersistedAtlasState,
  saveThemePreference,
} from '../services/storage';
import { runAtlasValidationSuite } from '../services/validation';
import {
  AcquisitionLogItem,
  FamilyRecord,
  GraphEdge,
  Language,
  LearningDepth,
  ModelRecord,
  PaperRecord,
  RouteId,
  ThemeMode,
} from '../types/atlas';
import { AtlasSpatialScene } from '../xr/AtlasSpatialScene';
import {
  ChromeRenderOptions,
  renderGlossaryModal,
  renderNavigationDrawer,
  renderSearchModal,
  renderTopbar,
} from './components/shellChrome';
import {
  AtlasControllerActions,
  attachDynamicViewControls,
  bindGlobalDelegation,
} from './events/bindAtlasEvents';
import {
  AcquisitionUiState,
  AtlasViewContext,
  GraphUiState,
  PapersUiState,
  renderAcquisitionAndAboutView,
  renderAlgorithmsLabView,
  renderComparisonView,
  renderConstructionStudioView,
  renderDomainPortalView,
  renderFamiliesView,
  renderGapsView,
  renderGlossaryView,
  renderHomeView,
  renderKnowledgeGraphView,
  renderModelDetailView,
  renderModelsListView,
  renderPapersView,
  renderResearchersView,
  renderTimelineView,
} from './views';

export class AtlasApp {
  private root: HTMLElement;
  private spatialScene: AtlasSpatialScene | null;

  private route: RouteId = 'home';
  private lang: Language = loadLanguagePreference();
  private theme: ThemeMode = loadThemePreference();
  private spatialMode = false;
  private drawerOpen = false;
  private searchOpen = false;
  private searchQuery = '';
  private searchType = 'all';
  private activeGlossaryId: string | null = null;

  private models: ModelRecord[] = [...INITIAL_MODELS];
  private families: FamilyRecord[] = [...INITIAL_FAMILIES];
  private papers: PaperRecord[] = [...INITIAL_PAPERS];
  private edges: GraphEdge[] = [...INITIAL_GRAPH_EDGES];
  private reviewQueue: PaperRecord[] = [];
  private acquisitionLogs: AcquisitionLogItem[] = [];

  private selectedModelId = 'mod-transformer';
  private modelDetailMode = false;
  private learningDepth: LearningDepth = 'intermediate';
  private compareModelIds: string[] = ['mod-transformer', 'mod-mamba', 'mod-resnet'];
  private focusedResearcherId: string | undefined;

  private modelsFilter = { familyId: 'all', status: 'all', query: '' };
  private familiesFilter = { cluster: 'all', query: '' };
  private researchersQuery = '';
  private glossaryQuery = '';
  private timelineEra = 'all';
  private issuesFilter = { stage: 'all', query: '' };

  private selectedAlgorithmId = 'alg-adam';
  private compareAlgorithmId = 'alg-gd';
  private algorithmCompareMode = false;
  private algCategory = 'all';
  private algQuery = '';
  private algorithmParams: Record<string, Record<string, number>> = {};

  private graphState: GraphUiState = {
    layout: 'force',
    nodeType: 'all',
    relationType: 'all',
    maxYear: 2026,
    focusedNodeId: 'mod-transformer',
    hops: 'all',
    zoom: 1,
    panX: 0,
    panY: 0,
  };

  private papersState: PapersUiState = {
    localQuery: '',
    filterMode: 'all',
    sortBy: 'citations',
    apiQuery: '',
    apiSource: 'openalex',
    apiLoading: false,
    apiError: '',
    apiResults: [],
  };

  private acqState: AcquisitionUiState = {
    query: 'Physics-Informed Neural Networks',
    sourceApi: 'OpenAlex',
    running: false,
    activeStage: '',
    importStatus: '',
    validationResult: null,
  };

  private panSession = { active: false, x: 0, y: 0, origX: 0, origY: 0 };

  constructor(root: HTMLElement, spatialScene: AtlasSpatialScene | null) {
    this.root = root;
    this.spatialScene = spatialScene;
    this.applyDocumentThemeAndLang();
    bindGlobalDelegation(this.root, this.createActions());
    this.render();
    void this.hydrateFromStorage();
  }

  private async hydrateFromStorage() {
    const saved = await loadPersistedAtlasState();
    if (!saved) return;
    const mergeUnique = <T extends { id: string }>(target: T[], incoming?: T[]) => {
      const seen = new Set(target.map((x) => x.id));
      incoming?.forEach((item) => {
        if (!seen.has(item.id)) target.push(item);
      });
    };
    mergeUnique(this.models, saved.customModels);
    mergeUnique(this.families, saved.customFamilies);
    mergeUnique(this.papers, saved.customPapers);
    mergeUnique(this.edges, saved.customEdges);
    if (Array.isArray(saved.reviewQueuePapers)) this.reviewQueue = saved.reviewQueuePapers;
    if (Array.isArray(saved.acquisitionLogs)) this.acquisitionLogs = saved.acquisitionLogs;
    this.render();
  }

  private persistState() {
    const baseModelIds = new Set(INITIAL_MODELS.map((m) => m.id));
    const baseFamIds = new Set(INITIAL_FAMILIES.map((f) => f.id));
    const basePaperIds = new Set(INITIAL_PAPERS.map((p) => p.id));
    const baseEdgeIds = new Set(INITIAL_GRAPH_EDGES.map((e) => e.id));

    void savePersistedAtlasState({
      customModels: this.models.filter((m) => !baseModelIds.has(m.id)),
      customFamilies: this.families.filter((f) => !baseFamIds.has(f.id)),
      customPapers: this.papers.filter((p) => !basePaperIds.has(p.id)),
      customEdges: this.edges.filter((e) => !baseEdgeIds.has(e.id)),
      reviewQueuePapers: this.reviewQueue,
      acquisitionLogs: this.acquisitionLogs,
      updatedAt: new Date().toISOString(),
    });
  }

  private applyDocumentThemeAndLang() {
    const html = document.documentElement;
    html.lang = this.lang;
    html.dir = this.lang === 'fa' ? 'rtl' : 'ltr';
    html.classList.toggle('light', this.theme === 'light');
    html.classList.toggle('dark', this.theme === 'dark');

    const isSpatial = this.route === 'home' && this.spatialMode;
    html.classList.toggle('spatial-active', isSpatial);
    html.classList.toggle('encyclopedia-active', !isSpatial);

    if (this.spatialScene) {
      this.spatialScene.applyTheme(this.theme);
      this.spatialScene.setLanguage(this.lang);
      this.spatialScene.setSpatialCardVisible(isSpatial);
    }
  }

  public toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    saveThemePreference(this.theme);
    this.applyDocumentThemeAndLang();
    this.render();
  }

  public toggleLang() {
    this.lang = this.lang === 'en' ? 'fa' : 'en';
    saveLanguagePreference(this.lang);
    this.applyDocumentThemeAndLang();
    this.render();
  }

  public focusModelFromSpatial(modelId: string) {
    this.selectedModelId = modelId;
    this.spatialScene?.focusModel(modelId);
    if (this.route === 'home' && this.spatialMode) this.render();
  }

  public openModelDossier(modelId: string) {
    this.selectedModelId = modelId;
    this.route = 'models';
    this.modelDetailMode = true;
    this.spatialMode = false;
    this.drawerOpen = false;
    this.searchOpen = false;
    this.applyDocumentThemeAndLang();
    this.render();
    this.scrollMainTop();
  }

  private scrollMainTop() {
    const main = this.root.querySelector('.atlas-main');
    if (main) main.scrollTop = 0;
  }

  private navigateTo(route: RouteId, modelId?: string) {
    this.activeGlossaryId = null;
    this.route = route;
    this.drawerOpen = false;
    this.searchOpen = false;
    if (modelId) {
      this.selectedModelId = modelId;
      this.modelDetailMode = route === 'models';
    } else if (route === 'models') {
      this.modelDetailMode = false;
    }
    if (route !== 'home') this.spatialMode = false;
    this.applyDocumentThemeAndLang();
    this.render();
    this.scrollMainTop();
  }

  private getViewContext(): AtlasViewContext {
    return {
      route: this.route,
      lang: this.lang,
      theme: this.theme,
      models: this.models,
      families: this.families,
      researchers: INITIAL_RESEARCHERS,
      papers: this.papers,
      algorithms: INITIAL_ALGORITHMS,
      issues: INITIAL_ENGINEERING_ISSUES,
      timeline: INITIAL_TIMELINE,
      gaps: INITIAL_RESEARCH_GAPS,
      glossary: INITIAL_GLOSSARY,
      edges: this.edges,
      reviewQueue: this.reviewQueue,
      acquisitionLogs: this.acquisitionLogs,
      selectedModelId: this.selectedModelId,
      learningDepth: this.learningDepth,
      compareModelIds: this.compareModelIds,
      selectedAlgorithmId: this.selectedAlgorithmId,
      compareAlgorithmId: this.compareAlgorithmId,
      algorithmCompareMode: this.algorithmCompareMode,
      algorithmParams: this.algorithmParams,
      navigate: (route, modelId) => this.navigateTo(route, modelId),
      setLearningDepth: (depth) => { this.learningDepth = depth; this.render(); },
      focusInSpatial: (modelId) => {
        this.selectedModelId = modelId;
        this.route = 'home';
        this.spatialMode = true;
        this.spatialScene?.focusModel(modelId);
        this.applyDocumentThemeAndLang();
        this.render();
      },
      openGlossaryModal: (termId) => { this.activeGlossaryId = termId; this.render(); },
      openResearcherById: (id) => {
        this.focusedResearcherId = id;
        this.navigateTo('researchers');
      },
      toggleCompareModel: (modelId) => {
        if (this.compareModelIds.includes(modelId)) {
          if (this.compareModelIds.length > 2) {
            this.compareModelIds = this.compareModelIds.filter((id) => id !== modelId);
          }
        } else {
          this.compareModelIds = [...this.compareModelIds.slice(-3), modelId];
        }
        this.render();
      },
      addCustomModel: (model) => {
        this.models.unshift(model);
        this.selectedModelId = model.id;
        this.modelDetailMode = true;
        this.persistState();
        this.render();
      },
      addCustomFamily: (family) => {
        this.families.push(family);
        this.persistState();
        this.render();
      },
      approveQueuedPaper: (paperId) => {
        const target = this.reviewQueue.find((p) => p.id === paperId);
        if (!target) return;
        this.papers.unshift({ ...target, verification_status: target.doi ? 'Verified' : 'Partially Verified' });
        this.reviewQueue = this.reviewQueue.filter((p) => p.id !== paperId);
        this.persistState();
        this.render();
      },
      rejectQueuedPaper: (paperId) => {
        this.reviewQueue = this.reviewQueue.filter((p) => p.id !== paperId);
        this.persistState();
        this.render();
      },
      addPapersToCorpus: (newPapers) => {
        const ids = new Set(this.papers.map((p) => p.id));
        newPapers.forEach((p) => { if (!ids.has(p.id)) this.papers.unshift(p); });
        this.persistState();
        this.render();
      },
      recordAcquisitionRun: (candidates, log) => {
        const qIds = new Set(this.reviewQueue.map((p) => p.id));
        candidates.forEach((c) => { if (!qIds.has(c.id)) this.reviewQueue.unshift(c); });
        this.acquisitionLogs.unshift(log);
        this.persistState();
        this.render();
      },
      exportAtlasJson: () => this.exportSnapshot(),
      importAtlasJson: (file) => this.importSnapshot(file),
    };
  }

  private exportSnapshot() {
    const snapshot: FullAtlasSnapshot = {
      schemaVersion: '1.0.0',
      exportedAt: new Date().toISOString(),
      families: this.families,
      models: this.models,
      researchers: INITIAL_RESEARCHERS,
      papers: this.papers,
      algorithms: INITIAL_ALGORITHMS,
      engineeringIssues: INITIAL_ENGINEERING_ISSUES,
      timeline: INITIAL_TIMELINE,
      researchGaps: INITIAL_RESEARCH_GAPS,
      glossary: INITIAL_GLOSSARY,
      edges: this.edges,
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `the-ai-atlas-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private async importSnapshot(file: File): Promise<string> {
    try {
      const parsed = JSON.parse(await file.text()) as Partial<FullAtlasSnapshot>;
      let count = 0;
      const pushUnique = <T extends { id?: string; name_en?: string }>(target: T[], items?: T[]) => {
        const ids = new Set(target.map((x) => x.id));
        items?.forEach((item) => {
          if (item.id && item.name_en && !ids.has(item.id)) {
            target.push(item);
            count++;
          }
        });
      };
      pushUnique(this.models, parsed.models);
      pushUnique(this.families, parsed.families);
      pushUnique(this.papers, parsed.papers);
      this.persistState();
      return `Imported ${count} new records safely.`;
    } catch (err) {
      return `Import error: ${err instanceof Error ? err.message : 'Invalid JSON'}`;
    }
  }

  private createActions(): AtlasControllerActions {
    const ctx = () => this.getViewContext();
    return {
      getLang: () => this.lang,
      getGraphState: () => this.graphState,
      getAlgorithmParams: (algId) => this.algorithmParams[algId],
      setAlgorithmParam: (algId, key, value) => {
        this.algorithmParams[algId] = { ...(this.algorithmParams[algId] ?? {}), [key]: value };
      },
      toggleTheme: () => this.toggleTheme(),
      toggleLang: () => this.toggleLang(),
      setDrawerOpen: (open) => { this.drawerOpen = open; this.render(); },
      openSearch: (initialQuery) => {
        if (initialQuery) this.searchQuery = initialQuery;
        this.searchOpen = true;
        this.render();
      },
      closeModalsAndDrawer: () => {
        this.searchOpen = false;
        this.drawerOpen = false;
        this.activeGlossaryId = null;
        this.render();
      },
      hasOpenOverlay: () => Boolean(this.searchOpen || this.drawerOpen || this.activeGlossaryId),
      setSearchQuery: (q) => { this.searchQuery = q; this.render(); },
      setSearchType: (type) => { this.searchType = type; this.render(); },
      setSpatialMode: (enabled) => {
        this.route = 'home';
        this.spatialMode = enabled;
        this.applyDocumentThemeAndLang();
        this.render();
      },
      focusInSpatial: (id) => ctx().focusInSpatial(id),
      openModelDossier: (id) => this.openModelDossier(id),
      exitModelDetail: () => { this.modelDetailMode = false; this.render(); },
      setLearningDepth: (depth) => ctx().setLearningDepth(depth),
      openGlossaryModal: (termId) => ctx().openGlossaryModal(termId),
      openResearcherById: (id) => ctx().openResearcherById(id),
      openAlgorithmInLab: (id) => { this.selectedAlgorithmId = id; this.navigateTo('lab'); },
      selectAlgorithm: (id) => { this.selectedAlgorithmId = id; this.render(); },
      toggleAlgorithmCompare: () => { this.algorithmCompareMode = !this.algorithmCompareMode; this.render(); },
      setCompareAlgorithmId: (id) => { this.compareAlgorithmId = id; this.render(); },
      setAlgCategory: (cat) => { this.algCategory = cat; this.render(); },
      setAlgQuery: (q) => { this.algQuery = q; this.render(); },
      toggleCompareModel: (id) => ctx().toggleCompareModel(id),
      updateModelsFilter: (patch) => { Object.assign(this.modelsFilter, patch); this.render(); },
      updateFamiliesFilter: (patch) => { Object.assign(this.familiesFilter, patch); this.render(); },
      setResearchersQuery: (q) => { this.researchersQuery = q; this.render(); },
      setGlossaryQuery: (q) => { this.glossaryQuery = q; this.render(); },
      setTimelineEra: (era) => { this.timelineEra = era; this.render(); },
      updateIssuesFilter: (patch) => { Object.assign(this.issuesFilter, patch); this.render(); },
      updateGraphState: (patch, rerender = false) => {
        Object.assign(this.graphState, patch);
        if (rerender) this.render();
      },
      zoomGraph: (action) => {
        if (action === 'in') this.graphState.zoom = Math.min(2.6, this.graphState.zoom * 1.18);
        else if (action === 'out') this.graphState.zoom = Math.max(0.5, this.graphState.zoom * 0.85);
        else { this.graphState.zoom = 1; this.graphState.panX = 0; this.graphState.panY = 0; }
        this.render();
      },
      registerCustomModel: (model) => ctx().addCustomModel(model),
      registerCustomFamily: (fam) => ctx().addCustomFamily(fam),
      getNextFamilyIndex: () => this.families.length + 1,
      updatePapersFilter: (patch) => { Object.assign(this.papersState, patch); this.render(); },
      queryRemotePapers: async (query, source) => {
        this.papersState = { ...this.papersState, apiQuery: query, apiSource: source, apiLoading: true, apiError: '' };
        this.render();
        const res = source === 'openalex' ? await searchOpenAlexPapers(query) : await searchCrossrefPapers(query);
        this.papersState = { ...this.papersState, apiLoading: false, apiError: res.error ?? '', apiResults: res.papers };
        this.render();
      },
      saveRemotePaperToCorpus: (paperId) => {
        const p = this.papersState.apiResults.find((x) => x.id === paperId);
        if (p) ctx().addPapersToCorpus([p]);
      },
      runAcquisition: async (query, source) => {
        this.acqState = { ...this.acqState, query, sourceApi: source, running: true, activeStage: 'Discover' };
        this.render();
        const result = await runAcquisitionCycle(query, source, this.papers, (stage) => {
          this.acqState.activeStage = stage;
        });
        this.acqState.running = false;
        this.acqState.activeStage = 'Publish';
        ctx().recordAcquisitionRun(result.candidates, result.log);
      },
      approveQueuedPaper: (id) => ctx().approveQueuedPaper(id),
      rejectQueuedPaper: (id) => ctx().rejectQueuedPaper(id),
      exportAtlasJson: () => ctx().exportAtlasJson(),
      importAtlasFile: async (file) => {
        this.acqState.importStatus = await this.importSnapshot(file);
        this.render();
      },
      runValidation: () => {
        this.acqState.validationResult = runAtlasValidationSuite({
          models: this.models,
          families: this.families,
          algorithms: INITIAL_ALGORITHMS,
          researchers: INITIAL_RESEARCHERS,
          papers: this.papers,
          issues: INITIAL_ENGINEERING_ISSUES,
          timeline: INITIAL_TIMELINE,
          gaps: INITIAL_RESEARCH_GAPS,
          glossary: INITIAL_GLOSSARY,
        });
        this.render();
      },
      navigate: (route, modelId) => this.navigateTo(route, modelId),
      handleSearchHit: (rType, rId) => {
        this.searchOpen = false;
        if (rType === 'model') this.openModelDossier(rId);
        else if (rType === 'researcher') { this.focusedResearcherId = rId; this.navigateTo('researchers'); }
        else if (rType === 'algorithm') { this.selectedAlgorithmId = rId; this.navigateTo('lab'); }
        else if (rType === 'family') this.navigateTo('families');
        else if (rType === 'paper') this.navigateTo('papers');
        else if (rType === 'engineering_issue') this.navigateTo('studio');
        else if (rType === 'glossary') this.navigateTo('glossary');
      },
      rerender: () => this.render(),
    };
  }

  private renderMainView(ctx: AtlasViewContext): string {
    switch (this.route) {
      case 'home':
        return renderHomeView(ctx, this.spatialMode);
      case 'models': {
        if (this.modelDetailMode) {
          const m = this.models.find((x) => x.id === this.selectedModelId) ?? this.models[0];
          return renderModelDetailView(ctx, m);
        }
        return renderModelsListView(ctx, this.modelsFilter);
      }
      case 'families':
        return renderFamiliesView(ctx, this.familiesFilter);
      case 'graph':
        return renderKnowledgeGraphView(ctx, this.graphState);
      case 'algorithms':
      case 'lab':
        return renderAlgorithmsLabView(ctx, this.algCategory, this.algQuery);
      case 'studio':
        return renderConstructionStudioView(ctx, this.issuesFilter.stage, this.issuesFilter.query);
      case 'comparison':
        return renderComparisonView(ctx);
      case 'temporal':
      case 'causal':
      case 'memory':
      case 'cognitive':
        return renderDomainPortalView(ctx, this.route);
      case 'researchers':
        return renderResearchersView(ctx, this.researchersQuery, this.focusedResearcherId);
      case 'papers':
        return renderPapersView(ctx, this.papersState);
      case 'timeline':
        return renderTimelineView(ctx, this.timelineEra);
      case 'gaps':
        return renderGapsView(ctx);
      case 'glossary':
        return renderGlossaryView(ctx, this.glossaryQuery);
      case 'acquisition':
      case 'about':
        return renderAcquisitionAndAboutView(ctx, this.route, this.acqState);
    }
  }

  public render() {
    const activeEl = document.activeElement as HTMLInputElement | null;
    const activeId = activeEl?.id;
    const selStart = typeof activeEl?.selectionStart === 'number' ? activeEl.selectionStart : null;

    const ctx = this.getViewContext();
    const passthrough = this.route === 'home' && this.spatialMode;
    const chromeOpts: ChromeRenderOptions = {
      route: this.route,
      lang: this.lang,
      theme: this.theme,
      spatialMode: this.spatialMode,
      drawerOpen: this.drawerOpen,
      searchOpen: this.searchOpen,
      searchQuery: this.searchQuery,
      searchType: this.searchType,
      activeGlossaryId: this.activeGlossaryId,
      models: this.models,
      families: this.families,
      papers: this.papers,
    };

    this.root.innerHTML = `
      ${renderTopbar(chromeOpts)}
      <main class="atlas-main ${passthrough ? 'spatial-passthrough' : ''}">
        ${this.renderMainView(ctx)}
      </main>
      ${renderNavigationDrawer(chromeOpts)}
      ${renderSearchModal(chromeOpts)}
      ${renderGlossaryModal(chromeOpts)}
    `;

    attachDynamicViewControls(this.root, this.createActions(), this.panSession);

    if (activeId) {
      const nextEl = document.getElementById(activeId) as HTMLInputElement | null;
      if (nextEl) {
        nextEl.focus();
        if (selStart !== null && typeof nextEl.setSelectionRange === 'function') {
          try {
            nextEl.setSelectionRange(selStart, selStart);
          } catch {
            // ignore non-text inputs
          }
        }
      }
    }
  }
}
