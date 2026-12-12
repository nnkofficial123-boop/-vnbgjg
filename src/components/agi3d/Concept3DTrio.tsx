import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createBlueHaloTexture,
  createHoloFloorGridTexture,
  createStudioEnvironment,
  createStudioRenderer,
  detectSoftwareWebGL,
  observeContainerResize,
  scheduleSoftwareGlAfterDraw,
} from './threeHelpers';

export type TierId = 'traditional' | 'narrow' | 'agi';

interface Concept3DTrioProps {
  selectedTier: TierId;
  onSelectTier: (tier: TierId) => void;
}

const TIER_LABELS: Record<TierId, { title: string; subtitle: string }> = {
  traditional: {
    title: '1. Traditional Software',
    subtitle: 'Rigid stepped gears & pre-written rules',
  },
  narrow: {
    title: "2. Today's Narrow AI",
    subtitle: 'Single-lane high-speed pattern prism',
  },
  agi: {
    title: '3. Artificial General Intelligence',
    subtitle: 'Unified gyroscopic reasoning core',
  },
};

export function Concept3DTrio({ selectedTier, onSelectTier }: Concept3DTrioProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<TierId>(selectedTier);
  const onSelectRef = useRef(onSelectTier);
  selectedRef.current = selectedTier;
  onSelectRef.current = onSelectTier;

  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(container, isSoftwareGl);
    } catch {
      return;
    }

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a101f);
    scene.fog = new THREE.FogExp2(0x0a101f, 0.045);

    const envTarget = createStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      60
    );
    camera.position.set(0, 2.55, 7.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.05, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.6;
    controls.maxDistance = 10.5;
    controls.minPolarAngle = 0.4;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;

    const hemi = new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 0.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1e0, 2.2);
    key.position.set(4, 7, 4);
    scene.add(key);

    const backBlue = new THREE.PointLight(0x38bdf8, 22, 18, 1.4);
    backBlue.position.set(0, 1.8, -2.8);
    scene.add(backBlue);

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

    const haloTex = trackTex(createBlueHaloTexture(0.9, 0.45));
    const haloGeo = trackGeo(new THREE.PlaneGeometry(11, 6.2));
    const haloMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: haloTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(0, 1.35, -3.5);
    scene.add(halo);

    // Three grounded pedestals at x = -2.6, 0, +2.6
    const floorTex = trackTex(
      createHoloFloorGridTexture(renderer.capabilities.getMaxAnisotropy())
    );
    const hitTargets: THREE.Mesh[] = [];

    const buildStageBase = (x: number, tierId: TierId) => {
      const stageGroup = new THREE.Group();
      stageGroup.position.set(x, 0, 0);

      const gridGeo = trackGeo(new THREE.PlaneGeometry(2.3, 2.3));
      const gridMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: floorTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.78,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      const grid = new THREE.Mesh(gridGeo, gridMat);
      grid.rotation.x = -Math.PI / 2;
      grid.position.y = 0.01;
      stageGroup.add(grid);

      const plinthGeo = trackGeo(new THREE.CylinderGeometry(0.88, 0.98, 0.18, 36));
      const plinthMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.85,
          roughness: 0.28,
        })
      );
      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.y = 0.09;
      stageGroup.add(plinth);

      const ringGeo = trackGeo(new THREE.TorusGeometry(0.9, 0.025, 12, 48));
      const ringMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.4,
          metalness: 0.8,
          roughness: 0.25,
        })
      );
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.18;
      stageGroup.add(ring);

      const hitGeo = trackGeo(new THREE.BoxGeometry(2.0, 2.4, 2.0));
      const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = 1.2;
      hitMesh.layers.set(1);
      hitMesh.userData = { tierId };
      stageGroup.add(hitMesh);
      hitTargets.push(hitMesh);

      scene.add(stageGroup);
      return { stageGroup, ringMat };
    };

    // --- Tier 1: Traditional Software (Precision Stepped Logic Cube + Gears) ---
    const t1Base = buildStageBase(-2.6, 'traditional');
    const t1Model = new THREE.Group();
    t1Model.position.set(0, 1.05, 0);
    t1Base.stageGroup.add(t1Model);

    const cubeGeo = trackGeo(new THREE.BoxGeometry(0.7, 0.7, 0.7));
    const cubeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x64748b,
        metalness: 0.85,
        roughness: 0.35,
      })
    );
    const t1Cube = new THREE.Mesh(cubeGeo, cubeMat);
    t1Model.add(t1Cube);

    const t1WireGeo = trackGeo(new THREE.BoxGeometry(0.76, 0.76, 0.76));
    const t1WireMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        wireframe: true,
      })
    );
    t1Model.add(new THREE.Mesh(t1WireGeo, t1WireMat));

    const gearRingGeo = trackGeo(new THREE.TorusGeometry(0.62, 0.05, 10, 24));
    const gearRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.9,
        roughness: 0.25,
      })
    );
    const t1Gear = new THREE.Mesh(gearRingGeo, gearRingMat);
    t1Model.add(t1Gear);

    // --- Tier 2: Narrow AI (Single-Lane Channel Prism) ---
    const t2Base = buildStageBase(0, 'narrow');
    const t2Model = new THREE.Group();
    t2Model.position.set(0, 1.05, 0);
    t2Base.stageGroup.add(t2Model);

    const prismGeo = trackGeo(new THREE.OctahedronGeometry(0.54, 0));
    const prismMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        metalness: 0.35,
        roughness: 0.16,
        clearcoat: 1,
      })
    );
    const t2Prism = new THREE.Mesh(prismGeo, prismMat);
    t2Model.add(t2Prism);

    const railGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 16));
    const railMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.65,
      })
    );
    const rail = new THREE.Mesh(railGeo, railMat);
    rail.rotation.z = Math.PI / 2;
    t2Model.add(rail);

    // --- Tier 3: AGI (Multi-Ringed Unified Neural Sphere + 4 Satellites) ---
    const t3Base = buildStageBase(2.6, 'agi');
    const t3Model = new THREE.Group();
    t3Model.position.set(0, 1.15, 0);
    t3Base.stageGroup.add(t3Model);

    const agiCoreGeo = trackGeo(new THREE.IcosahedronGeometry(0.42, 1));
    const agiCoreMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.85,
        metalness: 0.2,
        roughness: 0.12,
        clearcoat: 1,
        iridescence: 0.7,
      })
    );
    const t3Core = new THREE.Mesh(agiCoreGeo, agiCoreMat);
    t3Model.add(t3Core);

    const t3RingAGeo = trackGeo(new THREE.TorusGeometry(0.66, 0.032, 14, 48));
    const t3RingAMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.3,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    const t3RingA = new THREE.Mesh(t3RingAGeo, t3RingAMat);
    t3Model.add(t3RingA);

    const t3RingBGeo = trackGeo(new THREE.TorusGeometry(0.82, 0.024, 14, 48));
    const t3RingBMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    const t3RingB = new THREE.Mesh(t3RingBGeo, t3RingBMat);
    t3Model.add(t3RingB);

    const t3Sats = [0, 1, 2, 3].map((idx) => {
      const satGeo = trackGeo(new THREE.SphereGeometry(0.075, 12, 12));
      const satMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: idx % 2 === 0 ? 0x38bdf8 : 0x34d399,
          emissive: idx % 2 === 0 ? 0x38bdf8 : 0x34d399,
          emissiveIntensity: 0.9,
        })
      );
      const sat = new THREE.Mesh(satGeo, satMat);
      t3Model.add(sat);
      return sat;
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const tierId = hits[0].object.userData?.tierId as TierId | undefined;
        if (tierId) {
          onSelectRef.current(tierId);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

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

      const active = selectedRef.current;

      // Tier 1: rigid stepped mechanical tick
      const stepped = Math.floor(elapsed * 2) * 0.4;
      t1Cube.rotation.y = stepped;
      t1Gear.rotation.z = -elapsed * 0.7;

      // Tier 2: fast single-axis spin
      t2Prism.rotation.y = elapsed * 1.4;

      // Tier 3: fluid multi-axis AGI harmonization
      t3Core.rotation.y = elapsed * 0.6;
      t3RingA.rotation.set(elapsed * 0.7, elapsed * 0.4, 0.3);
      t3RingB.rotation.set(-elapsed * 0.5, 0.4, elapsed * 0.6);
      t3Sats.forEach((sat, idx) => {
        const a = elapsed * 1.5 + (idx / t3Sats.length) * Math.PI * 2;
        sat.position.set(Math.cos(a) * 0.92, Math.sin(a * 2) * 0.24, Math.sin(a) * 0.92);
      });

      // Highlight selected 3D model smoothly
      const targets: [THREE.Group, THREE.MeshStandardMaterial, boolean, number][] = [
        [t1Model, t1Base.ringMat, active === 'traditional', 1.05],
        [t2Model, t2Base.ringMat, active === 'narrow', 1.05],
        [t3Model, t3Base.ringMat, active === 'agi', 1.15],
      ];
      targets.forEach(([group, ringMat, isSel, baseY]) => {
        const targetY = isSel ? baseY + 0.22 : baseY;
        const targetS = isSel ? 1.18 : 0.94;
        group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 7, delta);
        const s = THREE.MathUtils.damp(group.scale.x, targetS, 7, delta);
        group.scale.setScalar(s);
        ringMat.emissiveIntensity = isSel ? 1.2 : 0.25;
      });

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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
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
    <div className="relative mt-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 -z-10 rounded-2xl opacity-80 blur-2xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(56,189,248,0.5) 0%, rgba(37,99,235,0.25) 60%, rgba(9,13,22,0) 85%)',
        }}
      />
      <div className="blue-backlight-card relative overflow-hidden rounded-xl border border-sky-400/35 bg-[#0a101f]">
        <div ref={mountRef} className="h-[260px] w-full cursor-grab active:cursor-grabbing sm:h-[300px]" />

        {contextLost && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0a101f] p-6 text-center text-sm text-slate-300">
            3D Evolution View suspended — reload to restore.
          </div>
        )}

        <div className="pointer-events-none absolute top-3 left-3.5 z-10 rounded-md border border-sky-400/25 bg-[#090d16]/90 px-3 py-1.5 text-[11px] text-sky-300">
          3D Evolution Models · Click any sculpture to inspect
        </div>

        <div className="grid grid-cols-3 border-t border-white/10 bg-[#090d16]/95 text-center">
          {(['traditional', 'narrow', 'agi'] as TierId[]).map((id) => {
            const active = selectedTier === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTier(id)}
                className={`px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  active ? 'bg-[#132238] text-sky-200' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <p className="text-xs font-semibold">{TIER_LABELS[id].title}</p>
                <p className="mt-0.5 hidden text-[11px] text-slate-400 sm:block">
                  {TIER_LABELS[id].subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
