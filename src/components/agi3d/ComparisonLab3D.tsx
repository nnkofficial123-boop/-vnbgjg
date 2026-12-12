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

interface ComparisonLab3DProps {
  mode: 'narrow' | 'agi';
  novelty: number;
  isBlocked: boolean;
  effectiveScore: number;
}

const _pPos = new THREE.Vector3();
const _pScale = new THREE.Vector3();
const _pQuat = new THREE.Quaternion();
const _pMat = new THREE.Matrix4();

export function ComparisonLab3D({
  mode,
  novelty,
  isBlocked,
  effectiveScore,
}: ComparisonLab3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({ mode, novelty, isBlocked, effectiveScore });
  propsRef.current = { mode, novelty, isBlocked, effectiveScore };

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
      40,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      60
    );
    camera.position.set(0, 2.7, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.9, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.0;
    controls.maxDistance = 9.5;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;

    const hemi = new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 0.9);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1e0, 2.1);
    key.position.set(4, 7, 4);
    scene.add(key);

    const backBlue = new THREE.PointLight(0x38bdf8, 20, 18, 1.4);
    backBlue.position.set(0, 1.6, -2.5);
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

    const haloTex = trackTex(createBlueHaloTexture(0.92, 0.45));
    const haloGeo = trackGeo(new THREE.PlaneGeometry(10.5, 6));
    const haloMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: haloTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(0, 1.2, -3.2);
    scene.add(halo);

    const floorTex = trackTex(
      createHoloFloorGridTexture(renderer.capabilities.getMaxAnisotropy())
    );
    const floorGeo = trackGeo(new THREE.PlaneGeometry(8.5, 4.8));
    const floorMat = trackMat(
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
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.01;
    scene.add(floor);

    // Input Crystal Beacon (Left: x = -2.4)
    const inputGroup = new THREE.Group();
    inputGroup.position.set(-2.4, 0.95, 0);
    scene.add(inputGroup);

    const inputBaseGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.5, 0.16, 24));
    const darkMetalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.88,
        roughness: 0.25,
      })
    );
    const inputBase = new THREE.Mesh(inputBaseGeo, darkMetalMat);
    inputBase.position.y = -0.87;
    inputGroup.add(inputBase);

    const inputGeo = trackGeo(new THREE.OctahedronGeometry(0.36, 0));
    const inputMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.8,
        roughness: 0.2,
        metalness: 0.3,
      })
    );
    const inputCrystal = new THREE.Mesh(inputGeo, inputMat);
    inputGroup.add(inputCrystal);

    // Output Beacon (Right: x = +2.4)
    const outputGroup = new THREE.Group();
    outputGroup.position.set(2.4, 0.95, 0);
    scene.add(outputGroup);

    const outputBase = new THREE.Mesh(inputBaseGeo, darkMetalMat);
    outputBase.position.y = -0.87;
    outputGroup.add(outputBase);

    const outputGeo = trackGeo(new THREE.DodecahedronGeometry(0.36, 0));
    const outputMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 0.8,
        roughness: 0.2,
        metalness: 0.3,
      })
    );
    const outputCrystal = new THREE.Mesh(outputGeo, outputMat);
    outputGroup.add(outputCrystal);

    // Center Architecture Assembly (x = 0)
    const centerGroup = new THREE.Group();
    centerGroup.position.set(0, 0.95, 0);
    scene.add(centerGroup);

    // Narrow AI Single-Track Frame + Barrier Shield
    const narrowGroup = new THREE.Group();
    centerGroup.add(narrowGroup);

    const narrowBoxGeo = trackGeo(new THREE.BoxGeometry(0.95, 0.65, 0.65));
    const narrowBoxMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        metalness: 0.6,
        roughness: 0.2,
        clearcoat: 1,
      })
    );
    const narrowBox = new THREE.Mesh(narrowBoxGeo, narrowBoxMat);
    narrowGroup.add(narrowBox);

    const laneCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.4, 0.95, 0),
      new THREE.Vector3(0, 0.95, 0),
      new THREE.Vector3(2.4, 0.95, 0),
    ]);
    const laneGeo = trackGeo(new THREE.TubeGeometry(laneCurve, 32, 0.035, 10, false));
    const laneMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.55,
      })
    );
    const laneTube = new THREE.Mesh(laneGeo, laneMat);
    laneTube.position.y = -0.95;
    narrowGroup.add(laneTube);

    // Amber Boundary Wall when Narrow AI stalls
    const wallGeo = trackGeo(new THREE.BoxGeometry(0.1, 1.0, 1.1));
    const wallMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.78,
      })
    );
    const barrierWall = new THREE.Mesh(wallGeo, wallMat);
    barrierWall.position.set(1.15, 0, 0);
    narrowGroup.add(barrierWall);

    // AGI Adaptive Multi-Node Web
    const agiGroup = new THREE.Group();
    centerGroup.add(agiGroup);

    const agiSphereGeo = trackGeo(new THREE.IcosahedronGeometry(0.48, 1));
    const agiSphereMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.85,
        metalness: 0.25,
        roughness: 0.14,
        clearcoat: 1,
      })
    );
    const agiSphere = new THREE.Mesh(agiSphereGeo, agiSphereMat);
    agiGroup.add(agiSphere);

    const agiRingGeo = trackGeo(new THREE.TorusGeometry(0.72, 0.03, 14, 48));
    const agiRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.55,
        metalness: 0.88,
        roughness: 0.2,
      })
    );
    const agiRing = new THREE.Mesh(agiRingGeo, agiRingMat);
    agiGroup.add(agiRing);

    // 4 Skill Pods linked around the AGI Hub
    const skillOffsets = [
      new THREE.Vector3(-0.7, 0.92, -0.7),
      new THREE.Vector3(0.7, 0.92, -0.7),
      new THREE.Vector3(-0.7, -0.58, 0.75),
      new THREE.Vector3(0.7, -0.58, 0.75),
    ];
    const skillPods = skillOffsets.map((offset) => {
      const pGeo = trackGeo(new THREE.OctahedronGeometry(0.18, 0));
      const pMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.85,
        })
      );
      const pod = new THREE.Mesh(pGeo, pMat);
      pod.position.copy(offset);
      agiGroup.add(pod);

      const bridgeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        offset.clone().multiplyScalar(0.55),
        offset.clone(),
      ]);
      const bridgeGeo = trackGeo(new THREE.TubeGeometry(bridgeCurve, 16, 0.018, 8, false));
      const bridgeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.5,
          transparent: true,
          opacity: 0.85,
        })
      );
      const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
      agiGroup.add(bridge);

      return { pod, pMat, bridgeMat };
    });

    // Main Input -> Hub -> Output transfer curves for packets
    const agiTopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.4, 0.95, 0),
      new THREE.Vector3(-0.7, 1.87, -0.7),
      new THREE.Vector3(0, 0.95, 0),
      new THREE.Vector3(0.7, 1.87, -0.7),
      new THREE.Vector3(2.4, 0.95, 0),
    ]);
    const agiBottomCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.4, 0.95, 0),
      new THREE.Vector3(-0.7, 0.37, 0.75),
      new THREE.Vector3(0, 0.95, 0),
      new THREE.Vector3(0.7, 0.37, 0.75),
      new THREE.Vector3(2.4, 0.95, 0),
    ]);

    const agiTrackMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.75,
      })
    );
    const agiTrackTop = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(agiTopCurve, 40, 0.022, 8, false)),
      agiTrackMat
    );
    const agiTrackBottom = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(agiBottomCurve, 40, 0.022, 8, false)),
      agiTrackMat
    );
    scene.add(agiTrackTop, agiTrackBottom);

    // Instanced Packets
    const packetCount = 16;
    const packetGeo = trackGeo(new THREE.SphereGeometry(0.06, 12, 12));
    const packetMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.25,
      })
    );
    const packetMesh = new THREE.InstancedMesh(packetGeo, packetMat, packetCount);
    packetMesh.frustumCulled = false;
    scene.add(packetMesh);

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

      const { mode: m, novelty: nov, isBlocked: blocked } = propsRef.current;
      const isAgi = m === 'agi';

      // Input crystal color shifts with task novelty
      const novRatio = nov / 100;
      inputMat.color.setHSL(0.55 - novRatio * 0.42, 0.9, 0.58);
      inputMat.emissive.setHSL(0.55 - novRatio * 0.42, 0.9, 0.45);
      inputCrystal.rotation.y = elapsed * (0.7 + novRatio * 1.4);

      // Output crystal color reflects success vs stalled
      if (blocked) {
        outputMat.color.setHex(0xf59e0b);
        outputMat.emissive.setHex(0xd97706);
        outputMat.emissiveIntensity = 0.35;
      } else {
        outputMat.color.setHex(0x34d399);
        outputMat.emissive.setHex(0x10b981);
        outputMat.emissiveIntensity = 0.95;
      }
      outputCrystal.rotation.y = -elapsed * 0.65;

      // Toggle Narrow vs AGI structures smoothly
      narrowGroup.visible = !isAgi;
      agiGroup.visible = isAgi;
      agiTrackTop.visible = isAgi;
      agiTrackBottom.visible = isAgi;

      if (!isAgi) {
        narrowBoxMat.color.setHex(blocked ? 0xf59e0b : 0x38bdf8);
        narrowBoxMat.emissive.setHex(blocked ? 0xb45309 : 0x0284c7);
        laneMat.color.setHex(blocked ? 0xf59e0b : 0x38bdf8);
        barrierWall.visible = blocked;
        barrierWall.scale.y = THREE.MathUtils.damp(
          barrierWall.scale.y,
          blocked ? 1 : 0.01,
          8,
          delta
        );
      } else {
        agiSphere.rotation.y = elapsed * 0.6;
        agiRing.rotation.set(elapsed * 0.8, elapsed * 0.5, 0.4);
        skillPods.forEach((sp, i) => {
          sp.pod.rotation.y = elapsed * 1.1 + i;
        });
      }

      // Animate data packets
      for (let i = 0; i < packetCount; i++) {
        if (isAgi) {
          const curve = i % 2 === 0 ? agiTopCurve : agiBottomCurve;
          const t = (elapsed * 0.45 + i / packetCount) % 1;
          curve.getPointAt(t, _pPos);
          _pScale.setScalar(1);
        } else if (blocked) {
          // Packets bounce & stall before the barrier at t ~ 0.68
          const raw = (elapsed * 0.42 + i / packetCount) % 0.66;
          laneCurve.getPointAt(raw, _pPos);
          _pScale.setScalar(0.95);
        } else {
          const t = (elapsed * 0.48 + i / packetCount) % 1;
          laneCurve.getPointAt(t, _pPos);
          _pScale.setScalar(1);
        }
        _pMat.compose(_pPos, _pQuat, _pScale);
        packetMesh.setMatrixAt(i, _pMat);
      }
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
    <div className="blue-backlight-card relative my-6 overflow-hidden rounded-lg border border-sky-400/35 bg-[#0a101f]">
      <div
        ref={mountRef}
        className="h-[250px] w-full cursor-grab active:cursor-grabbing sm:h-[280px]"
      />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0a101f] p-4 text-xs text-slate-300">
          3D Architecture Lab suspended — reload to restore.
        </div>
      )}
      <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-md border border-sky-400/25 bg-[#090d16]/90 px-3 py-1 text-[11px] text-sky-300">
        {mode === 'narrow'
          ? isBlocked
            ? '3D Narrow Lane · Barrier Engaged'
            : '3D Narrow Lane · Exact Match'
          : '3D AGI Web · Cross-Domain Transfer'}
      </div>
      <div className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-md border border-white/10 bg-[#090d16]/90 px-3 py-1 font-mono text-[11px] tabular-nums text-slate-200">
        Novelty {novelty}% · Fit {effectiveScore}%
      </div>
    </div>
  );
}
