import { useEffect, useRef } from 'react';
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

interface Study3DArtifactProps {
  levelNumber: number;
  isVictory: boolean;
  celebrateCount: number;
}

export function Study3DArtifact({
  levelNumber,
  isVictory,
  celebrateCount,
}: Study3DArtifactProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ levelNumber, isVictory, pulseBoost: 0 });

  useEffect(() => {
    stateRef.current.levelNumber = levelNumber;
    stateRef.current.isVictory = isVictory;
  }, [levelNumber, isVictory]);

  useEffect(() => {
    if (celebrateCount > 0) {
      stateRef.current.pulseBoost = 1.0;
    }
  }, [celebrateCount]);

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
    scene.fog = new THREE.FogExp2(0x0a101f, 0.05);

    const envTarget = createStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0.3, 1.9, 4.1);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.05, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false;

    const hemi = new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 0.9);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1e0, 2.2);
    key.position.set(3, 6, 4);
    scene.add(key);

    const backBlue = new THREE.PointLight(0x38bdf8, 18, 14, 1.4);
    backBlue.position.set(0, 1.2, -2.2);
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

    const haloTex = trackTex(createBlueHaloTexture(0.95, 0.5));
    const halo = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(5.5, 5.5)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: haloTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    halo.position.set(0, 1.1, -2.4);
    scene.add(halo);

    const floorTex = trackTex(
      createHoloFloorGridTexture(renderer.capabilities.getMaxAnisotropy())
    );
    const floor = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(4.2, 4.2)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: floorTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.85,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      )
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.01;
    scene.add(floor);

    const pedestal = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.95, 1.08, 0.22, 36)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.88,
          roughness: 0.25,
        })
      )
    );
    pedestal.position.y = 0.11;
    scene.add(pedestal);

    // Artifact Assembly
    const artifactGroup = new THREE.Group();
    artifactGroup.position.set(0, 1.15, 0);
    scene.add(artifactGroup);

    const crystalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.85,
        metalness: 0.25,
        roughness: 0.14,
        clearcoat: 1,
        iridescence: 0.7,
      })
    );
    const crystal = new THREE.Mesh(
      trackGeo(new THREE.IcosahedronGeometry(0.46, 1)),
      crystalMat
    );
    artifactGroup.add(crystal);

    // 5 Unlockable/Level Orbital Rings & Satellites reflecting active Level (1–5)
    const rings = [0, 1, 2].map((idx) => {
      const rMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: idx === 2 ? 0xfbbf24 : 0x7dd3fc,
          emissive: idx === 2 ? 0xd97706 : 0x0284c7,
          emissiveIntensity: 0.45,
          metalness: 0.9,
          roughness: 0.2,
        })
      );
      const rMesh = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.68 + idx * 0.16, 0.025, 14, 48)),
        rMat
      );
      artifactGroup.add(rMesh);
      return rMesh;
    });

    const satMeshes = [0, 1, 2, 3, 4].map((idx) => {
      const sMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: idx === 4 ? 0xfbbf24 : 0x38bdf8,
          emissive: idx === 4 ? 0xf59e0b : 0x0ea5e9,
          emissiveIntensity: 0.95,
        })
      );
      const sMesh = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.11, 0)), sMat);
      artifactGroup.add(sMesh);
      return sMesh;
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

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

      const s = stateRef.current;
      s.pulseBoost = Math.max(0, s.pulseBoost - delta * 1.4);

      const spinSpeed = 0.65 + s.pulseBoost * 3.5;
      crystal.rotation.y += delta * spinSpeed;
      crystal.rotation.x = Math.sin(elapsed * 0.6) * 0.25;
      artifactGroup.position.y = 1.15 + Math.sin(elapsed * 1.6) * 0.06;

      if (s.isVictory) {
        crystalMat.color.setHex(0xfbbf24);
        crystalMat.emissive.setHex(0xf59e0b);
        crystalMat.emissiveIntensity = 1.1 + s.pulseBoost * 0.8;
      } else {
        crystalMat.color.setHex(0x38bdf8);
        crystalMat.emissive.setHex(0x0ea5e9);
        crystalMat.emissiveIntensity = 0.8 + s.pulseBoost * 0.9;
      }

      rings.forEach((ring, idx) => {
        ring.visible = s.isVictory || idx <= Math.min(2, Math.floor((s.levelNumber - 1) / 1.5));
        ring.rotation.set(
          elapsed * (0.45 + idx * 0.2),
          elapsed * (0.35 - idx * 0.15),
          idx * 0.6
        );
      });

      const activeSats = s.isVictory ? 5 : s.levelNumber;
      satMeshes.forEach((sat, idx) => {
        sat.visible = idx < activeSats;
        const a = elapsed * (1.2 + s.pulseBoost * 2.5) + (idx / Math.max(activeSats, 1)) * Math.PI * 2;
        sat.position.set(
          Math.cos(a) * 1.15,
          Math.sin(a * 2 + idx) * 0.24,
          Math.sin(a) * 1.15
        );
        sat.rotation.y = elapsed * 1.8;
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
    <div className="blue-backlight-card relative overflow-hidden rounded-xl border border-sky-400/35 bg-[#0a101f]">
      <div ref={mountRef} className="h-[190px] w-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-2.5 left-3 z-10 rounded-md border border-sky-400/25 bg-[#090d16]/90 px-2.5 py-1 text-[11px] font-medium text-sky-300">
        {isVictory ? '3D AGI Sovereign Trophy' : `3D Level ${levelNumber} Artifact Core`}
      </div>
    </div>
  );
}
