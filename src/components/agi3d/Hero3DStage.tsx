import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Network } from 'lucide-react';
import {
  createBlueHaloTexture,
  createHoloFloorGridTexture,
  createStudioEnvironment,
  createStudioRenderer,
  detectSoftwareWebGL,
  observeContainerResize,
  scheduleSoftwareGlAfterDraw,
} from './threeHelpers';

type HeroModelMode = 'agi' | 'narrow';

const _tmpPos = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();
const _tmpScale = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _tmpMat = new THREE.Matrix4();

export function Hero3DStage() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<HeroModelMode>('agi');
  const [webglError, setWebglError] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const modeRef = useRef<HeroModelMode>('agi');
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(container, isSoftwareGl);
    } catch {
      setWebglError(true);
      return;
    }

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090f1d);
    scene.fog = new THREE.FogExp2(0x090f1d, 0.055);

    const envTarget = createStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      60
    );
    camera.position.set(0.3, 2.35, 5.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.55, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 8.2;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;

    // 3-Point Studio Lighting + Intense Blue Backlight
    const hemi = new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 0.9);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1e0, 2.1);
    key.position.set(4, 7, 4);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 2.6);
    rim.position.set(-4, 4, -4);
    scene.add(rim);

    const backLight = new THREE.PointLight(0x38bdf8, 18, 16, 1.5);
    backLight.position.set(0, 1.7, -2.5);
    scene.add(backLight);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    // Bright blue volumetric halo behind model
    const haloTex = trackTex(createBlueHaloTexture(0.95, 0.52));
    const haloGeo = trackGeo(new THREE.PlaneGeometry(7.8, 7.8));
    const haloMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: haloTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.set(0, 1.65, -3.2);
    scene.add(haloMesh);

    // Holographic floor ring deck grounded at y = 0
    const floorTex = trackTex(
      createHoloFloorGridTexture(renderer.capabilities.getMaxAnisotropy())
    );
    const floorGeo = trackGeo(new THREE.PlaneGeometry(7.5, 7.5));
    const floorMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: floorTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0.01;
    scene.add(floorMesh);

    // Grounded Lathe pedestal ring
    const baseGeo = trackGeo(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(1.5, 0),
          new THREE.Vector2(1.42, 0.14),
          new THREE.Vector2(0.85, 0.18),
          new THREE.Vector2(0.65, 0.34),
          new THREE.Vector2(0, 0.34),
        ],
        48
      )
    );
    const baseMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.88,
        roughness: 0.25,
      })
    );
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    scene.add(baseMesh);

    // Core constellation assembly
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 1.65, 0);
    scene.add(coreGroup);

    const nucleusGeo = trackGeo(new THREE.IcosahedronGeometry(0.48, 1));
    const nucleusMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.8,
        metalness: 0.25,
        roughness: 0.15,
        clearcoat: 1,
        iridescence: 0.65,
      })
    );
    const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
    coreGroup.add(nucleus);

    const cageGeo = trackGeo(new THREE.DodecahedronGeometry(0.76, 0));
    const cageMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        metalness: 0.88,
        roughness: 0.22,
        wireframe: true,
      })
    );
    const cage = new THREE.Mesh(cageGeo, cageMat);
    coreGroup.add(cage);

    const ringAGeo = trackGeo(new THREE.TorusGeometry(1.05, 0.032, 16, 64));
    const ringAMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.92,
        roughness: 0.18,
      })
    );
    const ringA = new THREE.Mesh(ringAGeo, ringAMat);
    ringA.rotation.set(0.6, 0.2, 0.3);
    coreGroup.add(ringA);

    const ringBGeo = trackGeo(new THREE.TorusGeometry(1.26, 0.026, 16, 64));
    const ringBMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.22,
      })
    );
    const ringB = new THREE.Mesh(ringBGeo, ringBMat);
    ringB.rotation.set(-0.75, 0.4, -0.4);
    coreGroup.add(ringB);

    // 6 Satellite Nodes that transition between Unified Orbit (AGI) and Isolated Parallel Lanes (Narrow)
    const nodeSpecs = [
      { color: 0x38bdf8 },
      { color: 0x60a5fa },
      { color: 0x34d399 },
      { color: 0x818cf8 },
      { color: 0xfbbf24 },
      { color: 0x22d3ee },
    ];

    const satellites = nodeSpecs.map((spec, idx) => {
      const a = (idx / nodeSpecs.length) * Math.PI * 2;
      const agiPos = new THREE.Vector3(
        Math.cos(a) * 1.72,
        Math.sin(idx * 1.4) * 0.42,
        Math.sin(a) * 1.72
      );
      const narrowPos = new THREE.Vector3((idx - 2.5) * 0.68, -0.35, 0.55);

      const g = new THREE.Group();
      g.position.copy(agiPos);

      const shellGeo = trackGeo(new THREE.OctahedronGeometry(0.18, 0));
      const shellMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.85,
          roughness: 0.26,
        })
      );
      const shell = new THREE.Mesh(shellGeo, shellMat);
      g.add(shell);

      const orbGeo = trackGeo(new THREE.SphereGeometry(0.1, 16, 16));
      const orbMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );
      const orb = new THREE.Mesh(orbGeo, orbMat);
      g.add(orb);

      const haloRingGeo = trackGeo(new THREE.TorusGeometry(0.22, 0.016, 10, 32));
      const haloRingMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: spec.color,
          metalness: 0.85,
          roughness: 0.22,
        })
      );
      const haloRing = new THREE.Mesh(haloRingGeo, haloRingMat);
      haloRing.rotation.x = Math.PI / 2;
      g.add(haloRing);

      coreGroup.add(g);

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        agiPos.clone().multiplyScalar(0.5).add(new THREE.Vector3(0, 0.25, 0)),
        agiPos.clone(),
      ]);
      const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, 20, 0.018, 8, false));
      const tubeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.85,
        })
      );
      const conduit = new THREE.Mesh(tubeGeo, tubeMat);
      coreGroup.add(conduit);

      return { group: g, shell, orbMat, conduit, tubeMat, curve, agiPos, narrowPos };
    });

    // Instanced signal packets
    const packetsPerNode = 4;
    const packetCount = satellites.length * packetsPerNode;
    const packetGeo = trackGeo(new THREE.SphereGeometry(0.042, 10, 10));
    const packetMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.25,
      })
    );
    const packetMesh = new THREE.InstancedMesh(packetGeo, packetMat, packetCount);
    packetMesh.frustumCulled = false;
    coreGroup.add(packetMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const stopResizeObserver = observeContainerResize(container, camera, renderer);

    let isVisible = true;
    let isLoopScheduled = false;
    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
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
      elapsed += delta;

      const isAgi = modeRef.current === 'agi';

      nucleus.rotation.y = elapsed * 0.55;
      nucleus.rotation.x = Math.sin(elapsed * 0.4) * 0.25;
      const targetCoreScale = isAgi ? 1.0 : 0.45;
      const s = THREE.MathUtils.damp(nucleus.scale.x, targetCoreScale, 6, delta);
      nucleus.scale.setScalar(s);

      cage.rotation.y = -elapsed * 0.3;
      cage.scale.setScalar(s);
      ringA.rotation.z = elapsed * 0.4;
      ringB.rotation.y = -elapsed * 0.32;
      ringA.visible = isAgi || s > 0.6;
      ringB.visible = isAgi || s > 0.6;

      let pIdx = 0;
      satellites.forEach((sat, idx) => {
        if (isAgi) {
          _tmpTarget.copy(sat.agiPos);
          _tmpTarget.y += Math.sin(elapsed * 1.5 + idx) * 0.08;
        } else {
          _tmpTarget.copy(sat.narrowPos);
          _tmpTarget.y += Math.sin(elapsed * 1.5 + idx * 0.9) * 0.05;
        }
        sat.group.position.x = THREE.MathUtils.damp(sat.group.position.x, _tmpTarget.x, 6, delta);
        sat.group.position.y = THREE.MathUtils.damp(sat.group.position.y, _tmpTarget.y, 6, delta);
        sat.group.position.z = THREE.MathUtils.damp(sat.group.position.z, _tmpTarget.z, 6, delta);
        sat.shell.rotation.y = elapsed * 0.8 + idx;

        const isActive = isAgi || idx === 0;
        sat.orbMat.emissiveIntensity = isActive ? 1.0 : 0.15;
        sat.tubeMat.opacity = isAgi ? 0.82 : 0.08;

        for (let p = 0; p < packetsPerNode; p++) {
          if (isAgi) {
            const t = (elapsed * 0.42 + p / packetsPerNode + idx * 0.18) % 1;
            sat.curve.getPointAt(t, _tmpPos);
            _tmpScale.setScalar(1);
          } else {
            _tmpPos.set(0, -40, 0);
            _tmpScale.setScalar(0.001);
          }
          _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
          packetMesh.setMatrixAt(pIdx++, _tmpMat);
        }
      });
      packetMesh.instanceMatrix.needsUpdate = true;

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

    tick(performance.now());

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      stopResizeObserver();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="blue-backlight-strong relative h-full min-h-[340px] w-full overflow-hidden rounded-xl border border-sky-400/40 bg-[#090f1d] lg:min-h-[390px]">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {(webglError || contextLost) && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0b1120] p-8 text-center">
          <Network className="mb-3 h-12 w-12 text-sky-400" aria-hidden="true" />
          <p className="font-display text-base font-semibold text-slate-100">
            From Narrow Channels to General Reasoning
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Visual 3D model of cross-domain concept transfer
          </p>
        </div>
      )}

      {/* Top Spec Tag */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 rounded-lg border border-sky-400/25 bg-[#090d16]/90 px-3 py-1.5">
        <p className="text-[11px] font-medium text-sky-300">
          Live 3D Neural Model · Drag to Orbit
        </p>
      </div>

      {/* Bottom Interactive Mode Switch */}
      <div className="absolute inset-x-3.5 bottom-3.5 z-10 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-400/25 bg-[#090d16]/90 px-3 py-2">
        <p className="text-xs font-medium text-slate-200">
          {mode === 'agi' ? 'Unified AGI Constellation' : 'Disconnected Narrow Lanes'}
        </p>
        <div className="flex items-center gap-1 rounded-md border border-white/10 bg-[#111827] p-0.5">
          <button
            type="button"
            onClick={() => setMode('agi')}
            className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              mode === 'agi' ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            AGI Core
          </button>
          <button
            type="button"
            onClick={() => setMode('narrow')}
            className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              mode === 'narrow' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            Narrow AI
          </button>
        </div>
      </div>
    </div>
  );
}
