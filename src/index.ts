import * as xb from 'xrblocks';
import { INITIAL_MODELS } from './data/models';
import { loadLanguagePreference, loadThemePreference } from './services/storage';
import { AtlasApp } from './ui/AtlasApp';
import { AtlasSpatialScene } from './xr/AtlasSpatialScene';

document.addEventListener('DOMContentLoaded', async () => {
  const rootEl = document.getElementById('atlas-root');
  if (!rootEl) return;

  let app: AtlasApp | null = null;
  let spatialScene: AtlasSpatialScene | null = null;

  spatialScene = new AtlasSpatialScene({
    models: INITIAL_MODELS,
    initialTheme: loadThemePreference(),
    initialLang: loadLanguagePreference(),
    onModelSelect: (modelId) => app?.focusModelFromSpatial(modelId),
    onOpenDossier: (modelId) => app?.openModelDossier(modelId),
    onToggleTheme: () => app?.toggleTheme(),
  });

  app = new AtlasApp(rootEl, spatialScene);

  try {
    xb.add(spatialScene);
    await xb.init(new xb.Options());
    const stage = document.getElementById('xr-stage');
    if (stage && xb.core.renderer?.domElement && xb.core.renderer.domElement.parentElement !== stage) {
      stage.appendChild(xb.core.renderer.domElement);
    }
  } catch (err) {
    // Graceful fallback if headless / non-WebGL context prevents renderer init
    console.warn('Spatial XR observatory degraded to 2D encyclopedia mode:', err);
  }
});
