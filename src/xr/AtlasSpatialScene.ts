import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as xb from 'xrblocks';
import { Language, ModelRecord, ThemeMode } from '../types/atlas';

const _vec3 = new THREE.Vector3();

class AtlasNodeOrb extends xb.MeshScript {
  public readonly model: ModelRecord;
  private baseScale = 1;
  private targetScale = 1;
  private isHovered = false;
  private isSelected = false;
  private onPick: (model: ModelRecord) => void;
  private ringMesh: THREE.Mesh;

  constructor(
    model: ModelRecord,
    colorHex: number,
    isSoftwareGl: boolean,
    onPick: (model: ModelRecord) => void,
  ) {
    const geom = new THREE.OctahedronGeometry(0.055, 1);
    const mat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      metalness: 0.65,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      iridescence: isSoftwareGl ? 0 : 0.85,
      iridescenceIOR: 1.4,
      emissive: new THREE.Color(colorHex),
      emissiveIntensity: 0.25,
    });
    super(geom, mat);
    this.model = model;
    this.onPick = onPick;
    this.name = model.canonical_name;
    this.xb = { manipulation: true };

    // Secondary orbital halo ring for composite silhouette
    const ringGeom = new THREE.TorusGeometry(0.082, 0.0045, 10, 36);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xcdebff,
      metalness: 0.92,
      roughness: 0.22,
    });
    this.ringMesh = new THREE.Mesh(ringGeom, ringMat);
    this.ringMesh.rotation.x = Math.PI * 0.38;
    this.ringMesh.xb = { pointerEvents: 'none' };
    this.add(this.ringMesh);
  }

  setFocused(active: boolean) {
    this.isSelected = active;
    this.targetScale = active ? 1.38 : this.isHovered ? 1.22 : 1.0;
    const mat = this.material as THREE.MeshPhysicalMaterial;
    mat.emissiveIntensity = active ? 0.85 : this.isHovered ? 0.55 : 0.25;
  }

  onObjectHoverEnter() {
    this.isHovered = true;
    this.targetScale = this.isSelected ? 1.38 : 1.22;
    (this.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 0.65;
  }

  onObjectHoverExit() {
    this.isHovered = false;
    this.targetScale = this.isSelected ? 1.38 : 1.0;
    (this.material as THREE.MeshPhysicalMaterial).emissiveIntensity = this.isSelected ? 0.85 : 0.25;
  }

  onObjectSelectStart(event: xb.SelectEvent) {
    event.stopGlobalPropagation();
    event.stopPropagation();
    this.onPick(this.model);
  }

  update() {
    const dt = Math.min(xb.getDeltaTime(), 0.05);
    this.baseScale = THREE.MathUtils.damp(this.baseScale, this.targetScale, 8, dt);
    this.scale.setScalar(this.baseScale);
    this.rotation.y += dt * (this.isSelected ? 1.1 : 0.35);
    this.ringMesh.rotation.z += dt * 0.8;
  }

  dispose() {
    this.geometry.dispose();
    (this.material as THREE.Material).dispose();
    this.ringMesh.geometry.dispose();
    (this.ringMesh.material as THREE.Material).dispose();
  }
}

export class AtlasSpatialScene extends xb.Script {
  private models: ModelRecord[];
  private onModelSelect: (modelId: string) => void;
  private onOpenDossier: (modelId: string) => void;
  private onToggleTheme: () => void;

  private isSoftwareGl = false;
  private theme: ThemeMode = 'dark';
  private lang: Language = 'en';

  private envMap: THREE.Texture | null = null;
  private hemiLight!: THREE.HemisphereLight;
  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;

  private coreGroup = new THREE.Group();
  private nodeOrbs = new Map<string, AtlasNodeOrb>();
  private connectionLines!: THREE.LineSegments;
  private starLattice!: THREE.InstancedMesh;
  private constellationGroup = new THREE.Group();

  private spatialCard!: xb.UICard;
  private cardTitle!: xb.UIText;
  private cardMeta!: xb.UIText;
  private cardDesc!: xb.UIText;
  private openBtn!: xb.UIButton;
  private themeBtn!: xb.UIButton;
  private activeModelId = 'mod-transformer';

  private ownedGeometries: THREE.BufferGeometry[] = [];
  private ownedMaterials: THREE.Material[] = [];
  private ownedTextures: THREE.Texture[] = [];

