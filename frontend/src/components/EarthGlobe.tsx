import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { geoEquirectangular, geoGraticule10, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-50m.json';
import { Compass, Globe2, Pause, Play, ZoomIn, ZoomOut } from 'lucide-react';
import type { GraphEdge, GraphNode } from '../api/atlas';
import { formatCoord } from '../utils/geo';

const GLOBE_RADIUS = 100;
const DEG2RAD = Math.PI / 180;

const TYPE_ACCENTS: Record<string, { hex: string; ring: string; label: string }> = {
  Country: { hex: '#94a3b8', ring: 'border-slate-400/60', label: 'Country' },
  Semiconductor: { hex: '#f59e0b', ring: 'border-amber-400/80', label: 'Semiconductor' },
  TechCompany: { hex: '#22d3ee', ring: 'border-cyan-400/80', label: 'Tech Giant' },
  CloudProvider: { hex: '#10b981', ring: 'border-emerald-400/80', label: 'Cloud' },
  AICompany: { hex: '#c084fc', ring: 'border-purple-400/80', label: 'AI Lab' },
};

const DEFAULT_ACCENT = { hex: '#818cf8', ring: 'border-indigo-400/80', label: 'Entity' };

/**
 * Convert geographic (lat, lng) into Three.js SphereGeometry Cartesian coordinates.
 * Matches SphereGeometry's equirectangular UV mapping exactly.
 */
function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const latRad = lat * DEG2RAD;
  const lngRad = lng * DEG2RAD;
  const x = radius * Math.cos(latRad) * Math.cos(lngRad);
  const y = radius * Math.sin(latRad);
  const z = -radius * Math.cos(latRad) * Math.sin(lngRad);
  return new THREE.Vector3(x, y, z);
}

let cachedCanvases: {
  colorCanvas: HTMLCanvasElement;
  roughCanvas: HTMLCanvasElement;
} | null = null;

/**
 * Render a 2048x1024 equirectangular Earth texture + roughness mask directly from
 * Natural Earth 50m TopoJSON (cached at module scope) so geography works 100% locally
 * with exact coastline alignment and instant route transitions.
 */
function buildEarthTextures(): {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  if (!cachedCanvases) {
    const width = 2048;
    const height = 1024;

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = width;
    colorCanvas.height = height;
    const ctx = colorCanvas.getContext('2d')!;

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = width;
    roughCanvas.height = height;
    const rCtx = roughCanvas.getContext('2d')!;

    const projection = geoEquirectangular()
      .scale(width / (2 * Math.PI))
      .translate([width / 2, height / 2]);

    const path = geoPath(projection, ctx);
    const rPath = geoPath(projection, rCtx);

    const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
    oceanGrad.addColorStop(0, '#071426');
    oceanGrad.addColorStop(0.18, '#081b33');
    oceanGrad.addColorStop(0.5, '#0b2545');
    oceanGrad.addColorStop(0.82, '#081b33');
    oceanGrad.addColorStop(1, '#071426');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, width, height);

    rCtx.fillStyle = '#585858';
    rCtx.fillRect(0, 0, width, height);

    ctx.beginPath();
    path(geoGraticule10());
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    const topo = countriesAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const countriesGeo = feature(topo, topo.objects.countries);

    ctx.beginPath();
    path(countriesGeo);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    const landGrad = ctx.createLinearGradient(0, 0, 0, height);
    landGrad.addColorStop(0, '#2a3e59');
    landGrad.addColorStop(0.16, '#1f384e');
    landGrad.addColorStop(0.5, '#1b3a44');
    landGrad.addColorStop(0.84, '#1f384e');
    landGrad.addColorStop(1, '#2d415c');

    ctx.beginPath();
    path(countriesGeo);
    ctx.fillStyle = landGrad;
    ctx.fill();

    ctx.beginPath();
    path(countriesGeo);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    rCtx.beginPath();
    rPath(countriesGeo);
    rCtx.fillStyle = '#dcdcdc';
    rCtx.fill();

    cachedCanvases = { colorCanvas, roughCanvas };
  }

  const colorMap = new THREE.CanvasTexture(cachedCanvases.colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(cachedCanvases.roughCanvas);
  roughnessMap.anisotropy = 4;

  return { colorMap, roughnessMap };
}

