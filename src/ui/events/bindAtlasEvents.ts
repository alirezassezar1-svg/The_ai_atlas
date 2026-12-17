import { INITIAL_ALGORITHMS } from '../../data/algorithms';
import { INITIAL_MODELS } from '../../data/models';
import { runAlgorithmSimulation } from '../../data/labSimulators';
import {
  AlgorithmRecord,
  FamilyRecord,
  Language,
  LearningDepth,
  ModelRecord,
  RouteId,
} from '../../types/atlas';
import { escHtml } from '../i18n';
import { renderLabSimulationSvg } from '../svgCharts';
import { GraphUiState, PapersUiState } from '../views';

export interface AtlasControllerActions {
  getLang: () => Language;
  getGraphState: () => GraphUiState;
  getAlgorithmParams: (algId: string) => Record<string, number> | undefined;
  setAlgorithmParam: (algId: string, key: string, value: number) => void;

  toggleTheme: () => void;
  toggleLang: () => void;
  setDrawerOpen: (open: boolean) => void;
  openSearch: (initialQuery?: string) => void;
  closeModalsAndDrawer: () => void;
  hasOpenOverlay: () => boolean;
  setSearchQuery: (q: string) => void;
  setSearchType: (type: string) => void;

  setSpatialMode: (enabled: boolean) => void;
  focusInSpatial: (modelId: string) => void;
  openModelDossier: (modelId: string) => void;
  exitModelDetail: () => void;
  setLearningDepth: (depth: LearningDepth) => void;
  openGlossaryModal: (termId: string) => void;
  openResearcherById: (id: string) => void;

  openAlgorithmInLab: (algId: string) => void;
  selectAlgorithm: (algId: string) => void;
  toggleAlgorithmCompare: () => void;
  setCompareAlgorithmId: (algId: string) => void;
  setAlgCategory: (cat: string) => void;
  setAlgQuery: (q: string) => void;

  toggleCompareModel: (modelId: string) => void;
  updateModelsFilter: (patch: Partial<{ familyId: string; status: string; query: string }>) => void;
  updateFamiliesFilter: (patch: Partial<{ cluster: string; query: string }>) => void;
  setResearchersQuery: (q: string) => void;
  setGlossaryQuery: (q: string) => void;
  setTimelineEra: (era: string) => void;
  updateIssuesFilter: (patch: Partial<{ stage: string; query: string }>) => void;

  updateGraphState: (patch: Partial<GraphUiState>, rerender?: boolean) => void;
  zoomGraph: (action: 'in' | 'out' | 'reset') => void;

  registerCustomModel: (model: ModelRecord) => void;
  registerCustomFamily: (family: FamilyRecord) => void;
  getNextFamilyIndex: () => number;

  updatePapersFilter: (patch: Partial<PapersUiState>) => void;
  queryRemotePapers: (query: string, source: 'openalex' | 'crossref') => Promise<void>;
  saveRemotePaperToCorpus: (paperId: string) => void;

  runAcquisition: (query: string, source: 'OpenAlex' | 'Crossref') => Promise<void>;
  approveQueuedPaper: (paperId: string) => void;
  rejectQueuedPaper: (paperId: string) => void;
  exportAtlasJson: () => void;
  importAtlasFile: (file: File) => Promise<void>;
  runValidation: () => void;

  navigate: (route: RouteId, modelId?: string) => void;
  handleSearchHit: (recordType: string, id: string) => void;
  rerender: () => void;
}

