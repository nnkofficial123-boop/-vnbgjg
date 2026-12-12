import * as THREE from 'three';
import { createHoloFloorGridTexture } from './threeHelpers';

export type CoreFinishTheme = 'hologram' | 'titanium' | 'obsidian';

export interface AgiDomainNodeMeta {
  id: string;
  label: string;
  role: string;
  basePosition: THREE.Vector3;
  color: number;
}

export interface Agi3DAssembly {
  root: THREE.Group;
  coreGroup: THREE.Group;
  innerNucleus: THREE.Mesh;
  outerShell: THREE.Mesh;
  synapseMesh: THREE.InstancedMesh;
  synapsePositions: THREE.Vector3[];
  gimbalRings: THREE.Mesh[];
  motesMesh: THREE.InstancedMesh;
  moteCount: number;
  domainNodes: {
    group: THREE.Group;
    hitMesh: THREE.Mesh;
    podBody: THREE.Mesh;
    podAccent: THREE.Mesh;
    podRingA: THREE.Mesh;
    podRingB: THREE.Mesh;
    podSatellite: THREE.Mesh;
    conduit: THREE.Mesh;
    conduitSleeve: THREE.Mesh;
    curve: THREE.CatmullRomCurve3;
    meta: AgiDomainNodeMeta;
  }[];
  packetMesh: THREE.InstancedMesh;
  packetCount: number;
  nucleusTimeUniform: { value: number };
  applyFinishTheme: (theme: CoreFinishTheme) => void;
  dispose: () => void;
}

const DOMAIN_SPECS: Omit<AgiDomainNodeMeta, 'basePosition'>[] = [
  {
    id: 'perception',
    label: 'Multimodal Perception',
    role: 'Connects sight, sound, and language into shared concepts.',
    color: 0x38bdf8,
  },
  {
    id: 'world-model',
    label: 'Causal World Model',
    role: 'Simulates physics and cause-and-effect before acting.',
    color: 0x60a5fa,
  },
  {
    id: 'memory',
    label: 'Long-Term Memory',
    role: 'Retains new skills continuously without forgetting prior lessons.',
    color: 0x34d399,
  },
  {
    id: 'planning',
    label: 'Multi-Step Planning',
    role: 'Tests candidate paths, spots errors, and revises strategy.',
    color: 0x818cf8,
  },
  {
    id: 'alignment',
    label: 'Safety & Alignment Core',
    role: 'Enforces human values, transparency, and oversight checks.',
    color: 0xfbbf24,
  },
];

function createCalibrationDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    ctx.fillStyle = '#0c1526';
    ctx.fillRect(0, 0, size, size);

    // Subtle radial sheen
    const sheen = ctx.createRadialGradient(cx, cy, 40, cx, cy, 240);
    sheen.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
    sheen.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, size, size);

    // Concentric calibration rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    [115, 165, 212, 238].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Radial tick marks
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2;
      const isMajor = i % 6 === 0;
      const innerR = isMajor ? 188 : 200;
      const outerR = 212;
      ctx.strokeStyle = isMajor ? 'rgba(125, 211, 252, 0.85)' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = isMajor ? 2.5 : 1.25;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
      ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.82)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.38)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function buildAgiCoreModel(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): Agi3DAssembly {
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

  const root = new THREE.Group();

  // 1. Holographic Floor Grid + Contact Shadow (y >= 0.01 with polygonOffset to avoid z-fighting)
  const floorGridTexture = trackTex(createHoloFloorGridTexture(maxAnisotropy));
  const floorGridGeo = trackGeo(new THREE.PlaneGeometry(11.5, 11.5));
  const floorGridMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: floorGridTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const floorGridMesh = new THREE.Mesh(floorGridGeo, floorGridMat);
  floorGridMesh.rotation.x = -Math.PI / 2;
  floorGridMesh.position.y = 0.01;
  root.add(floorGridMesh);

  const contactShadowTexture = trackTex(createContactShadowTexture());
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactShadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(6.8, 6.8));
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  root.add(shadowPlane);

  // 2. Multi-tiered LatheGeometry architectural pedestal (grounded flush at y = 0)
  const lathePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(2.6, 0.0),
    new THREE.Vector2(2.6, 0.1),
    new THREE.Vector2(2.42, 0.2),
    new THREE.Vector2(1.96, 0.24),
    new THREE.Vector2(1.74, 0.42),
    new THREE.Vector2(1.12, 0.46),
    new THREE.Vector2(0.95, 0.6),
    new THREE.Vector2(0.76, 0.68),
    new THREE.Vector2(0.0, 0.68),
  ];
  const pedestalGeo = trackGeo(new THREE.LatheGeometry(lathePoints, 64));
  const pedestalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
    })
  );
  const pedestalMesh = new THREE.Mesh(pedestalGeo, pedestalMat);
  pedestalMesh.castShadow = true;
  pedestalMesh.receiveShadow = true;
  root.add(pedestalMesh);

  // 24 Instanced Machined Cooling Fins around the pedestal outer rim
  const finCount = 24;
  const finGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.22, 0.36));
  const finMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.85,
      roughness: 0.35,
    })
  );
  const finMesh = new THREE.InstancedMesh(finGeo, finMat, finCount);
  finMesh.castShadow = true;
  const finDummy = new THREE.Object3D();
  for (let i = 0; i < finCount; i++) {
    const a = (i / finCount) * Math.PI * 2;
    finDummy.position.set(Math.cos(a) * 2.18, 0.2, Math.sin(a) * 2.18);
    finDummy.rotation.set(0, -a + Math.PI / 2, 0);
    finDummy.scale.setScalar(1);
    finDummy.updateMatrix();
    finMesh.setMatrixAt(i, finDummy.matrix);
  }
  finMesh.instanceMatrix.needsUpdate = true;
  finMesh.computeBoundingSphere();
  root.add(finMesh);

  // Calibration dial disk offset above pedestal deck
  const baseDialTexture = trackTex(createCalibrationDialTexture(maxAnisotropy));
  const dialGeo = trackGeo(new THREE.CylinderGeometry(1.9, 1.9, 0.03, 64));
  const dialMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: baseDialTexture,
      roughness: 0.55,
      metalness: 0.2,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const dialMesh = new THREE.Mesh(dialGeo, dialMat);
  dialMesh.position.y = 0.27;
  dialMesh.receiveShadow = true;
  root.add(dialMesh);

  // Luminous cyan energy collar ring on pedestal column
  const collarGeo = trackGeo(new THREE.TorusGeometry(0.84, 0.055, 18, 64));
  const collarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.9,
      roughness: 0.18,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.5,
    })
  );
  const collarMesh = new THREE.Mesh(collarGeo, collarMat);
  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.position.y = 0.68;
  root.add(collarMesh);

  // Vertical energy column + fluted optical glass sleeve connecting pedestal to core
  const columnGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.15, 1.45, 24));
  const columnMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      roughness: 0.22,
      metalness: 0.55,
    })
  );
  const columnMesh = new THREE.Mesh(columnGeo, columnMat);
  columnMesh.position.y = 1.32;
  root.add(columnMesh);

  const glassColumnGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 1.25, 24, 1, true));
  const glassColumnMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      metalness: 0.05,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.28 : 1,
      ior: 1.52,
      thickness: 0.4,
      clearcoat: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const glassColumnMesh = new THREE.Mesh(glassColumnGeo, glassColumnMat);
  glassColumnMesh.position.y = 1.28;
  glassColumnMesh.renderOrder = 2;
  root.add(glassColumnMesh);

  // 3. Elevated Central Reasoning Core Assembly
  const coreCenterY = 2.55;
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, coreCenterY, 0);
  root.add(coreGroup);

  // Inner luminous nucleus with custom GLSL shimmer via onBeforeCompile
  const nucleusTimeUniform = { value: 0 };
  const nucleusGeo = trackGeo(new THREE.IcosahedronGeometry(0.58, 2));
  const nucleusMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.72,
      metalness: 0.25,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 0.65,
      iridescenceIOR: 1.35,
    })
  );
  nucleusMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = nucleusTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         varying float vPulse;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float wave = sin(position.y * 7.0 + uTime * 2.6) * cos(position.x * 7.0 - uTime * 2.0);
         transformed += normal * (wave * 0.025);
         vPulse = wave;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying float vPulse;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         totalEmissiveRadiance *= (1.0 + vPulse * 0.35);`
      );
  };
  const innerNucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
  innerNucleus.castShadow = true;
  coreGroup.add(innerNucleus);

  // Faceted outer containment wireframe cage + instanced vertex synapse nodes
  const shellGeo = trackGeo(new THREE.DodecahedronGeometry(0.9, 0));
  const shellMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.22,
      wireframe: true,
    })
  );
  const outerShell = new THREE.Mesh(shellGeo, shellMat);
  coreGroup.add(outerShell);

  // Deduplicate vertices from DodecahedronGeometry for 20 crisp vertex synapse beacons
  const posAttr = shellGeo.attributes.position;
  const uniqueVerts: THREE.Vector3[] = [];
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    if (
      !uniqueVerts.some(
        (v) => Math.abs(v.x - vx) < 0.01 && Math.abs(v.y - vy) < 0.01 && Math.abs(v.z - vz) < 0.01
      )
    ) {
      uniqueVerts.push(new THREE.Vector3(vx, vy, vz));
    }
  }
  const synGeo = trackGeo(new THREE.SphereGeometry(0.042, 12, 12));
  const synMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.0,
      roughness: 0.2,
      metalness: 0.3,
    })
  );
  const synapseMesh = new THREE.InstancedMesh(synGeo, synMat, uniqueVerts.length);
  synapseMesh.frustumCulled = false;
  const synDummy = new THREE.Object3D();
  uniqueVerts.forEach((v, idx) => {
    synDummy.position.copy(v);
    synDummy.scale.setScalar(1);
    synDummy.updateMatrix();
    synapseMesh.setMatrixAt(idx, synDummy.matrix);
  });
  synapseMesh.instanceMatrix.needsUpdate = true;
  outerShell.add(synapseMesh);

  // Three concentric anisotropic gimbal rings
  const ringConfigs = [
    {
      radius: 1.18,
      tube: 0.046,
      color: 0xe2e8f0,
      metalness: 0.95,
      roughness: 0.16,
      anisotropy: 0.85,
      rx: 0.55,
      rz: 0.2,
    },
    {
      radius: 1.42,
      tube: 0.04,
      color: 0x38bdf8,
      metalness: 0.9,
      roughness: 0.2,
      anisotropy: 0.7,
      rx: -0.7,
      rz: 0.6,
    },
    {
      radius: 1.66,
      tube: 0.034,
      color: 0x64748b,
      metalness: 0.82,
      roughness: 0.34,
      anisotropy: 0.4,
      rx: 1.1,
      rz: -0.45,
    },
  ];

  const gimbalRings = ringConfigs.map((cfg) => {
    const rGeo = trackGeo(new THREE.TorusGeometry(cfg.radius, cfg.tube, 20, 80));
    const rMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: cfg.color,
        metalness: cfg.metalness,
        roughness: cfg.roughness,
        anisotropy: cfg.anisotropy,
        clearcoat: 0.5,
      })
    );
    const ring = new THREE.Mesh(rGeo, rMat);
    ring.rotation.set(cfg.rx, 0, cfg.rz);
    ring.castShadow = true;

    // Pair of precision bearing collars on opposite sides of each gimbal
    const clampGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 12));
    const clampMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.9,
        roughness: 0.35,
      })
    );
    const clampA = new THREE.Mesh(clampGeo, clampMat);
    clampA.position.set(cfg.radius, 0, 0);
    const clampB = new THREE.Mesh(clampGeo, clampMat);
    clampB.position.set(-cfg.radius, 0, 0);
    ring.add(clampA, clampB);

    coreGroup.add(ring);
    return ring;
  });

  // 4. Five Composite Multi-Part Domain Stations + Dual-Layer Neural Conduits
  const orbitRadius = 2.55;
  const domainNodes = DOMAIN_SPECS.map((spec, idx) => {
    const angle = (idx / DOMAIN_SPECS.length) * Math.PI * 2 - Math.PI / 2;
    const yOffset = idx % 2 === 0 ? 0.38 : -0.26;
    const basePosition = new THREE.Vector3(
      Math.cos(angle) * orbitRadius,
      yOffset,
      Math.sin(angle) * orbitRadius
    );

    const nodeGroup = new THREE.Group();
    nodeGroup.position.copy(basePosition);

    // Part 1: Armored faceted housing
    const podGeo = trackGeo(new THREE.OctahedronGeometry(0.3, 0));
    const podMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x1e293b,
        metalness: 0.88,
        roughness: 0.25,
        clearcoat: 0.7,
      })
    );
    const podBody = new THREE.Mesh(podGeo, podMat);
    podBody.castShadow = true;
    nodeGroup.add(podBody);

    // Part 2: Glowing inner domain crystal
    const accentGeo = trackGeo(new THREE.SphereGeometry(0.17, 20, 20));
    const accentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.85,
        roughness: 0.18,
        metalness: 0.3,
      })
    );
    const podAccent = new THREE.Mesh(accentGeo, accentMat);
    nodeGroup.add(podAccent);

    // Part 3: Primary orbital scanner ring
    const podRingAGeo = trackGeo(new THREE.TorusGeometry(0.35, 0.024, 14, 42));
    const podRingAMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: spec.color,
        metalness: 0.88,
        roughness: 0.2,
      })
    );
    const podRingA = new THREE.Mesh(podRingAGeo, podRingAMat);
    podRingA.rotation.x = Math.PI / 2;
    nodeGroup.add(podRingA);

    // Part 4: Tilted secondary gimbal ring
    const podRingBGeo = trackGeo(new THREE.TorusGeometry(0.41, 0.016, 12, 42));
    const podRingBMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.9,
        roughness: 0.25,
      })
    );
    const podRingB = new THREE.Mesh(podRingBGeo, podRingBMat);
    podRingB.rotation.set(Math.PI / 3, 0.4, 0);
    nodeGroup.add(podRingB);

    // Part 5: Telemetry antenna spire & micro-beacon
    const spireGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.025, 0.36, 10));
    const spireMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.9,
        roughness: 0.25,
      })
    );
    const spire = new THREE.Mesh(spireGeo, spireMat);
    spire.position.y = 0.36;
    nodeGroup.add(spire);

    // Part 6: Orbiting micro-satellite
    const satGeo = trackGeo(new THREE.OctahedronGeometry(0.065, 0));
    const satMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.95,
        roughness: 0.2,
      })
    );
    const podSatellite = new THREE.Mesh(satGeo, satMat);
    podSatellite.position.set(0.48, 0.14, 0);
    nodeGroup.add(podSatellite);

    // Invisible simplified collision box on Layer 1 for fast raycasting
    const hitGeo = trackGeo(new THREE.BoxGeometry(0.95, 0.95, 0.95));
    const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.layers.set(1);
    hitMesh.userData = { nodeId: spec.id };
    nodeGroup.add(hitMesh);

    coreGroup.add(nodeGroup);

    // Curved TubeGeometry neural pathway + translucent outer sleeve
    const midPoint = basePosition.clone().multiplyScalar(0.5);
    midPoint.y += idx % 2 === 0 ? 0.48 : -0.38;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      midPoint,
      basePosition.clone(),
    ]);
    const conduitGeo = trackGeo(new THREE.TubeGeometry(curve, 32, 0.024, 8, false));
    const conduitMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.52,
        roughness: 0.3,
        metalness: 0.45,
        transparent: true,
        opacity: 0.92,
      })
    );
    const conduit = new THREE.Mesh(conduitGeo, conduitMat);
    coreGroup.add(conduit);

    const sleeveGeo = trackGeo(new THREE.TubeGeometry(curve, 32, 0.045, 8, false));
    const sleeveMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        roughness: 0.15,
        metalness: 0.1,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      })
    );
    const conduitSleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
    coreGroup.add(conduitSleeve);

    return {
      group: nodeGroup,
      hitMesh,
      podBody,
      podAccent,
      podRingA,
      podRingB,
      podSatellite,
      conduit,
      conduitSleeve,
      curve,
      meta: { ...spec, basePosition },
    };
  });

  // 5. InstancedMesh Signal Packets traveling along the 5 conduits (8 per conduit = 40 packets)
  const packetsPerConduit = 8;
  const packetCount = DOMAIN_SPECS.length * packetsPerConduit;
  const packetGeo = trackGeo(new THREE.SphereGeometry(0.055, 12, 12));
  const packetMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.25,
      roughness: 0.18,
      metalness: 0.1,
    })
  );
  const packetMesh = new THREE.InstancedMesh(packetGeo, packetMat, packetCount);
  packetMesh.frustumCulled = false;
  coreGroup.add(packetMesh);

  // 6. InstancedMesh Ambient Data Motes rising in a luminous blue orbital aura
  const moteCount = 96;
  const moteGeo = trackGeo(new THREE.OctahedronGeometry(0.032, 0));
  const moteMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.7,
    })
  );
  const motesMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  motesMesh.frustumCulled = false;
  root.add(motesMesh);

  const applyFinishTheme = (theme: CoreFinishTheme) => {
    if (theme === 'hologram') {
      nucleusMat.color.setHex(0x38bdf8);
      nucleusMat.emissive.setHex(0x0ea5e9);
      (gimbalRings[0].material as THREE.MeshPhysicalMaterial).color.setHex(0xe2e8f0);
      (gimbalRings[1].material as THREE.MeshPhysicalMaterial).color.setHex(0x38bdf8);
      pedestalMat.color.setHex(0x1e293b);
      collarMat.color.setHex(0x38bdf8);
      collarMat.emissive.setHex(0x0ea5e9);
    } else if (theme === 'titanium') {
      nucleusMat.color.setHex(0xfbbf24);
      nucleusMat.emissive.setHex(0xd97706);
      (gimbalRings[0].material as THREE.MeshPhysicalMaterial).color.setHex(0xfde68a);
      (gimbalRings[1].material as THREE.MeshPhysicalMaterial).color.setHex(0xf59e0b);
      pedestalMat.color.setHex(0x27272a);
      collarMat.color.setHex(0xfbbf24);
      collarMat.emissive.setHex(0xb45309);
    } else {
      nucleusMat.color.setHex(0x60a5fa);
      nucleusMat.emissive.setHex(0x2563eb);
      (gimbalRings[0].material as THREE.MeshPhysicalMaterial).color.setHex(0x334155);
      (gimbalRings[1].material as THREE.MeshPhysicalMaterial).color.setHex(0x60a5fa);
      pedestalMat.color.setHex(0x090d16);
      collarMat.color.setHex(0x60a5fa);
      collarMat.emissive.setHex(0x1d4ed8);
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    coreGroup,
    innerNucleus,
    outerShell,
    synapseMesh,
    synapsePositions: uniqueVerts,
    gimbalRings,
    motesMesh,
    moteCount,
    domainNodes,
    packetMesh,
    packetCount,
    nucleusTimeUniform,
    applyFinishTheme,
    dispose,
  };
}
