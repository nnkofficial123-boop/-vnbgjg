import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';
import {
  Agi3DAssembly,
  buildAgiCoreModel,
  CoreFinishTheme,
} from './agi3d/buildAgiCoreModel';
import {
  createBlueHaloTexture,
  createStudioEnvironment,
  createStudioRenderer,
  detectSoftwareWebGL,
  observeContainerResize,
  scheduleSoftwareGlAfterDraw,
} from './agi3d/threeHelpers';

type ArchitectureMode = 'agi' | 'narrow';
type CameraPreset = 'overview' | 'core' | 'top' | 'focus';

const CAMERA_PRESETS: Record<
  Exclude<CameraPreset, 'focus'>,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { label: 'Overview', pos: [0.5, 3.8, 7.1], target: [0, 2.35, 0] },
  core: { label: 'Core Close-Up', pos: [1.85, 2.85, 3.35], target: [0, 2.55, 0] },
  top: { label: 'Top Architecture', pos: [0.0, 7.4, 1.5], target: [0, 2.4, 0] },
};

const FINISH_OPTIONS: { id: CoreFinishTheme; label: string; swatch: string }[] = [
  { id: 'hologram', label: 'Sapphire', swatch: '#38bdf8' },
  { id: 'titanium', label: 'Gold', swatch: '#fbbf24' },
  { id: 'obsidian', label: 'Cobalt', swatch: '#60a5fa' },
];

// Pre-allocated math helpers outside render loop (zero GC in tick)
const _tmpVec = new THREE.Vector3();
const _tmpPos = new THREE.Vector3();
const _tmpScale = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _tmpMat = new THREE.Matrix4();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _podWorldPos = new THREE.Vector3();

interface Agi3DModelSectionProps {
  onExplore?: () => void;
}

