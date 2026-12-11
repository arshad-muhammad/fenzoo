"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type HeroModelMode = "vinyl" | "lamp";

export interface NfcDiscPreset {
  id: string;
  label: string;
  track: string;
  color: string;
  glow: string;
}

export const NFC_DISCS: NfcDiscPreset[] = [
  { id: "butter", label: "Gold", track: "Butter · Vinyl Mix", color: "#F2BD2E", glow: "#F9D66B" },
  { id: "crimson", label: "Crimson", track: "Crimson Noel · Lo-Fi", color: "#9A1628", glow: "#E05A6D" },
  { id: "violet", label: "Violet", track: "Midnight Wings · Acoustic", color: "#7D3FD6", glow: "#A87DF0" },
  { id: "emerald", label: "Emerald", track: "Pine & Snow · Jazz", color: "#2E9D5B", glow: "#63CF8F" },
  { id: "cobalt", label: "Cobalt", track: "Winter Drive · Synth", color: "#2664D8", glow: "#6898F2" },
  { id: "rose", label: "Rose", track: "Skool Luv · Chill", color: "#E94793", glow: "#F586BC" },
  { id: "cyan", label: "Cyan", track: "Frost Glass · Ambient", color: "#18A3DC", glow: "#66CBFA" },
  { id: "orange", label: "Amber", track: "Fireside Vinyl · Soul", color: "#F27229", glow: "#FA9F64" },
  { id: "ivory", label: "Ivory", track: "Silent Night · Piano", color: "#F4EFEF", glow: "#FFFFFF" },
];

export const PROJECTION_PRESETS = [
  { id: "snow", label: "Starlight Snow", color: "#FFE89E" },
  { id: "aurora", label: "Golden Sleigh", color: "#FFCF70" },
  { id: "ember", label: "Crimson Glow", color: "#FF8A7A" },
  { id: "frost", label: "Winter Frost", color: "#D6F2FF" },
] as const;

interface Hero3DStageProps {
  mode: HeroModelMode;
  onModeChange: (mode: HeroModelMode) => void;
}

function createFaceplateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Porcelain background
    ctx.fillStyle = "#FAF8F7";
    ctx.fillRect(0, 0, 512, 512);

    // Top caption
    ctx.fillStyle = "#5A474A";
    ctx.font = "600 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("RECORD MUSIC MAGNETIC PLAYER", 256, 44);

    // 4-tile album collage
    const tiles = [
      { x: 56, y: 68, w: 196, h: 164, bg: "#F4D142", accent: "#19090C", text: "BUTTER" },
      { x: 260, y: 68, w: 196, h: 164, bg: "#9FD4EE", accent: "#184664", text: "WINTER" },
      { x: 56, y: 240, w: 196, h: 164, bg: "#F4EAEC", accent: "#6D0D1D", text: "NOEL" },
      { x: 260, y: 240, w: 196, h: 164, bg: "#232125", accent: "#F5F2F2", text: "MIDNIGHT" },
    ];

    for (const t of tiles) {
      ctx.fillStyle = t.bg;
      ctx.fillRect(t.x, t.y, t.w, t.h);
      ctx.fillStyle = t.accent;
      ctx.font = "bold 20px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(t.text, t.x + t.w / 2, t.y + t.h / 2 + 8);
    }

    // Center white ring cutout
    ctx.beginPath();
    ctx.arc(256, 236, 114, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();

    // Progress line & transport icons at bottom
    ctx.fillStyle = "#D8C9CB";
    ctx.fillRect(76, 424, 360, 3);
    ctx.fillStyle = "#6D0D1D";
    ctx.fillRect(76, 424, 150, 3);

    ctx.fillStyle = "#3A272B";
    ctx.font = "600 13px monospace";
    ctx.textAlign = "left";
    ctx.fillText("00:42", 76, 446);
    ctx.textAlign = "right";
    ctx.fillText("-02:18", 436, 446);

    ctx.textAlign = "center";
    ctx.font = "600 18px sans-serif";
    ctx.fillText("⏮   ▶   ⏭", 256, 466);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createDiscLabelTexture(colorHex: string, title: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = colorHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.stroke();

    const isLight = colorHex.toLowerCase() === "#f4efef" || colorHex.toLowerCase() === "#f2bd2e";
    ctx.fillStyle = isLight ? "#19090C" : "#FFFFFF";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("NFC DISC", 128, 72);
    ctx.font = "600 15px sans-serif";
    ctx.fillText(title.toUpperCase(), 128, 198);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function playDiscChime(index: number) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33];
    const freq = notes[index % notes.length];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.14);

    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
    window.setTimeout(() => void ctx.close(), 420);
  } catch {
    // Ignore audio context restrictions
  }
}