  constructor(opts: {
    models: ModelRecord[];
    initialTheme: ThemeMode;
    initialLang: Language;
    onModelSelect: (modelId: string) => void;
    onOpenDossier: (modelId: string) => void;
    onToggleTheme: () => void;
  }) {
    super();
    this.models = opts.models;
    this.theme = opts.initialTheme;
    this.lang = opts.initialLang;
    this.onModelSelect = opts.onModelSelect;
    this.onOpenDossier = opts.onOpenDossier;
    this.onToggleTheme = opts.onToggleTheme;
  }

  private detectSoftwareGl(): boolean {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return false;
    }
  }

  private createProceduralGridTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#071019';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(143, 216, 255, 0.32)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    ctx.fillStyle = '#CDEBFF';
    for (let x = 0; x <= 256; x += 64) {
      for (let y = 0; y <= 256; y += 64) {
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    const maxAniso =
      xb.core.renderer instanceof THREE.WebGLRenderer
        ? xb.core.renderer.capabilities.getMaxAnisotropy()
        : 4;
    tex.anisotropy = Math.min(maxAniso, 8);
    this.ownedTextures.push(tex);
    return tex;
  }

  init() {
    this.isSoftwareGl = this.detectSoftwareGl();

    // Studio RoomEnvironment reflection for chrome & iridescent surfaces
    if (xb.core.renderer instanceof THREE.WebGLRenderer && xb.core.scene) {
      const pmrem = new THREE.PMREMGenerator(xb.core.renderer);
      this.envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      xb.core.scene.environment = this.envMap;
      pmrem.dispose();
    }

    // Balanced 3-point warm/cool lighting rig
    this.hemiLight = new THREE.HemisphereLight(0xcdebff, 0x12202b, 2.2);
    this.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1dc, 2.6);
    this.keyLight.position.set(2.5, 3.8, 2.2);
    this.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x8fd8ff, 1.8);
    this.rimLight.position.set(-2.6, 1.6, -3.2);
    this.add(this.rimLight);

    // Central Composite Astrolabe / Knowledge Singularity Sculpture (5 distinct parts)
    this.buildSculpturalCore();

    // Instanced spatial coordinate starfield (180 nodes)
    this.buildSpatialLattice();

    // Interactive 3D Knowledge Graph Constellation
    this.buildConstellation();

    // World-space XR Spatial Inspector Card
    this.buildSpatialCard();

    // Apply initial theme colors & fog
    this.applyTheme(this.theme);
    this.focusModel(this.activeModelId);
  }

  private buildSculpturalCore() {
    const centerY = xb.user.height - 0.18;
    const centerZ = -xb.user.objectDistance - 0.45;
    this.coreGroup.position.set(0, centerY, centerZ);
    this.coreGroup.xb = { pointerEvents: 'none' };

    const gridTex = this.createProceduralGridTexture();

    // 1. Primary inner geodesic core
    const icosaGeom = new THREE.IcosahedronGeometry(0.14, 1);
    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0x8fd8ff,
      metalness: 0.94,
      roughness: 0.14,
      clearcoat: 1.0,
      iridescence: this.isSoftwareGl ? 0 : 0.9,
      map: gridTex,
    });
    const innerCore = new THREE.Mesh(icosaGeom, chromeMat);
    innerCore.name = 'atlas-core';
    this.coreGroup.add(innerCore);

    // 2. Wireframe geodesic cage
    const cageGeom = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.185, 1));
    const cageMat = new THREE.LineBasicMaterial({ color: 0xcdebff, transparent: true, opacity: 0.48 });
    const cage = new THREE.LineSegments(cageGeom, cageMat);
    this.coreGroup.add(cage);

    // 3. Three beveled gyroscopic rings with varied roughness
    const ringMat1 = new THREE.MeshPhysicalMaterial({
      color: 0xcdebff,
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 0.8,
    });
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0x287ea8,
      metalness: 0.72,
      roughness: 0.42,
    });
    const ringGeom1 = new THREE.TorusGeometry(0.32, 0.008, 12, 72);
    const ringGeom2 = new THREE.TorusGeometry(0.46, 0.0055, 12, 84);
    const ringGeom3 = new THREE.TorusGeometry(0.62, 0.004, 10, 96);

    const ring1 = new THREE.Mesh(ringGeom1, ringMat1);
    ring1.rotation.set(0.55, 0.2, 0);
    const ring2 = new THREE.Mesh(ringGeom2, ringMat2);
    ring2.rotation.set(-0.45, 0.65, 0.2);
    const ring3 = new THREE.Mesh(ringGeom3, ringMat1);
    ring3.rotation.set(Math.PI / 2.2, -0.3, 0);

    this.coreGroup.add(ring1, ring2, ring3);
    this.add(this.coreGroup);

    this.ownedGeometries.push(icosaGeom, cageGeom, ringGeom1, ringGeom2, ringGeom3);
    this.ownedMaterials.push(chromeMat, cageMat, ringMat1, ringMat2);
  }

  private buildSpatialLattice() {
    const count = 180;
    const geom = new THREE.OctahedronGeometry(0.012, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x8fd8ff,
      metalness: 0.6,
      roughness: 0.35,
      emissive: 0x146a98,
      emissiveIntensity: 0.3,
    });
    this.starLattice = new THREE.InstancedMesh(geom, mat, count);
    this.starLattice.xb = { pointerEvents: 'none' };

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.6 + (i % 5) * 0.55;
      dummy.position.set(
        radius * Math.sin(phi) * Math.cos(theta),
        xb.user.height + radius * Math.cos(phi) * 0.55,
        -1.6 + radius * Math.sin(phi) * Math.sin(theta),
      );
      const s = 0.75 + ((i * 13) % 10) * 0.05;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      this.starLattice.setMatrixAt(i, dummy.matrix);
      color.setHSL(0.54 + (i % 7) * 0.015, 0.75, 0.72);
      this.starLattice.setColorAt(i, color);
    }
    this.starLattice.instanceMatrix.needsUpdate = true;
    if (this.starLattice.instanceColor) this.starLattice.instanceColor.needsUpdate = true;
    this.starLattice.computeBoundingSphere();
    this.add(this.starLattice);

    this.ownedGeometries.push(geom);
    this.ownedMaterials.push(mat);
  }

  private buildConstellation() {
    const centerY = xb.user.height - 0.15;
    const centerZ = -xb.user.objectDistance - 0.45;
    this.constellationGroup.position.set(0, centerY, centerZ);
    this.add(this.constellationGroup);

    const palette = [0x8fd8ff, 0x6ee7b7, 0xc4b5fd, 0xfcd34d, 0x5eead4, 0xf9a8d4, 0x93c5fd, 0xfca5a5];
    const linePositions: number[] = [];

    this.models.forEach((model, idx) => {
      const angle = (idx / Math.max(1, this.models.length)) * Math.PI * 2;
      const radius = 0.56 + (idx % 2) * 0.16;
      const elev = Math.sin(idx * 1.45) * 0.22;
      const pos = new THREE.Vector3(Math.cos(angle) * radius, elev, Math.sin(angle) * radius * 0.65);

      const orb = new AtlasNodeOrb(model, palette[idx % palette.length], this.isSoftwareGl, (picked) => {
        this.focusModel(picked.id);
        this.onModelSelect(picked.id);
      });
      orb.position.copy(pos);
      this.constellationGroup.add(orb);
      this.nodeOrbs.set(model.id, orb);

      // Connect orb to core and next orb
      linePositions.push(0, 0, 0, pos.x, pos.y, pos.z);
    });

    // Cross-links between related models
    this.models.forEach((m) => {
      const a = this.nodeOrbs.get(m.id);
      if (!a) return;
      m.related_ids.forEach((relId) => {
        const b = this.nodeOrbs.get(relId);
        if (b) {
          linePositions.push(a.position.x, a.position.y, a.position.z, b.position.x, b.position.y, b.position.z);
        }
      });
    });

    const lineGeom = new THREE.BufferGeometry();
    lineGeom.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x8fd8ff,
      transparent: true,
      opacity: 0.3,
    });
    this.connectionLines = new THREE.LineSegments(lineGeom, lineMat);
    this.connectionLines.xb = { pointerEvents: 'none' };
    this.constellationGroup.add(this.connectionLines);

    this.ownedGeometries.push(lineGeom);
    this.ownedMaterials.push(lineMat);
  }

  private buildSpatialCard() {
    this.cardTitle = new xb.UIText({
      text: 'Transformer Architecture',
      style: { fontSize: 26, fontWeight: 'bold', color: '#E4F4FF' },
    });
    this.cardMeta = new xb.UIText({
      text: 'TFM · 2017 · Verified',
      style: { fontSize: 15, color: '#8FD8FF' },
    });
    this.cardDesc = new xb.UIText({
      text: 'Parallel sequence architecture driven by scaled dot-product multi-head self-attention.',
      style: { fontSize: 16, lineHeight: 1.35, color: '#CDEBFF' },
    });
    this.openBtn = new xb.UIButton({
      label: 'Open Model Dossier',
      style: { flexGrow: 1 },
      onClick: () => this.onOpenDossier(this.activeModelId),
    });
    this.themeBtn = new xb.UIButton({
      label: 'Light / Dark',
      style: { flexGrow: 1 },
      onClick: () => this.onToggleTheme(),
    });

    this.spatialCard = new xb.UICard({
      size: { width: 0.58, height: 'auto' },
      manipulation: true,
      edge: true,
      style: {
        flexDirection: 'column',
        gap: 12,
        padding: 20,
        backgroundColor: '#0A131C',
        borderRadius: 16,
      },
      children: [
        this.cardTitle,
        this.cardMeta,
        this.cardDesc,
        new xb.UIPanel({
          style: { width: '100%', flexDirection: 'row', gap: 10 },
          children: [this.openBtn, this.themeBtn],
        }),
      ],
    });
    this.spatialCard.position.set(0.68, xb.user.height - 0.16, -xb.user.objectDistance - 0.15);
    this.spatialCard.rotation.y = -0.35;
    this.add(this.spatialCard);
  }

  public focusModel(modelId: string) {
    this.activeModelId = modelId;
    const model = this.models.find((m) => m.id === modelId) ?? this.models[0];
    if (!model) return;

    this.nodeOrbs.forEach((orb, id) => orb.setFocused(id === model.id));

    if (this.cardTitle) {
      this.cardTitle.text = this.lang === 'fa' ? model.name_fa : model.name_en;
      this.cardMeta.text = `${model.acronym} · ${model.first_publication_year} · ${model.verification_status}`;
      this.cardDesc.text = this.lang === 'fa' ? model.description_fa : model.description_en;
    }
  }

  public setLanguage(lang: Language) {
    this.lang = lang;
    this.focusModel(this.activeModelId);
    if (this.openBtn) {
      this.openBtn.label = lang === 'fa' ? 'باز کردن پرونده مدل' : 'Open Model Dossier';
      this.themeBtn.label = lang === 'fa' ? 'تغییر پوسته' : 'Light / Dark';
    }
  }

  public applyTheme(theme: ThemeMode) {
    this.theme = theme;
    const isLight = theme === 'light';
    if (xb.core.scene) {
      const bgHex = isLight ? 0xf4f7fa : 0x04070b;
      xb.core.scene.background = new THREE.Color(bgHex);
      xb.core.scene.fog = new THREE.FogExp2(bgHex, isLight ? 0.08 : 0.11);
    }
    if (this.hemiLight) {
      this.hemiLight.color.setHex(isLight ? 0xffffff : 0xcdebff);
      this.hemiLight.groundColor.setHex(isLight ? 0xdbe6ee : 0x12202b);
    }
    if (this.connectionLines) {
      (this.connectionLines.material as THREE.LineBasicMaterial).color.setHex(isLight ? 0x146a98 : 0x8fd8ff);
    }
    if (this.spatialCard) {
      this.spatialCard.style.backgroundColor = isLight ? '#E7EEF3' : '#0A131C';
      this.cardTitle.style.color = isLight ? '#102331' : '#E4F4FF';
      this.cardMeta.style.color = isLight ? '#146A98' : '#8FD8FF';
      this.cardDesc.style.color = isLight ? '#284052' : '#CDEBFF';
    }
  }

  public setSpatialCardVisible(visible: boolean) {
    if (this.spatialCard) {
      this.spatialCard.visible = visible;
    }
  }

  update() {
    const dt = Math.min(xb.getDeltaTime(), 0.05);
    const t = xb.getElapsedTime();
    // Subtle slow astrolabe precession
    this.coreGroup.rotation.y += dt * 0.16;
    this.coreGroup.children.forEach((child, i) => {
      if (i >= 2) {
        child.rotation.x += dt * (0.12 + i * 0.04);
        child.rotation.z += dt * (0.08 - i * 0.02);
      }
    });
    // Gentle vertical breathing on constellation
    _vec3.set(0, xb.user.height - 0.15 + Math.sin(t * 0.7) * 0.018, -xb.user.objectDistance - 0.45);
    this.constellationGroup.position.lerp(_vec3, 0.1);
  }

  dispose() {
    this.envMap?.dispose();
    this.ownedGeometries.forEach((g) => g.dispose());
    this.ownedMaterials.forEach((m) => m.dispose());
    this.ownedTextures.forEach((t) => t.dispose());
    this.nodeOrbs.forEach((orb) => orb.dispose());
    this.nodeOrbs.clear();
  }
}