interface ProjectedPin {
  node: GraphNode;
  x: number;
  y: number;
  visible: boolean;
}

export interface EarthGlobeProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  selectedNode?: string | null;
  highlightedNodes?: Set<string>;
  impactNodes?: Set<string>;
  activeEdges?: Set<string>;
  isolateActiveEdges?: boolean;
  onSelectNode?: (name: string) => void;
  heightClassName?: string;
  showControls?: boolean;
}

export function EarthGlobe({
  nodes,
  edges,
  selectedNode = null,
  highlightedNodes,
  impactNodes,
  activeEdges,
  isolateActiveEdges = false,
  onSelectNode,
  heightClassName = 'h-[540px]',
  showControls = true,
}: EarthGlobeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const flyTargetRef = useRef<THREE.Vector3 | null>(null);
  const nodesRef = useRef<GraphNode[]>(nodes);
  const onSelectRef = useRef(onSelectNode);

  const [manualSpin, setManualSpin] = useState<boolean | null>(null);
  const effectiveAutoRotate = manualSpin ?? !selectedNode;
  const autoRotateRef = useRef(effectiveAutoRotate);
  const [relFilter, setRelFilter] = useState<string>('ALL');
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [pins, setPins] = useState<ProjectedPin[]>([]);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  useEffect(() => {
    onSelectRef.current = onSelectNode;
  }, [onSelectNode]);

  useEffect(() => {
    autoRotateRef.current = effectiveAutoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = effectiveAutoRotate;
    }
  }, [effectiveAutoRotate]);

  const geolocatedNodes = useMemo(
    () => nodes.filter((n) => typeof n.lat === 'number' && typeof n.lng === 'number'),
    [nodes],
  );

  const nodeByName = useMemo(() => {
    const map = new Map<string, GraphNode>();
    for (const n of geolocatedNodes) {
      map.set(n.name, n);
    }
    return map;
  }, [geolocatedNodes]);

  const relationships = useMemo(
    () => Array.from(new Set(edges.map((e) => e.relationship))).sort(),
    [edges],
  );

  const filteredEdges = useMemo(
    () => (relFilter === 'ALL' ? edges : edges.filter((e) => e.relationship === relFilter)),
    [edges, relFilter],
  );

  // Build Three.js scene once
  const arcGroupRef = useRef<THREE.Group | null>(null);
  const beaconGroupRef = useRef<THREE.Group | null>(null);
  const animatedPulsesRef = useRef<
    { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; speed: number; offset: number }[]
  >([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    const camera = new THREE.PerspectiveCamera(40, width / height, 1, 2000);
    // Initial view centered near Europe / Asia / Atlantic corridor with room for arcs
    camera.position.copy(latLngToVector3(24, 24, 345));
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 145;
    controls.maxDistance = 460;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.8;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.38;
    controlsRef.current = controls;

    // Cancel camera fly-to when user grabs the globe
    const handleStartInteract = () => {
      flyTargetRef.current = null;
    };
    controls.addEventListener('start', handleStartInteract);

    // Lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, 1.35);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xffffff, 1.8);
    sunLight.position.set(240, 140, 220);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
    rimLight.position.set(-220, -100, -180);
    scene.add(rimLight);

    // Starfield
    const starCount = 1400;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 600 + Math.random() * 600;
      const theta = Math.acos(2 * Math.random() - 1);
      const phi = Math.random() * Math.PI * 2;
      starPositions[i * 3] = r * Math.sin(theta) * Math.cos(phi);
      starPositions[i * 3 + 1] = r * Math.cos(theta);
      starPositions[i * 3 + 2] = r * Math.sin(theta) * Math.sin(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 1.5,
      transparent: true,
      opacity: 0.65,
      sizeAttenuation: true,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // Earth Globe Sphere with Natural Earth Geography
    const { colorMap, roughnessMap } = buildEarthTextures();
    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 96, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: colorMap,
      roughnessMap,
      roughness: 0.82,
      metalness: 0.14,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earthMesh);

    // Atmospheric Fresnel Glow Shell
    const atmosGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.075, 64, 48);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(0.22, 0.68, 0.98, 1.0) * intensity * 0.85;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(atmosGeo, atmosMat));

    const arcGroup = new THREE.Group();
    scene.add(arcGroup);
    arcGroupRef.current = arcGroup;

    const beaconGroup = new THREE.Group();
    scene.add(beaconGroup);
    beaconGroupRef.current = beaconGroup;

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Animation loop
    let animId = 0;
    const clock = new THREE.Clock();
    const camDir = new THREE.Vector3();
    const projVec = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth fly-to interpolation if active
      if (flyTargetRef.current) {
        camera.position.lerp(flyTargetRef.current, 0.08);
        if (camera.position.distanceTo(flyTargetRef.current) < 1.5) {
          flyTargetRef.current = null;
        }
      }

      controls.update();

      // Animate traveling pulses along active great-circle arcs
      for (const pulse of animatedPulsesRef.current) {
        const t = (elapsed * pulse.speed + pulse.offset) % 1;
        pulse.curve.getPointAt(t, pulse.mesh.position);
      }

      renderer.render(scene, camera);

      // Project visible nodes to screen space for crisp interactive markers
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camDir.copy(camera.position).normalize();
        const nextPins: ProjectedPin[] = [];
        for (const node of nodesRef.current) {
          if (typeof node.lat !== 'number' || typeof node.lng !== 'number') continue;
          const surfacePos = latLngToVector3(node.lat, node.lng, GLOBE_RADIUS + 1.2);
          const normal = surfacePos.clone().normalize();
          const dot = normal.dot(camDir);
          const visible = dot > 0.12;
          projVec.copy(surfacePos).project(camera);
          nextPins.push({
            node,
            x: ((projVec.x + 1) / 2) * w,
            y: ((-projVec.y + 1) / 2) * h,
            visible,
          });
        }
        setPins(nextPins);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleStartInteract);
      controls.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      colorMap.dispose();
      roughnessMap.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild 3D beacons and great-circle arcs when nodes/edges/selection change
  useEffect(() => {
    const arcGroup = arcGroupRef.current;
    const beaconGroup = beaconGroupRef.current;
    if (!arcGroup || !beaconGroup) return;

    // Dispose old children
    const clearGroup = (group: THREE.Group) => {
      while (group.children.length > 0) {
        const child = group.children[0];
        group.remove(child);
        if (child instanceof THREE.Mesh || child instanceof THREE.Line) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      }
    };

    clearGroup(arcGroup);
    clearGroup(beaconGroup);
    animatedPulsesRef.current = [];

    // Surface pins/beacons on the 3D sphere
    const dotGeo = new THREE.SphereGeometry(1.15, 16, 16);
    for (const node of geolocatedNodes) {
      if (node.lat === null || node.lng === null) continue;
      const isSelected = node.name === selectedNode;
      const isImpact = impactNodes?.has(node.name);
      const accent = TYPE_ACCENTS[node.type ?? ''] ?? DEFAULT_ACCENT;
      const color = isSelected ? '#ffffff' : isImpact ? '#f43f5e' : accent.hex;

      const pos = latLngToVector3(node.lat, node.lng, GLOBE_RADIUS + 0.8);
      const mat = new THREE.MeshBasicMaterial({ color });
      const mesh = new THREE.Mesh(dotGeo, mat);
      mesh.position.copy(pos);
      if (isSelected) mesh.scale.setScalar(1.6);
      beaconGroup.add(mesh);

      if (isSelected || isImpact) {
        const normal = pos.clone().normalize();
        const pillarHeight = isSelected ? 9 : 5.5;
        const pillarGeo = new THREE.CylinderGeometry(0.28, 0.28, pillarHeight, 8);
        const pillarMat = new THREE.MeshBasicMaterial({
          color: isSelected ? '#38bdf8' : '#f43f5e',
          transparent: true,
          opacity: 0.85,
        });
        const pillar = new THREE.Mesh(pillarGeo, pillarMat);
        pillar.position.copy(normal.clone().multiplyScalar(GLOBE_RADIUS + pillarHeight / 2));
        pillar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
        beaconGroup.add(pillar);
      }
    }

    // Great-circle geodesic arcs
    const pulseGeo = new THREE.SphereGeometry(0.85, 12, 12);
    filteredEdges.forEach((edge, idx) => {
      const fromNode = nodeByName.get(edge.source);
      const toNode = nodeByName.get(edge.target);
      if (
        !fromNode ||
        !toNode ||
        fromNode.lat === null ||
        fromNode.lng === null ||
        toNode.lat === null ||
        toNode.lng === null
      ) {
        return;
      }

      const start = latLngToVector3(fromNode.lat, fromNode.lng, GLOBE_RADIUS + 0.9);
      const end = latLngToVector3(toNode.lat, toNode.lng, GLOBE_RADIUS + 0.9);
      const distance = start.distanceTo(end);
      if (distance < 0.5) return;

      const edgeKey = `${edge.source}->${edge.target}`;
      const reverseKey = `${edge.target}->${edge.source}`;
      const isQueryEdge = Boolean(
        activeEdges && (activeEdges.has(edgeKey) || activeEdges.has(reverseKey)),
      );
      const isImpactEdge = isolateActiveEdges
        ? isQueryEdge && Boolean(impactNodes && (impactNodes.has(edge.source) || impactNodes.has(edge.target)))
        : Boolean(
            isQueryEdge && impactNodes && impactNodes.has(edge.source) && impactNodes.has(edge.target),
          ) ||
          (!isolateActiveEdges &&
            selectedNode !== null &&
            (edge.source === selectedNode || edge.target === selectedNode) &&
            Boolean(impactNodes && (impactNodes.has(edge.source) || impactNodes.has(edge.target))));

      const isSelectedEdge =
        !isolateActiveEdges &&
        selectedNode !== null &&
        (edge.source === selectedNode || edge.target === selectedNode);
      const isHighlightedEdge = isQueryEdge || isSelectedEdge;

      const maxAltitude = Math.min(36, 4 + distance * 0.22);
      const curvePoints: THREE.Vector3[] = [];
      const segments = 28;
      const startUnit = start.clone().normalize();
      const endUnit = end.clone().normalize();

      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const interp = new THREE.Vector3().copy(startUnit).lerp(endUnit, t).normalize();
        const arcLift = Math.sin(t * Math.PI) * maxAltitude;
        curvePoints.push(interp.multiplyScalar(GLOBE_RADIUS + 0.9 + arcLift));
      }

      const curve = new THREE.CatmullRomCurve3(curvePoints);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));

      let arcColor = '#4f46e5';
      let arcOpacity = isolateActiveEdges ? 0.08 : selectedNode ? 0.14 : 0.34;
      if (isImpactEdge) {
        arcColor = '#fb7185';
        arcOpacity = 0.94;
      } else if (isQueryEdge || isSelectedEdge) {
        arcColor = '#22d3ee';
        arcOpacity = 0.92;
      } else if (isHighlightedEdge) {
        arcColor = '#38bdf8';
        arcOpacity = 0.78;
      }

      const lineMat = new THREE.LineBasicMaterial({
        color: arcColor,
        transparent: true,
        opacity: arcOpacity,
      });
      arcGroup.add(new THREE.Line(lineGeo, lineMat));

      if (isQueryEdge || isSelectedEdge || isImpactEdge) {
        const pulseMat = new THREE.MeshBasicMaterial({
          color: isImpactEdge ? '#fda4af' : '#67e8f9',
        });
        const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
        arcGroup.add(pulseMesh);
        animatedPulsesRef.current.push({
          mesh: pulseMesh,
          curve,
          speed: 0.35 + (idx % 3) * 0.08,
          offset: (idx * 0.23) % 1,
        });
      }
    });
  }, [
    activeEdges,
    filteredEdges,
    geolocatedNodes,
    highlightedNodes,
    impactNodes,
    isolateActiveEdges,
    nodeByName,
    selectedNode,
  ]);

  // Smooth camera fly-to when selectedNode changes
  useEffect(() => {
    if (!selectedNode || !cameraRef.current) return;
    const target = nodeByName.get(selectedNode);
    if (!target || target.lat === null || target.lng === null) return;

    const currentDist = cameraRef.current.position.length();
    const targetDist = Math.min(Math.max(currentDist, 245), 295);
    flyTargetRef.current = latLngToVector3(target.lat, target.lng, targetDist);
  }, [selectedNode, nodeByName]);

  function handleResetView() {
    flyTargetRef.current = latLngToVector3(24, 20, 345);
    setManualSpin(true);
  }

  function handleZoom(factor: number) {
    if (!cameraRef.current) return;
    const len = cameraRef.current.position.length();
    const nextLen = Math.min(440, Math.max(150, len * factor));
    cameraRef.current.position.setLength(nextLen);
  }

  const activeDetails = hoveredNode ?? (selectedNode ? nodeByName.get(selectedNode) ?? null : null);

  // Deduplicate overlapping floating labels on zoomed-out clusters while keeping every pin interactive
  const visibleLabelNames = useMemo(() => {
    const score = (node: GraphNode) => {
      if (node.name === selectedNode) return 100;
      if (node.name === hoveredNode?.name) return 90;
      if (impactNodes?.has(node.name)) return 80;
      if (node.type === 'Semiconductor') return 60;
      if (node.type === 'CloudProvider') return 50;
      if (node.type === 'AICompany') return 40;
      return 10;
    };

    const sorted = pins
      .filter((p) => p.visible && p.y > 46 && p.y < 510)
      .slice()
      .sort((a, b) => score(b.node) - score(a.node));

    const placed: { x: number; y: number }[] = [];
    const allowed = new Set<string>();
    for (const pin of sorted) {
      const priority = score(pin.node);
      if (priority < 40 && pin.node.name !== hoveredNode?.name) continue;
      const collides = placed.some(
        (pos) => Math.abs(pos.x - pin.x) < 72 && Math.abs(pos.y - pin.y) < 22,
      );
      if (!collides || priority >= 90) {
        placed.push({ x: pin.x, y: pin.y });
        allowed.add(pin.node.name);
      }
    }
    return allowed;
  }, [pins, selectedNode, hoveredNode, impactNodes]);

  return (
    <div
      className={`relative w-full ${heightClassName} rounded-2xl border border-white/10 bg-[#040712] overflow-hidden shadow-2xl`}
    >
      {/* WebGL Canvas Container */}
      <div ref={containerRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Projected Surface Pins */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {pins.map(({ node, x, y, visible }) => {
          if (!visible) return null;
          const isSelected = node.name === selectedNode;
          const isImpact = impactNodes?.has(node.name);
          const isHighlighted = isSelected || isImpact || highlightedNodes?.has(node.name);
          const accent = TYPE_ACCENTS[node.type ?? ''] ?? DEFAULT_ACCENT;
          const dimmed = Boolean(selectedNode && !isHighlighted);

          const showLabel = visibleLabelNames.has(node.name);

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelectNode?.(node.name)}
              onMouseEnter={() => setHoveredNode(node)}
              onMouseLeave={() => setHoveredNode((prev) => (prev?.name === node.name ? null : prev))}
              style={{
                transform: `translate(${x}px, ${y}px) translate(-50%, -50%)`,
                opacity: dimmed ? 0.35 : 1,
              }}
              className="pointer-events-auto absolute top-0 left-0 group focus:outline-none"
              aria-label={`Inspect ${node.name}`}
            >
              <span
                className={`block rounded-full border-2 transition-transform ${
                  isSelected
                    ? 'h-4 w-4 bg-white border-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.95)] scale-110'
                    : isImpact
                      ? 'h-3 w-3 bg-rose-400 border-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.85)]'
                      : `h-2.5 w-2.5 bg-slate-950/90 ${accent.ring} group-hover:scale-125`
                }`}
              />
              {showLabel && (
                <span
                  className={`mt-1 block px-1.5 py-0.5 rounded text-[10px] leading-none font-medium whitespace-nowrap backdrop-blur-sm border transition-colors ${
                    isSelected
                      ? 'bg-cyan-500/25 border-cyan-300/60 text-white'
                      : isImpact
                        ? 'bg-rose-500/25 border-rose-400/50 text-rose-100'
                        : 'bg-slate-950/75 border-white/10 text-slate-200 group-hover:border-cyan-400/50'
                  }`}
                >
                  {node.name}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Top-Left Legend & Filter HUD */}
      {showControls && (
        <div className="pointer-events-auto absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-slate-950/75 backdrop-blur-md px-3 py-1.5 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-300 pr-1 border-r border-white/10">
              <Globe2 className="h-3.5 w-3.5" />
              <span>EARTH GEO-TOPOLOGY</span>
            </span>
            {Object.entries(TYPE_ACCENTS).map(([type, meta]) => (
              <span key={type} className="inline-flex items-center gap-1">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: meta.hex }}
                />
                <span>{meta.label}</span>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/75 backdrop-blur-md px-2.5 py-1 text-xs">
            <select
              aria-label="Filter globe relationship edges"
              value={relFilter}
              onChange={(e) => setRelFilter(e.target.value)}
              className="bg-transparent text-slate-200 text-xs focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-slate-950">
                All Links ({edges.length})
              </option>
              {relationships.map((rel) => (
                <option key={rel} value={rel} className="bg-slate-950">
                  {rel}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Bottom-Left Live Coordinate Telemetry Pill */}
      <div className="pointer-events-none absolute bottom-3 left-3 max-w-sm rounded-xl border border-white/10 bg-slate-950/80 backdrop-blur-md px-3.5 py-2 text-xs">
        {activeDetails ? (
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white">{activeDetails.name}</span>
              {activeDetails.type && (
                <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-cyan-200">
                  {activeDetails.type}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-300">{activeDetails.location ?? 'Global'}</p>
            <p className="font-mono text-[11px] text-cyan-300 tabular-nums">
              {formatCoord(activeDetails.lat, activeDetails.lng)}
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-300">
            <Compass className="h-3.5 w-3.5 text-cyan-300" />
            <span>Drag to rotate Earth · Scroll to zoom · Click any pin to inspect</span>
          </div>
        )}
      </div>

      {/* Bottom-Right Orbit Controls */}
      {showControls && (
        <div className="pointer-events-auto absolute bottom-3 right-3 flex items-center gap-1 rounded-xl border border-white/10 bg-slate-950/80 backdrop-blur-md p-1">
          <button
            type="button"
            onClick={() => setManualSpin(!effectiveAutoRotate)}
            title={effectiveAutoRotate ? 'Pause rotation' : 'Auto-rotate Earth'}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            {effectiveAutoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.84)}
            title="Zoom in"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(1.18)}
            title="Zoom out"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            title="Reset Earth view"
            className="px-2 py-1 rounded-lg text-[11px] font-medium text-cyan-200 hover:bg-white/10 transition-colors"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  );
}