export function attachDynamicViewControls(
  root: HTMLElement,
  actions: AtlasControllerActions,
  panSession: { active: boolean; x: number; y: number; origX: number; origY: number },
): void {
  // Live sliders inside Algorithm Lab update SVG + metrics in place without wiping slider focus
  root.querySelectorAll<HTMLInputElement>('input[data-alg-param]').forEach((slider) => {
    slider.addEventListener('input', () => {
      const algId = slider.dataset.algId!;
      const key = slider.dataset.algParam!;
      const slot = slider.dataset.slot!;
      const val = parseFloat(slider.value);
      actions.setAlgorithmParam(algId, key, val);

      const readout = root.querySelector(`[data-param-readout="${slot}-${key}"]`);
      if (readout) readout.textContent = String(val);

      const alg: AlgorithmRecord | undefined = INITIAL_ALGORITHMS.find((a) => a.id === algId);
      if (!alg) return;

      const merged: Record<string, number> = {};
      alg.parameters.forEach((p) => {
        merged[p.key] = p.defaultValue;
      });
      Object.assign(merged, actions.getAlgorithmParams(algId) ?? {});

      const sim = runAlgorithmSimulation(alg.id, merged);
      const container = document.getElementById(`lab-sim-output-${slot}`);
      if (container) {
        const lang = actions.getLang();
        container.innerHTML = `
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:baseline; gap:8px; margin-bottom:8px;">
            <strong style="color:var(--void-primary);">${escHtml(lang === 'fa' ? sim.title_fa : sim.title_en)}</strong>
            <span style="font-size:0.84rem; color:var(--void-muted);">${escHtml(lang === 'fa' ? sim.summary_fa : sim.summary_en)}</span>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:14px; margin-bottom:10px;">
            ${sim.metrics
              .map(
                (m) =>
                  `<div class="mono-num" style="font-size:0.82rem;"><span style="color:var(--void-muted);">${escHtml(m.label)}:</span> <strong style="color:var(--void-text);">${escHtml(m.value)}</strong></div>`,
              )
              .join('')}
          </div>
          ${renderLabSimulationSvg(sim)}
        `;
      }
    });
  });

  // Graph pan/zoom interactions
  const kgStage = document.getElementById('kg-svg-stage');
  if (kgStage) {
    kgStage.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('[data-graph-node]')) return;
      const gs = actions.getGraphState();
      panSession.active = true;
      panSession.x = e.clientX;
      panSession.y = e.clientY;
      panSession.origX = gs.panX;
      panSession.origY = gs.panY;
      kgStage.setPointerCapture(e.pointerId);
    });
    kgStage.addEventListener('pointermove', (e) => {
      if (!panSession.active) return;
      const panX = panSession.origX + (e.clientX - panSession.x);
      const panY = panSession.origY + (e.clientY - panSession.y);
      actions.updateGraphState({ panX, panY }, false);
      const gs = actions.getGraphState();
      const vp = document.getElementById('kg-viewport');
      if (vp) {
        vp.setAttribute(
          'transform',
          `translate(${gs.panX.toFixed(1)}, ${gs.panY.toFixed(1)}) scale(${gs.zoom.toFixed(2)})`,
        );
      }
    });
    kgStage.addEventListener('pointerup', () => {
      panSession.active = false;
    });
    kgStage.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const gs = actions.getGraphState();
        const delta = e.deltaY < 0 ? 1.12 : 0.9;
        const zoom = Math.max(0.5, Math.min(2.6, gs.zoom * delta));
        actions.updateGraphState({ zoom }, false);
        const vp = document.getElementById('kg-viewport');
        if (vp) {
          vp.setAttribute(
            'transform',
            `translate(${gs.panX.toFixed(1)}, ${gs.panY.toFixed(1)}) scale(${zoom.toFixed(2)})`,
          );
        }
      },
      { passive: false },
    );
  }

  // Graph year slider
  const yearSlider = document.getElementById('graph-filter-year') as HTMLInputElement | null;
  if (yearSlider) {
    yearSlider.addEventListener('input', () => {
      actions.updateGraphState({ maxYear: Number(yearSlider.value) }, false);
      const lbl = document.getElementById('graph-year-val');
      if (lbl) lbl.textContent = yearSlider.value;
    });
    yearSlider.addEventListener('change', () => actions.rerender());
  }

  // Filter inputs & selects
  const bindInput = (id: string, cb: (val: string) => void) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (el) el.addEventListener('input', () => cb(el.value));
  };
  const bindSelect = (id: string, cb: (val: string) => void) => {
    const el = document.getElementById(id) as HTMLSelectElement | null;
    if (el) el.addEventListener('change', () => cb(el.value));
  };

  bindInput('global-search-input', (v) => actions.setSearchQuery(v));
  bindSelect('global-search-type', (v) => actions.setSearchType(v));
  bindInput('models-filter-query', (v) => actions.updateModelsFilter({ query: v }));
  bindSelect('models-filter-family', (v) => actions.updateModelsFilter({ familyId: v }));
  bindSelect('models-filter-status', (v) => actions.updateModelsFilter({ status: v }));
  bindInput('families-filter-query', (v) => actions.updateFamiliesFilter({ query: v }));
  bindSelect('families-filter-cluster', (v) => actions.updateFamiliesFilter({ cluster: v }));
  bindInput('researchers-filter-query', (v) => actions.setResearchersQuery(v));
  bindInput('glossary-filter-query', (v) => actions.setGlossaryQuery(v));
  bindSelect('timeline-filter-era', (v) => actions.setTimelineEra(v));
  bindInput('alg-filter-query', (v) => actions.setAlgQuery(v));
  bindSelect('alg-filter-cat', (v) => actions.setAlgCategory(v));
  bindSelect('alg-compare-select', (v) => actions.setCompareAlgorithmId(v));
  bindInput('issues-filter-query', (v) => actions.updateIssuesFilter({ query: v }));
  bindSelect('issues-filter-stage', (v) => actions.updateIssuesFilter({ stage: v }));
  bindInput('papers-local-query', (v) => actions.updatePapersFilter({ localQuery: v }));
  bindSelect('papers-filter-mode', (v) =>
    actions.updatePapersFilter({ filterMode: v as PapersUiState['filterMode'] }),
  );
  bindSelect('papers-sort-by', (v) =>
    actions.updatePapersFilter({ sortBy: v as PapersUiState['sortBy'] }),
  );
  bindSelect('graph-filter-nodetype', (v) => actions.updateGraphState({ nodeType: v }, true));
  bindSelect('graph-filter-rel', (v) => actions.updateGraphState({ relationType: v }, true));
  bindSelect('graph-filter-hops', (v) =>
    actions.updateGraphState({ hops: v as GraphUiState['hops'] }, true),
  );

  // Forms: Add Model, Add Family, Live Papers API, Autonomous Acquisition, JSON Import
  const addModelForm = document.getElementById('add-model-form') as HTMLFormElement | null;
  if (addModelForm) {
    addModelForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(addModelForm);
      const nameEn = String(fd.get('name_en') ?? '').trim();
      const nameFa = String(fd.get('name_fa') ?? '').trim();
      if (!nameEn || !nameFa) return;
      const base = INITIAL_MODELS[0];
      const newModel: ModelRecord = {
        ...JSON.parse(JSON.stringify(base)),
        id: `mod-custom-${Date.now()}`,
        canonical_name: nameEn,
        acronym: String(fd.get('acronym') ?? nameEn.slice(0, 6)).toUpperCase(),
        aliases: [],
        name_en: nameEn,
        name_fa: nameFa,
        description_en: String(fd.get('description_en') ?? ''),
        description_fa: String(fd.get('description_fa') ?? ''),
        first_publication_year: Number(fd.get('year') ?? 2025),
        family_id: String(fd.get('family_id') ?? 'fam-deep-learning'),
        equations: [String(fd.get('equation') ?? 'y = f_theta(x)')],
        sources: [
          {
            title: 'User Registered Primary Source',
            url: String(fd.get('source_url') ?? 'https://arxiv.org/'),
            retrieved_at: new Date().toISOString().slice(0, 10),
            source_type: 'reference',
          },
        ],
        verification_status: 'Partially Verified',
        confidence: 0.78,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      actions.registerCustomModel(newModel);
    });
  }

  const addFamForm = document.getElementById('add-family-form') as HTMLFormElement | null;
  if (addFamForm) {
    addFamForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(addFamForm);
      const nameEn = String(fd.get('name_en') ?? '').trim();
      const nameFa = String(fd.get('name_fa') ?? '').trim();
      if (!nameEn || !nameFa) return;
      const parentId = String(fd.get('parent_id') ?? '');
      const newFam: FamilyRecord = {
        id: `fam-custom-${Date.now()}`,
        type: 'family',
        indexNumber: actions.getNextFamilyIndex(),
        domainCluster: fd.get('domainCluster') as FamilyRecord['domainCluster'],
        canonical_name: nameEn,
        aliases: [],
        name_en: nameEn,
        name_fa: nameFa,
        description_en: String(fd.get('description_en') ?? ''),
        description_fa: String(fd.get('description_fa') ?? ''),
        subfamilies: [{ en: 'Custom Registered Subfamily', fa: 'زیرخانواده ثبت‌شده' }],
        colorHex: '#8FD8FF',
        parent_ids: parentId ? [parentId] : [],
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
        sources: [],
        verification_status: 'Partially Verified',
        confidence: 0.8,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        version: '1.0.0',
      };
      actions.registerCustomFamily(newFam);
    });
  }

  const livePapersForm = document.getElementById('live-papers-api-form') as HTMLFormElement | null;
  if (livePapersForm) {
    livePapersForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (document.getElementById('live-papers-query') as HTMLInputElement).value.trim();
      const src = (document.getElementById('live-papers-source') as HTMLSelectElement).value as
        | 'openalex'
        | 'crossref';
      if (q) void actions.queryRemotePapers(q, src);
    });
  }

  const acqForm = document.getElementById('acq-run-form') as HTMLFormElement | null;
  if (acqForm) {
    acqForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (document.getElementById('acq-query-input') as HTMLInputElement).value.trim();
      const src = (document.getElementById('acq-source-select') as HTMLSelectElement).value as
        | 'OpenAlex'
        | 'Crossref';
      if (q) void actions.runAcquisition(q, src);
    });
  }

  const importInput = document.getElementById('import-atlas-json') as HTMLInputElement | null;
  if (importInput) {
    importInput.addEventListener('change', () => {
      const file = importInput.files?.[0];
      if (file) void actions.importAtlasFile(file);
    });
  }
}