export function Hero3DStage({ mode, onModeChange }: Hero3DStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeDiscIdx, setActiveDiscIdx] = useState(1);
  const [activeProjIdx, setActiveProjIdx] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const stateRef = useRef({
    mode,
    isPlaying,
    activeDiscIdx,
    activeProjIdx,
    discDropAnim: 0,
    targetRotX: 0.12,
    targetRotY: -0.26,
  });

  useEffect(() => {
    stateRef.current.mode = mode;
  }, [mode]);

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    stateRef.current.activeDiscIdx = activeDiscIdx;
    stateRef.current.discDropAnim = 1;
  }, [activeDiscIdx]);

  useEffect(() => {
    stateRef.current.activeProjIdx = activeProjIdx;
  }, [activeProjIdx]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      container.innerHTML =
        '<div style="width:100%;height:100%;display:grid;place-items:center;"><div style="width:210px;height:210px;border-radius:9999px;background:#151417;display:grid;place-items:center;box-shadow:0 24px 50px rgba(109,13,29,0.2);"><div style="width:86px;height:86px;border-radius:9999px;background:#9A1628;display:grid;place-items:center;color:#fff;font-weight:700;font-size:12px;">NFC DISC</div></div></div>';
      return;
    }

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 6.2);

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff5ec, 2.1);
    keyLight.position.set(3.5, 4.5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9a1628, 1.4);
    rimLight.position.set(-4, -2, 3);
    scene.add(rimLight);

    const warmGlowLight = new THREE.PointLight(0xffd78c, 2.2, 8);
    warmGlowLight.position.set(0, 0.8, 2.2);
    scene.add(warmGlowLight);

    // =========================================================================
    // MODEL 1: FRIDGE MAGNET VINYL NFC SPEAKER
    // =========================================================================
    const vinylGroup = new THREE.Group();
    scene.add(vinylGroup);

    // Clear outer acrylic shell
    const acrylicGeo = new THREE.BoxGeometry(2.75, 2.95, 0.44);
    const acrylicMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.12,
      metalness: 0.05,
      transmission: 0.65,
      transparent: true,
      opacity: 0.88,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const acrylicBox = new THREE.Mesh(acrylicGeo, acrylicMat);
    vinylGroup.add(acrylicBox);

    // Inner porcelain backing & album collage faceplate
    const innerGeo = new THREE.BoxGeometry(2.5, 2.7, 0.34);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xfbf9f8,
      roughness: 0.4,
      metalness: 0.05,
    });
    const innerBody = new THREE.Mesh(innerGeo, innerMat);
    vinylGroup.add(innerBody);

    const faceplateTex = createFaceplateTexture();
    const faceplateGeo = new THREE.PlaneGeometry(2.44, 2.62);
    const faceplateMat = new THREE.MeshStandardMaterial({
      map: faceplateTex,
      roughness: 0.35,
    });
    const faceplate = new THREE.Mesh(faceplateGeo, faceplateMat);
    faceplate.position.z = 0.175;
    vinylGroup.add(faceplate);

    // 4 Corner Metallic Pins
    const pinGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.48, 20);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xd0c7c9,
      metalness: 0.85,
      roughness: 0.2,
    });
    const pinCoords = [
      [-1.18, 1.28],
      [1.18, 1.28],
      [-1.18, -1.28],
      [1.18, -1.28],
    ];
    for (const [px, py] of pinCoords) {
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(px, py, 0);
      vinylGroup.add(pin);
    }

    // 3 Tactile Bottom Buttons
    const btnGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.14, 24);
    const btnMat = new THREE.MeshStandardMaterial({
      color: 0x1d1618,
      roughness: 0.3,
      metalness: 0.2,
    });
    [-0.45, 0, 0.45].forEach((bx) => {
      const btn = new THREE.Mesh(btnGeo, btnMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(bx, -1.52, 0.04);
      vinylGroup.add(btn);
    });

    // Warm Ambient LED Halo Ring behind the disc
    const haloGeo = new THREE.TorusGeometry(0.68, 0.032, 16, 64);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xe05a6d,
      transparent: true,
      opacity: 0.72,
    });
    const haloRing = new THREE.Mesh(haloGeo, haloMat);
    haloRing.position.set(0, 0.12, 0.19);
    vinylGroup.add(haloRing);

    // Rotating Vinyl Disc Assembly
    const discAssembly = new THREE.Group();
    discAssembly.position.set(0, 0.12, 0.25);
    vinylGroup.add(discAssembly);

    const discBodyGeo = new THREE.CylinderGeometry(0.64, 0.64, 0.045, 64);
    const discBodyMat = new THREE.MeshStandardMaterial({
      color: 0x121114,
      roughness: 0.28,
      metalness: 0.45,
    });
    const discBody = new THREE.Mesh(discBodyGeo, discBodyMat);
    discBody.rotation.x = Math.PI / 2;
    discAssembly.add(discBody);

    // Concentric vinyl grooves
    const grooveMat = new THREE.MeshStandardMaterial({
      color: 0x2c2a30,
      roughness: 0.35,
      metalness: 0.6,
    });
    [0.56, 0.49, 0.42, 0.35].forEach((r) => {
      const groove = new THREE.Mesh(new THREE.TorusGeometry(r, 0.005, 8, 64), grooveMat);
      groove.position.z = 0.024;
      discAssembly.add(groove);
    });

    // Swappable Colored NFC Label
    const initialDisc = NFC_DISCS[stateRef.current.activeDiscIdx];
    let currentLabelTex = createDiscLabelTexture(initialDisc.color, initialDisc.label);
    const labelGeo = new THREE.CircleGeometry(0.26, 48);
    const labelMat = new THREE.MeshStandardMaterial({
      map: currentLabelTex,
      roughness: 0.35,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.z = 0.026;
    discAssembly.add(labelMesh);

    // Center metallic spindle
    const spindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.08, 24),
      pinMat
    );
    spindle.rotation.x = Math.PI / 2;
    spindle.position.z = 0.025;
    discAssembly.add(spindle);

    // =========================================================================
    // MODEL 2: CHRISTMAS TREE PROJECTION LAMP
    // =========================================================================
    const lampGroup = new THREE.Group();
    lampGroup.visible = false;
    scene.add(lampGroup);

    // Coiled green flexible USB stem
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.15, -1.25, 0),
      new THREE.Vector3(-0.35, -1.25, 0.12),
      new THREE.Vector3(0.42, -1.1, 0.25),
      new THREE.Vector3(0.6, -0.65, 0.1),
      new THREE.Vector3(0.15, -0.3, -0.15),
      new THREE.Vector3(-0.32, -0.52, -0.12),
      new THREE.Vector3(-0.22, -0.92, 0.15),
      new THREE.Vector3(0.12, -0.78, 0.18),
      new THREE.Vector3(0.05, -0.18, 0.02),
      new THREE.Vector3(0.0, 0.18, 0),
    ]);
    const stemGeo = new THREE.TubeGeometry(stemCurve, 90, 0.11, 20, false);
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x2c5e33,
      roughness: 0.36,
      metalness: 0.12,
    });
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    lampGroup.add(stemMesh);

    // USB Plug Head
    const usbBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.28, 0.28),
      stemMat
    );
    usbBody.position.set(-1.18, -1.25, 0);
    lampGroup.add(usbBody);

    const usbMetal = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.22, 0.18),
      pinMat
    );
    usbMetal.position.set(-1.5, -1.25, 0);
    lampGroup.add(usbMetal);

    // 3-Tier Sculpted Christmas Tree Head
    const treeHead = new THREE.Group();
    treeHead.position.set(0, 0.15, 0);
    lampGroup.add(treeHead);

    const treeGreenMat = new THREE.MeshStandardMaterial({
      color: 0x285a2f,
      roughness: 0.32,
      metalness: 0.14,
    });

    const tier1 = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.85, 28), treeGreenMat);
    tier1.position.y = 0.28;
    treeHead.add(tier1);

    const tier2 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.78, 28), treeGreenMat);
    tier2.position.y = 0.72;
    treeHead.add(tier2);

    const tier3 = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.68, 28), treeGreenMat);
    tier3.position.y = 1.15;
    treeHead.add(tier3);

    // Red Berry Ornaments & Warm LED Star Dots on Tree
    const berryGeo = new THREE.SphereGeometry(0.068, 16, 16);
    const berryMat = new THREE.MeshStandardMaterial({
      color: 0xd8222f,
      roughness: 0.18,
      metalness: 0.25,
    });
    const starDotGeo = new THREE.SphereGeometry(0.042, 12, 12);
    const starDotMat = new THREE.MeshBasicMaterial({ color: 0xffe89e });

    const ornamentOffsets = [
      [0.45, 0.12, 0.56],
      [-0.5, 0.18, 0.48],
      [0.12, 0.22, -0.68],
      [-0.32, 0.62, 0.45],
      [0.42, 0.68, 0.28],
      [0.05, 0.74, -0.52],
      [-0.2, 1.08, 0.28],
      [0.24, 1.06, 0.18],
    ];
    ornamentOffsets.forEach(([ox, oy, oz], i) => {
      const berry = new THREE.Mesh(berryGeo, berryMat);
      berry.position.set(ox, oy, oz);
      treeHead.add(berry);

      const dot = new THREE.Mesh(starDotGeo, starDotMat);
      dot.position.set(-ox * 0.75, oy + 0.12, oz * 0.82);
      if (i % 2 === 0) treeHead.add(dot);
    });

    // Top Optical Projection Lens & Rotating Projection Beam + Starlight Particles
    const lensRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.24, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0xdfb958, metalness: 0.8, roughness: 0.2 })
    );
    lensRing.position.y = 1.48;
    treeHead.add(lensRing);

    const beamGeo = new THREE.ConeGeometry(1.1, 1.8, 32, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe89e,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beamCone = new THREE.Mesh(beamGeo, beamMat);
    beamCone.rotation.x = Math.PI;
    beamCone.position.y = 2.42;
    treeHead.add(beamCone);

    // Floating rotating starlight particles in the projection cone
    const particleCount = 64;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 * 3;
      const h = 1.65 + (i / particleCount) * 1.45;
      const radius = 0.15 + ((h - 1.55) / 1.6) * 0.88 * (0.4 + ((i * 37) % 10) / 16);
      particlePositions[i * 3] = Math.cos(angle) * radius;
      particlePositions[i * 3 + 1] = h;
      particlePositions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particlesMat = new THREE.PointsMaterial({
      color: 0xffe89e,
      size: 0.085,
      transparent: true,
      opacity: 0.9,
    });
    const starParticles = new THREE.Points(particlesGeo, particlesMat);
    treeHead.add(starParticles);

    // =========================================================================
    // POINTER DRAG ORBIT INTERACTION
    // =========================================================================
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      stateRef.current.targetRotY = Math.max(
        -0.95,
        Math.min(0.95, stateRef.current.targetRotY + dx * 0.008)
      );
      stateRef.current.targetRotX = Math.max(
        -0.55,
        Math.min(0.55, stateRef.current.targetRotX + dy * 0.008)
      );
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // =========================================================================
    // ANIMATION LOOP
    // =========================================================================
    let rafId = 0;
    let lastDiscApplied = stateRef.current.activeDiscIdx;
    let lastProjApplied = stateRef.current.activeProjIdx;
    let spinVelocity = 0.032;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      vinylGroup.visible = s.mode === "vinyl";
      lampGroup.visible = s.mode === "lamp";

      // Update NFC Disc texture & halo color when switched
      if (lastDiscApplied !== s.activeDiscIdx) {
        lastDiscApplied = s.activeDiscIdx;
        const preset = NFC_DISCS[s.activeDiscIdx];
        currentLabelTex.dispose();
        currentLabelTex = createDiscLabelTexture(preset.color, preset.label);
        labelMat.map = currentLabelTex;
        labelMat.needsUpdate = true;
        haloMat.color.set(preset.glow);
        warmGlowLight.color.set(preset.glow);
      }

      // Update Projection color when switched
      if (lastProjApplied !== s.activeProjIdx) {
        lastProjApplied = s.activeProjIdx;
        const proj = PROJECTION_PRESETS[s.activeProjIdx];
        beamMat.color.set(proj.color);
        particlesMat.color.set(proj.color);
        starDotMat.color.set(proj.color);
        warmGlowLight.color.set(proj.color);
      }

      if (s.mode === "vinyl") {
        const targetSpeed = s.isPlaying ? 0.036 : 0;
        spinVelocity += (targetSpeed - spinVelocity) * 0.06;
        discAssembly.rotation.z -= spinVelocity;

        // Smooth drop-in pop when user swaps NFC disc
        if (s.discDropAnim > 0.005) {
          s.discDropAnim *= 0.86;
          discAssembly.position.z = 0.25 + s.discDropAnim * 0.65;
          discAssembly.scale.setScalar(1 + s.discDropAnim * 0.1);
        } else {
          discAssembly.position.z = 0.25;
          discAssembly.scale.setScalar(1);
        }

        haloMat.opacity = s.isPlaying ? 0.58 + Math.sin(t * 2.6) * 0.16 : 0.25;
        vinylGroup.rotation.y += (s.targetRotY + Math.sin(t * 0.7) * 0.06 - vinylGroup.rotation.y) * 0.08;
        vinylGroup.rotation.x += (s.targetRotX + Math.cos(t * 0.5) * 0.03 - vinylGroup.rotation.x) * 0.08;
        vinylGroup.position.y = Math.sin(t * 1.1) * 0.05;
      } else {
        // Animate Tree Lamp & Rotating Projection Stars
        starParticles.rotation.y += s.isPlaying ? 0.012 : 0.002;
        beamMat.opacity = s.isPlaying ? 0.18 + Math.sin(t * 2.1) * 0.05 : 0.06;
        lampGroup.rotation.y += (s.targetRotY + Math.sin(t * 0.6) * 0.09 - lampGroup.rotation.y) * 0.08;
        lampGroup.rotation.x += (s.targetRotX - lampGroup.rotation.x) * 0.08;
        lampGroup.position.y = -0.35 + Math.sin(t * 1.1) * 0.04;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      currentLabelTex.dispose();
      faceplateTex.dispose();
      renderer.dispose();
    };
  }, []);

  const currentDisc = NFC_DISCS[activeDiscIdx];
  const currentProj = PROJECTION_PRESETS[activeProjIdx];

  const handleSelectDisc = (idx: number) => {
    setActiveDiscIdx(idx);
    setIsPlaying(true);
    if (soundEnabled) playDiscChime(idx);
  };

  return (
    <div className="relative flex flex-col gap-3">
      {/* Product Model Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="inline-flex p-1 rounded-full bg-white/80 backdrop-blur-md border border-[var(--color-border)] shadow-sm">
          <button
            type="button"
            onClick={() => onModeChange("vinyl")}
            className={`px-3.5 py-1.5 rounded-full text-[0.76rem] font-semibold transition-all cursor-pointer ${
              mode === "vinyl"
                ? "bg-[var(--color-primary)] text-white shadow-sm"
                : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
            }`}
          >
            01 · 3D Vinyl NFC Speaker
          </button>
          <button
            type="button"
            onClick={() => onModeChange("lamp")}
            className={`px-3.5 py-1.5 rounded-full text-[0.76rem] font-semibold transition-all cursor-pointer ${
              mode === "lamp"
                ? "bg-[var(--color-primary)] text-white shadow-sm"
                : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
            }`}
          >
            02 · 3D Tree Projection Lamp
          </button>
        </div>

        <span className="text-[0.72rem] font-medium text-[var(--color-ink-muted)] tracking-wide">
          Drag to rotate 3D model
        </span>
      </div>

      {/* Main 3D Stage Card */}
      <div className="relative aspect-[4/4.3] rounded-[calc(var(--radius-card)*1.35)] overflow-hidden border border-[var(--color-border)] bg-[radial-gradient(circle_at_50%_38%,#ffffff_0%,#f7eced_65%,#ebd4d7_100%)] shadow-[0_32px_72px_rgba(109,13,29,0.14)]">
        {/* Top Badges */}
        <div className="absolute top-4 left-4 right-4 z-[3] flex justify-between items-center gap-2 pointer-events-none">
          <span className="px-3.5 py-1.5 rounded-full text-[0.7rem] font-semibold tracking-[0.08em] uppercase bg-white/88 backdrop-blur-md border border-white text-[var(--color-ink)]">
            {mode === "vinyl" ? currentDisc.track : `Projecting · ${currentProj.label}`}
          </span>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {mode === "vinyl" && (
              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (next) playDiscChime(activeDiscIdx);
                }}
                className="px-3 py-1.5 rounded-full text-[0.7rem] font-semibold bg-white/85 backdrop-blur-md border border-white text-[var(--color-ink)] hover:border-[var(--color-primary)] cursor-pointer"
                title="Toggle tap chime sound"
              >
                {soundEnabled ? "Sound On" : "Chime Off"}
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-3 py-1.5 rounded-full text-[0.7rem] font-semibold bg-[var(--color-primary)] text-white cursor-pointer hover:bg-[var(--color-primary-deep)]"
            >
              {isPlaying ? "Pause Spin" : "Play Spin"}
            </button>
          </div>
        </div>

        {/* Three.js Canvas Mount */}
        <div
          ref={containerRef}
          className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        />

        {/* Bottom Interactive Disc / Slide Switcher Dock */}
        <div className="absolute left-3.5 right-3.5 bottom-3.5 z-[3] p-3 rounded-[18px] bg-white/82 backdrop-blur-xl border border-white/95 shadow-[0_12px_32px_rgba(109,13,29,0.12)]">
          {mode === "vinyl" ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-ink-muted)]">
                Tap any of 9 NFC Discs:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {NFC_DISCS.map((disc, idx) => {
                  const active = idx === activeDiscIdx;
                  return (
                    <button
                      key={disc.id}
                      type="button"
                      onClick={() => handleSelectDisc(idx)}
                      title={disc.track}
                      aria-label={`Select ${disc.label} NFC disc`}
                      className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer grid place-items-center bg-[#151417] ${
                        active
                          ? "scale-115 border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/25"
                          : "border-white hover:scale-110"
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: disc.color }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-ink-muted)]">
                Swap Projection Slide:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PROJECTION_PRESETS.map((proj, idx) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => setActiveProjIdx(idx)}
                    className={`px-2.5 py-1 rounded-full text-[0.7rem] font-semibold border transition-all cursor-pointer ${
                      idx === activeProjIdx
                        ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                        : "bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:border-[var(--color-primary)]"
                    }`}
                  >
                    {proj.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
