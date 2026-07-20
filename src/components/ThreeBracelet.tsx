import { useEffect, useRef, useState, MouseEvent } from "react";
import * as THREE from "three";
import { Gemstone } from "../types";

interface ThreeBraceletProps {
  selectedGemstone: Gemstone;
  beadGemstones: Gemstone[]; // List of gemstones for each bead in the ring
  braceletLength: number; // 14 to 22
  onBeadClick?: (index: number) => void;
  activeBeadIndex?: number | null;
}

export default function ThreeBracelet({
  selectedGemstone,
  beadGemstones,
  braceletLength,
  onBeadClick,
  activeBeadIndex,
}: ThreeBraceletProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const threadMeshRef = useRef<THREE.Line | null>(null);
  const isDragging = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  // 替换预览：把本地转换好的实心图作为球面贴图，让珠子显示真实素材外观
  const textureCache = useRef<Record<string, THREE.Texture>>({});
  const textureLoader = useRef(new THREE.TextureLoader());
  const getBeadTexture = (id: string): THREE.Texture => {
    const url = `/beads/${id}-solid.png`;
    if (!textureCache.current[url]) {
      const t = textureLoader.current.load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      textureCache.current[url] = t;
    }
    return textureCache.current[url];
  };

  // Re-create the beads when the gemstones list or length changes
  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // 1. Initialize Scene & Camera if not already done
    let scene = sceneRef.current;
    let camera = cameraRef.current;
    let renderer = rendererRef.current;

    if (!scene) {
      scene = new THREE.Scene();
      // Light pinkish/warm grey background matching the mockup style
      scene.background = new THREE.Color("#fff8f5");
      sceneRef.current = scene;

      camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0, 15);
      cameraRef.current = camera;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = true;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      containerRef.current.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      // 2. Add Lights
      const ambientLight = new THREE.AmbientLight("#ffffff", 0.6);
      scene.add(ambientLight);

      // Warm direction light (golden hour glow)
      const dirLight1 = new THREE.DirectionalLight("#fff4e0", 1.8);
      dirLight1.position.set(5, 8, 5);
      scene.add(dirLight1);

      // Cool point light for sparkle and highlights
      const pointLight = new THREE.PointLight("#e0f2fe", 1.5, 30);
      pointLight.position.set(-5, -3, 8);
      scene.add(pointLight);

      // Soft fill light from bottom
      const fillLight = new THREE.DirectionalLight("#ffffff", 0.4);
      fillLight.position.set(0, -10, 0);
      scene.add(fillLight);

      // 3. Create interactive group
      const group = new THREE.Group();
      scene.add(group);
      groupRef.current = group;
    }

    const group = groupRef.current!;

    // Clear previous group items
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
    }

    // 4. Create Bracelet Ring Configuration
    const beadCount = beadGemstones.length;
    // Calculate radius depending on the bracelet length
    const radius = 3.2 + (braceletLength - 14) * 0.15;

    // Create the inner cord/thread of the bracelet
    const threadPoints: THREE.Vector3[] = [];
    const threadSegments = 64;
    for (let i = 0; i <= threadSegments; i++) {
      const theta = (i / threadSegments) * Math.PI * 2;
      threadPoints.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
    }
    const threadGeometry = new THREE.BufferGeometry().setFromPoints(threadPoints);
    const threadMaterial = new THREE.LineBasicMaterial({
      color: "#d2c3c4",
      linewidth: 2,
    });
    const threadLine = new THREE.Line(threadGeometry, threadMaterial);
    group.add(threadLine);
    threadMeshRef.current = threadLine;

    // 5. Generate Gemstone Bead Spheres
    const beadGeometry = new THREE.SphereGeometry(0.52, 32, 32);

    for (let i = 0; i < beadCount; i++) {
      const theta = (i / beadCount) * Math.PI * 2;
      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;

      const gemstone = beadGemstones[i];

      const isGold = gemstone.id === "gold-spacer" || gemstone.id === "gold-charm";
      const isSilver = gemstone.id === "silver-spacer";

      // 替换预览：用本地实心图做球面贴图，让每颗珠子显示真实素材外观
      const beadTexture = getBeadTexture(gemstone.id);
      const beadMaterial = new THREE.MeshPhysicalMaterial({
        map: beadTexture,
        color: new THREE.Color("#ffffff"),
        roughness: gemstone.roughness,
        // 金属隔珠/吊坠保留少量金属感，但低 metalness 以让贴图本色可见
        metalness: isGold || isSilver ? 0.3 : gemstone.metalness,
        transmission: 0,
        opacity: 1,
        transparent: false,
        thickness: 0.8,
        ior: 1.55,
        clearcoat: gemstone.clearcoat || 0.5,
        clearcoatRoughness: 0.15,
        sheen: 0.1,
        sheenColor: new THREE.Color("#ffffff"),
      });

      // Special visual touches (e.g. inner core or flecks for Lapis)
      const beadMesh = new THREE.Mesh(beadGeometry, beadMaterial);
      beadMesh.position.set(x, 0, z);
      beadMesh.userData = { beadIndex: i };

      // Highlight active customizing bead
      if (activeBeadIndex === i) {
        const ringGeo = new THREE.RingGeometry(0.65, 0.72, 32);
        const ringMat = new THREE.MeshBasicMaterial({
          color: "#71585b",
          side: THREE.DoubleSide,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.set(x, 0, z);
        // orient ring to face center
        ring.lookAt(new THREE.Vector3(0, radius, 0));
        group.add(ring);
      }

      group.add(beadMesh);
    }

    // Angle it slightly for a beautiful isometric view (matching the prompt's mockup)
    group.rotation.x = Math.PI * 0.28;
    group.rotation.y = Math.PI * 0.15;

    // Resize handler
    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // 6. Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Slower, smooth self-rotation unless dragging
      if (!isDragging.current && groupRef.current) {
        groupRef.current.rotation.y += 0.003;
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [beadGemstones, braceletLength, activeBeadIndex]);

  // Adjust zoom/camera distance
  useEffect(() => {
    if (cameraRef.current) {
      cameraRef.current.position.z = 15 / zoom;
    }
  }, [zoom]);

  // Mouse/Touch Drag controls to rotate
  const handleMouseDown = (e: MouseEvent) => {
    isDragging.current = true;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging.current || !groupRef.current) return;

    const deltaX = e.clientX - previousMousePosition.current.x;
    const deltaY = e.clientY - previousMousePosition.current.y;

    groupRef.current.rotation.y += deltaX * 0.007;
    groupRef.current.rotation.x += deltaY * 0.007;

    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const handleZoomIn = () => {
    setZoom((z) => Math.min(z + 0.25, 2));
  };

  const handleZoomOut = () => {
    setZoom((z) => Math.max(z - 0.25, 0.75));
  };

  const handleReset = () => {
    setZoom(1);
    if (groupRef.current) {
      groupRef.current.rotation.x = Math.PI * 0.28;
      groupRef.current.rotation.y = Math.PI * 0.15;
      groupRef.current.rotation.z = 0;
    }
  };

  return (
    <div className="relative w-full h-full select-none overflow-hidden">
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />

      {/* Control overlay on the side */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-10">
        <button
          onClick={handleZoomIn}
          className="bg-white/90 active:bg-white p-3 rounded-full shadow-md text-primary transition-all hover:scale-105"
          title="Zoom In"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
          </svg>
        </button>
        <button
          onClick={handleZoomOut}
          className="bg-white/90 active:bg-white p-3 rounded-full shadow-md text-primary transition-all hover:scale-105"
          title="Zoom Out"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
          </svg>
        </button>
        <button
          onClick={handleReset}
          className="bg-white/90 active:bg-white p-3 rounded-full shadow-md text-primary transition-all hover:scale-105"
          title="Reset View"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H17" />
          </svg>
        </button>
      </div>

      {/* Tip for users */}
      <div className="absolute bottom-4 left-4 bg-primary/10 backdrop-blur-sm px-3 py-1.5 rounded-full pointer-events-none">
        <span className="text-xs text-primary font-medium tracking-wide">
          ↔ Drag to rotate
        </span>
      </div>
    </div>
  );
}