export function Agi3DModelSection({ onExplore }: Agi3DModelSectionProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const onExploreRef = useRef(onExplore);
  onExploreRef.current = onExplore;

  const [archMode, setArchMode] = useState<ArchitectureMode>('agi');
  const [finishTheme, setFinishTheme] = useState<CoreFinishTheme>('hologram');
  const [exploded, setExploded] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('world-model');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<string>('');
  const [contextLost, setContextLost] = useState<boolean>(false);

  const assemblyRef = useRef<Agi3DAssembly | null>(null);

  // Sync React controls to mutable refs so WebGL scene never tears down on UI updates
  const stateRef = useRef({
    archMode: 'agi' as ArchitectureMode,
    exploded: 0,
    isPlaying: true,
    selectedNodeId: 'world-model',
    hoveredNodeId: null as string | null,
    cameraTransitionActive: false,
    cameraPreset: 'overview' as CameraPreset,
  });

  useEffect(() => {
    stateRef.current.archMode = archMode;
  }, [archMode]);

  useEffect(() => {
    stateRef.current.exploded = exploded;
  }, [exploded]);

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    stateRef.current.selectedNodeId = selectedNodeId;
  }, [selectedNodeId]);

  useEffect(() => {
    stateRef.current.hoveredNodeId = hoveredNodeId;
  }, [hoveredNodeId]);

  useEffect(() => {
    assemblyRef.current?.applyFinishTheme(finishTheme);
  }, [finishTheme]);

  const triggerPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    stateRef.current.cameraPreset = preset;
    stateRef.current.cameraTransitionActive = true;
    onExploreRef.current?.();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsPlaying(false);
      stateRef.current.isPlaying = false;
    }

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(container, isSoftwareGl);
    } catch {
      setWebglError('3D WebGL view is unavailable in this browser environment.');
      return;
    }

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);
    scene.fog = new THREE.FogExp2(0x0b1120, 0.04);

    const envTarget = createStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      44,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 12;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;

    const onControlStart = () => {
      stateRef.current.cameraTransitionActive = false;
      onExploreRef.current?.();
    };
    controls.addEventListener('start', onControlStart);

    // Balanced 3-Point Studio Lighting + Softboxes on hardware GPUs
    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.3);
    keyLight.position.set(5, 8.5, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    const d = 5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.8);
    rimLight.position.set(-5, 4.5, -5);
    scene.add(rimLight);

    let rectLightA: THREE.RectAreaLight | null = null;
    let rectLightB: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      rectLightA = new THREE.RectAreaLight(0xbae6fd, 3.2, 5, 2.5);
      rectLightA.position.set(4.5, 5.2, 1.5);
      rectLightA.lookAt(0, 2.4, 0);
      scene.add(rectLightA);

      rectLightB = new THREE.RectAreaLight(0x38bdf8, 2.6, 5, 2.5);
      rectLightB.position.set(-4.5, 4.2, -1.5);
      rectLightB.lookAt(0, 2.4, 0);
      scene.add(rectLightB);
    }

    // Bright blue backlight directly behind the 3D AGI Core
    const backPointLight = new THREE.PointLight(0x38bdf8, 22, 20, 1.4);
    backPointLight.position.set(0, 2.55, -3.5);
    scene.add(backPointLight);

    const haloTexture = createBlueHaloTexture(0.95, 0.55);
    const haloGeo = new THREE.PlaneGeometry(11.5, 11.5);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.set(0, 2.55, -4.6);
    scene.add(haloMesh);

    const floorGeo = new THREE.CircleGeometry(15, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b1120,
      roughness: 0.82,
      metalness: 0.18,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const assembly = buildAgiCoreModel(
      renderer.capabilities.getMaxAnisotropy(),
      isSoftwareGl
    );
    assemblyRef.current = assembly;
    scene.add(assembly.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Layer 1 Raycasting on simplified domain proxy hitboxes
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    const hitTargets = assembly.domainNodes.map((n) => n.hitMesh);

    const onPointerDown = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const nodeId = hits[0].object.userData?.nodeId;
        if (typeof nodeId === 'string') {
          setSelectedNodeId(nodeId);
          setCameraPreset('focus');
          stateRef.current.cameraPreset = 'focus';
          stateRef.current.cameraTransitionActive = true;
          onExploreRef.current?.();
        }
      }
    };

    let lastHoverCheck = 0;
    const onPointerMove = (event: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      const nextHover =
        hits.length > 0 && typeof hits[0].object.userData?.nodeId === 'string'
          ? (hits[0].object.userData.nodeId as string)
          : null;
      if (nextHover !== stateRef.current.hoveredNodeId) {
        stateRef.current.hoveredNodeId = nextHover;
        setHoveredNodeId(nextHover);
        renderer.domElement.style.cursor = nextHover ? 'pointer' : '';
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const stopResizeObserver = observeContainerResize(container, camera, renderer);

    // Pause animation automatically when scrolled outside viewport
    let isVisible = true;
    let isLoopScheduled = false;
    let frameId = 0;
    let disposed = false;
    let currentExplode = 0;
    let elapsedSim = 0;
    let lastTime = performance.now();

    function scheduleNext() {
      if (disposed || !isVisible || isLoopScheduled) return;
      isLoopScheduled = true;
      if (isSoftwareGl) {
        scheduleSoftwareGlAfterDraw(
          renderer,
          () => disposed,
          (id) => {
            frameId = id;
          },
          () => {
            isLoopScheduled = false;
            tick(performance.now());
          }
        );
      } else {
        frameId = requestAnimationFrame((ts) => {
          isLoopScheduled = false;
          tick(ts);
        });
      }
    }

    function tick(now: number) {
      if (disposed) return;

      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const delta = Math.min(Math.max(rawDt, 0.001), 0.1);

      const {
        archMode: mode,
        exploded: targetExplode,
        isPlaying: playing,
        selectedNodeId: activeNodeId,
        hoveredNodeId: hoverId,
        cameraTransitionActive,
        cameraPreset: activePreset,
      } = stateRef.current;

      if (playing) {
        elapsedSim += delta;
      }

      assembly.nucleusTimeUniform.value = elapsedSim;
      currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode / 100, 6, delta);

      // Rotate inner nucleus, synapse cage, & gimbal rings smoothly
      assembly.innerNucleus.rotation.y = elapsedSim * 0.48;
      assembly.innerNucleus.rotation.x = Math.sin(elapsedSim * 0.35) * 0.28;
      assembly.outerShell.rotation.y = -elapsedSim * 0.24;
      assembly.outerShell.scale.setScalar(1 + currentExplode * 0.34);

      assembly.gimbalRings[0].rotation.y = elapsedSim * 0.38;
      assembly.gimbalRings[0].scale.setScalar(1 + currentExplode * 0.18);
      assembly.gimbalRings[1].rotation.z = -elapsedSim * 0.3;
      assembly.gimbalRings[1].scale.setScalar(1 + currentExplode * 0.28);
      assembly.gimbalRings[2].rotation.x = 1.1 + elapsedSim * 0.2;
      assembly.gimbalRings[2].scale.setScalar(1 + currentExplode * 0.38);

      // Animate rising ambient blue data motes
      for (let m = 0; m < assembly.moteCount; m++) {
        const angle = (m / assembly.moteCount) * Math.PI * 10 + elapsedSim * 0.22;
        const radius = 2.0 + ((m * 37) % 100) * 0.025;
        const y = ((elapsedSim * 0.45 + (m / assembly.moteCount) * 4.5) % 4.5) + 0.3;
        _tmpPos.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        const pulse = 0.7 + Math.sin(elapsedSim * 2.5 + m) * 0.35;
        _tmpScale.setScalar(pulse);
        _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
        assembly.motesMesh.setMatrixAt(m, _tmpMat);
      }
      assembly.motesMesh.instanceMatrix.needsUpdate = true;

      // Update the 5 Composite Domain Nodes & Instanced Signal Packets
      let packetIdx = 0;
      const packetsPerNode = assembly.packetCount / assembly.domainNodes.length;

      assembly.domainNodes.forEach((node, idx) => {
        const isNarrowPrimary = idx === 0;
        const isActiveInMode = mode === 'agi' || isNarrowPrimary;
        const isSelected = node.meta.id === activeNodeId;
        const isHovered = node.meta.id === hoverId;

        const explodeFactor =
          1 + currentExplode * 0.52 + (mode === 'narrow' && !isNarrowPrimary ? 0.28 : 0);
        _tmpVec.copy(node.meta.basePosition).multiplyScalar(explodeFactor);
        _tmpVec.y += Math.sin(elapsedSim * 1.45 + idx * 1.2) * 0.09;

        node.group.position.x = THREE.MathUtils.damp(node.group.position.x, _tmpVec.x, 7, delta);
        node.group.position.y = THREE.MathUtils.damp(node.group.position.y, _tmpVec.y, 7, delta);
        node.group.position.z = THREE.MathUtils.damp(node.group.position.z, _tmpVec.z, 7, delta);

        const targetScale = isSelected ? 1.3 : isHovered ? 1.15 : isActiveInMode ? 1.0 : 0.72;
        const smoothedScale = THREE.MathUtils.damp(node.group.scale.x, targetScale, 8, delta);
        node.group.scale.setScalar(smoothedScale);

        node.podBody.rotation.y = elapsedSim * 0.7 + idx;
        node.podRingA.rotation.z = elapsedSim * 1.1 + idx;
        node.podRingB.rotation.y = -elapsedSim * 0.9 + idx;
        const satAngle = elapsedSim * 1.8 + idx * 1.3;
        node.podSatellite.position.set(
          Math.cos(satAngle) * 0.48,
          Math.sin(satAngle * 1.4) * 0.14,
          Math.sin(satAngle) * 0.48
        );

        const accentMat = node.podAccent.material as THREE.MeshStandardMaterial;
        accentMat.emissiveIntensity = isActiveInMode
          ? isSelected
            ? 1.4
            : isHovered
              ? 1.1
              : 0.8
          : 0.08;

        const conduitMat = node.conduit.material as THREE.MeshStandardMaterial;
        conduitMat.opacity = isActiveInMode ? 0.92 : 0.12;
        conduitMat.emissiveIntensity = isActiveInMode ? 0.52 : 0.02;

        const sleeveMat = node.conduitSleeve.material as THREE.MeshStandardMaterial;
        sleeveMat.opacity = isActiveInMode ? 0.18 : 0.03;

        for (let p = 0; p < packetsPerNode; p++) {
          if (isActiveInMode && playing) {
            const dirProgress = p % 2 === 0 ? 1 : -1;
            const rawT = (elapsedSim * 0.36 + p / packetsPerNode + idx * 0.17) % 1;
            const t = dirProgress > 0 ? rawT : 1 - rawT;
            node.curve.getPointAt(t, _tmpPos);
            _tmpPos.multiplyScalar(1 + currentExplode * 0.24);
            _tmpScale.setScalar(isSelected ? 1.28 : 0.95);
          } else {
            _tmpPos.set(0, -50, 0);
            _tmpScale.setScalar(0.001);
          }
          _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
          assembly.packetMesh.setMatrixAt(packetIdx++, _tmpMat);
        }
      });

      assembly.packetMesh.instanceMatrix.needsUpdate = true;

      // Smooth damped camera preset transitions (including Focus Pod)
      if (cameraTransitionActive) {
        if (activePreset === 'focus') {
          const targetNode =
            assembly.domainNodes.find((n) => n.meta.id === activeNodeId) ??
            assembly.domainNodes[0];
          targetNode.group.getWorldPosition(_podWorldPos);
          _camGoalTarget.copy(_podWorldPos).multiplyScalar(0.65);
          _camGoalTarget.y = 2.45;
          _tmpVec.copy(_podWorldPos).setY(0).normalize();
          _camGoalPos
            .copy(_podWorldPos)
            .addScaledVector(_tmpVec, 2.8)
            .add(new THREE.Vector3(0.4, 1.15, 0.4));
        } else {
          const presetCfg = CAMERA_PRESETS[activePreset];
          _camGoalPos.set(...presetCfg.pos);
          _camGoalTarget.set(...presetCfg.target);
        }

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 6, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 6, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 6, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 6, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 6, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 6, delta);

        if (camera.position.distanceTo(_camGoalPos) < 0.04) {
          stateRef.current.cameraTransitionActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      scheduleNext();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = entry ? entry.isIntersecting : true;
        if (isVisible) {
          lastTime = performance.now();
          scheduleNext();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    // Draw initial frame immediately
    tick(performance.now());

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      stopResizeObserver();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      floorGeo.dispose();
      floorMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      haloTexture.dispose();
      envTarget.dispose();
      if (rectLightA) scene.remove(rectLightA);
      if (rectLightB) scene.remove(rectLightB);
      assembly.dispose();
      assemblyRef.current = null;
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const selectedNodeInfo =
    [
      {
        id: 'perception',
        label: 'Multimodal Perception',
        role: 'Connects sight, sound, and language into shared concepts.',
      },
      {
        id: 'world-model',
        label: 'Causal World Model',
        role: 'Simulates physics and cause-and-effect before acting.',
      },
      {
        id: 'memory',
        label: 'Long-Term Memory',
        role: 'Retains new skills continuously without forgetting prior lessons.',
      },
      {
        id: 'planning',
        label: 'Multi-Step Planning',
        role: 'Tests candidate paths, spots errors, and revises strategy.',
      },
      {
        id: 'alignment',
        label: 'Safety & Alignment Core',
        role: 'Enforces human values, transparency, and oversight checks.',
      },
    ].find((n) => n.id === selectedNodeId) ?? {
      id: 'world-model',
      label: 'Causal World Model',
      role: 'Simulates physics and cause-and-effect before acting.',
    };

  return (
    <section id="model-3d" className="border-t border-white/10 py-16 lg:py-20">
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-400">Interactive 3D Model · Spatial Architecture</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-slate-50 sm:text-3xl [text-wrap:balance]">
            Explore the 3D AGI Core Architecture
          </h2>
          <p className="mt-2 text-base text-slate-400">
            Drag to orbit, scroll to zoom, switch metallic finishes, and click any orbiting domain
            station to focus the camera and inspect how AGI unifies five core capabilities.
          </p>
        </div>

        {/* Unobstructed 3D Viewport Container with Bright Blue Backlight */}
        <div className="relative mt-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 -z-10 rounded-2xl opacity-85 blur-2xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(56,189,248,0.55) 0%, rgba(37,99,235,0.3) 55%, rgba(9,13,22,0) 80%)',
            }}
          />
          <div className="blue-backlight-strong relative h-[540px] w-full overflow-hidden rounded-xl border border-sky-400/40 bg-[#0b1120] sm:h-[600px]">
            {/* Dedicated isolated WebGL mount ref */}
            <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

            {/* Graceful Fallback if WebGL unavailable or lost */}
            {(webglError || contextLost) && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0b1120] p-6 text-center">
                <p className="font-display text-lg font-semibold text-slate-100">
                  {contextLost ? '3D View Suspended' : '3D Preview Unavailable'}
                </p>
                <p className="mt-2 max-w-md text-sm text-slate-400">
                  {webglError ||
                    'WebGL context was interrupted. Reload the page to restore the 3D model.'}
                </p>
              </div>
            )}

            {/* Minimal Top-Left Spec Label (zero backdrop-filter over WebGL) */}
            <div className="pointer-events-none absolute top-4 left-4 z-10 rounded-lg border border-sky-400/25 bg-[#090d16]/90 px-3.5 py-2">
              <p className="text-xs font-medium text-sky-300">
                {archMode === 'agi'
                  ? 'AGI Unified Network · 5 Stations Active'
                  : 'Narrow AI Mode · 1 Isolated Station'}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Drag to orbit · Scroll to zoom · Click any glowing station
              </p>
            </div>

            {/* Collapsible Bottom Control Dock (Zero Mid-Screen Occlusion) */}
            <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center px-3">
              <button
                type="button"
                onClick={() => setDockCollapsed((prev) => !prev)}
                className="pointer-events-auto mb-1.5 inline-flex min-h-[32px] items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#090d16]/95 px-3 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Show 3D Controls</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hide Controls</span>
                  </>
                )}
              </button>

              {!dockCollapsed && (
                <div className="pointer-events-auto w-full max-w-[940px] rounded-xl border border-sky-400/25 bg-[#090d16]/95 p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {/* Architecture Mode */}
                    <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#111827] p-1">
                      <button
                        type="button"
                        onClick={() => {
                          setArchMode('agi');
                          onExploreRef.current?.();
                        }}
                        className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                          archMode === 'agi'
                            ? 'bg-sky-400 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        General AI (AGI)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setArchMode('narrow');
                          onExploreRef.current?.();
                        }}
                        className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                          archMode === 'narrow'
                            ? 'bg-amber-400 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Narrow AI
                      </button>
                    </div>

                    {/* Exploded View Slider */}
                    <div className="flex min-w-[160px] flex-1 items-center gap-2.5 sm:max-w-[200px]">
                      <label
                        htmlFor="explode-3d-slider"
                        className="text-xs font-medium text-slate-300 whitespace-nowrap"
                      >
                        Explode
                      </label>
                      <input
                        id="explode-3d-slider"
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={exploded}
                        onChange={(e) => {
                          setExploded(Number(e.target.value));
                          onExploreRef.current?.();
                        }}
                        className="h-1.5 w-full cursor-pointer accent-sky-400"
                      />
                      <span className="font-mono text-xs tabular-nums text-sky-300 w-9 text-right">
                        {exploded}%
                      </span>
                    </div>

                    {/* Material Finish Switcher */}
                    <div className="flex items-center gap-1.5">
                      {FINISH_OPTIONS.map((fin) => (
                        <button
                          key={fin.id}
                          type="button"
                          onClick={() => {
                            setFinishTheme(fin.id);
                            onExploreRef.current?.();
                          }}
                          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            finishTheme === fin.id
                              ? 'border-sky-400/60 bg-[#152238] text-sky-200'
                              : 'border-white/10 bg-[#111827] text-slate-300 hover:text-white'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: fin.swatch }}
                          />
                          <span>{fin.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Camera Presets */}
                    <div className="flex items-center gap-1.5">
                      {(Object.keys(CAMERA_PRESETS) as Exclude<CameraPreset, 'focus'>[]).map(
                        (key) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => triggerPreset(key)}
                            className={`min-h-[34px] rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                              cameraPreset === key
                                ? 'border-sky-400/60 bg-[#152238] text-sky-300'
                                : 'border-white/10 bg-[#111827] text-slate-300 hover:text-white'
                            }`}
                          >
                            {CAMERA_PRESETS[key].label}
                          </button>
                        )
                      )}
                    </div>

                    {/* Play/Pause & Reset */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        aria-label={isPlaying ? 'Pause 3D rotation' : 'Play 3D rotation'}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-white/10 bg-[#111827] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-white/25"
                      >
                        {isPlaying ? (
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{isPlaying ? 'Pause' : 'Play'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setArchMode('agi');
                          setFinishTheme('hologram');
                          setExploded(0);
                          setIsPlaying(true);
                          triggerPreset('overview');
                        }}
                        aria-label="Reset 3D view"
                        className="inline-flex min-h-[34px] items-center justify-center rounded-md border border-white/10 bg-[#111827] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Selected Node Readout Line */}
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs">
                    <div>
                      <span className="font-semibold text-sky-300">{selectedNodeInfo.label}: </span>
                      <span className="text-slate-300">{selectedNodeInfo.role}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerPreset('focus')}
                      className="text-[11px] font-medium text-sky-300 hover:underline"
                    >
                      Focus Selected Station
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