export function bindGlobalDelegation(
  root: HTMLElement,
  actions: AtlasControllerActions,
): void {
  root.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;

    if (target.closest('#toggle-theme-btn')) { actions.toggleTheme(); return; }
    if (target.closest('#toggle-lang-btn')) { actions.toggleLang(); return; }
    if (target.closest('#open-atlas-drawer')) { actions.setDrawerOpen(true); return; }
    if (target.closest('#close-atlas-drawer') || target.id === 'atlas-drawer-backdrop') {
      actions.setDrawerOpen(false);
      return;
    }

    if (target.closest('#open-search-modal') || target.closest('#hero-search-trigger')) {
      const heroInput = document.getElementById('hero-quick-search') as HTMLInputElement | null;
      actions.openSearch(heroInput?.value);
      return;
    }
    if (
      target.closest('#close-search-modal') ||
      target.id === 'search-modal-backdrop' ||
      target.closest('#close-glossary-modal') ||
      target.id === 'glossary-modal-backdrop'
    ) {
      actions.closeModalsAndDrawer();
      return;
    }

    const spatialToggle = target.closest<HTMLElement>('[data-toggle-spatial]');
    if (spatialToggle) {
      actions.setSpatialMode(spatialToggle.dataset.toggleSpatial === 'true');
      return;
    }

    const spatialFocus = target.closest<HTMLElement>('[data-spatial-focus]');
    if (spatialFocus) {
      actions.focusInSpatial(spatialFocus.dataset.spatialFocus!);
      return;
    }

    const openDossier = target.closest<HTMLElement>('[data-open-dossier]');
    if (openDossier) {
      actions.openModelDossier(openDossier.dataset.openDossier!);
      return;
    }

    if (target.closest('#back-to-models')) {
      actions.exitModelDetail();
      return;
    }

    const depthBtn = target.closest<HTMLElement>('[data-set-depth]');
    if (depthBtn) {
      actions.setLearningDepth(depthBtn.dataset.setDepth as LearningDepth);
      return;
    }

    const glossaryBtn = target.closest<HTMLElement>('[data-glossary-id]');
    if (glossaryBtn) {
      actions.openGlossaryModal(glossaryBtn.dataset.glossaryId!);
      return;
    }

    const resBtn = target.closest<HTMLElement>('[data-open-researcher]');
    if (resBtn) {
      actions.openResearcherById(resBtn.dataset.openResearcher!);
      return;
    }

    const algOpen = target.closest<HTMLElement>('[data-open-alg]');
    if (algOpen) {
      actions.openAlgorithmInLab(algOpen.dataset.openAlg!);
      return;
    }

    const selectAlg = target.closest<HTMLElement>('[data-select-alg]');
    if (selectAlg) {
      actions.selectAlgorithm(selectAlg.dataset.selectAlg!);
      return;
    }

    if (target.closest('#toggle-alg-compare')) {
      actions.toggleAlgorithmCompare();
      return;
    }

    const cmpBtn = target.closest<HTMLElement>('[data-toggle-compare]');
    if (cmpBtn) {
      actions.toggleCompareModel(cmpBtn.dataset.toggleCompare!);
      return;
    }

    const graphNode = target.closest<HTMLElement>('[data-graph-node]');
    if (graphNode) {
      actions.updateGraphState({ focusedNodeId: graphNode.dataset.graphNode! }, true);
      return;
    }

    const graphLayout = target.closest<HTMLElement>('[data-graph-layout]');
    if (graphLayout) {
      actions.updateGraphState(
        { layout: graphLayout.dataset.graphLayout as 'force' | 'hierarchical' },
        true,
      );
      return;
    }

    const graphZoom = target.closest<HTMLElement>('[data-graph-zoom]');
    if (graphZoom) {
      actions.zoomGraph(graphZoom.dataset.graphZoom as 'in' | 'out' | 'reset');
      return;
    }

    if (target.closest('#toggle-add-model-form')) {
      const f = document.getElementById('add-model-form');
      if (f) f.style.display = f.style.display === 'none' ? 'block' : 'none';
      return;
    }
    if (target.closest('#cancel-add-model-form')) {
      const f = document.getElementById('add-model-form');
      if (f) f.style.display = 'none';
      return;
    }
    if (target.closest('#toggle-add-family-form')) {
      const f = document.getElementById('add-family-form');
      if (f) f.style.display = f.style.display === 'none' ? 'block' : 'none';
      return;
    }
    if (target.closest('#cancel-add-family-form')) {
      const f = document.getElementById('add-family-form');
      if (f) f.style.display = 'none';
      return;
    }

    const saveRemote = target.closest<HTMLElement>('[data-save-remote-paper]');
    if (saveRemote) {
      actions.saveRemotePaperToCorpus(saveRemote.dataset.saveRemotePaper!);
      return;
    }

    const approveP = target.closest<HTMLElement>('[data-approve-paper]');
    if (approveP) {
      actions.approveQueuedPaper(approveP.dataset.approvePaper!);
      return;
    }

    const rejectP = target.closest<HTMLElement>('[data-reject-paper]');
    if (rejectP) {
      actions.rejectQueuedPaper(rejectP.dataset.rejectPaper!);
      return;
    }

    if (target.closest('#export-atlas-json')) { actions.exportAtlasJson(); return; }
    if (target.closest('#run-validation-btn')) { actions.runValidation(); return; }

    const suggestBtn = target.closest<HTMLElement>('[data-search-suggest]');
    if (suggestBtn) {
      actions.setSearchQuery(suggestBtn.dataset.searchSuggest!);
      return;
    }

    const searchHit = target.closest<HTMLElement>('[data-search-hit-id]');
    if (searchHit) {
      actions.handleSearchHit(searchHit.dataset.searchHitType!, searchHit.dataset.searchHitId!);
      return;
    }

    const navBtn = target.closest<HTMLElement>('[data-nav]');
    if (navBtn) {
      actions.navigate(navBtn.dataset.nav as RouteId, navBtn.dataset.modelId);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (actions.hasOpenOverlay()) {
        actions.closeModalsAndDrawer();
      }
    } else if (
      (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? '')) ||
      ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')
    ) {
      e.preventDefault();
      actions.openSearch();
    }
  });
}
