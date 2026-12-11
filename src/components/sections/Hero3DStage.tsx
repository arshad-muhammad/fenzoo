"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { NFC_DISC_SONGS } from "@/lib/nfc-songs";

interface Hero3DStageProps {
  activeDiscIdx: number;
  isPlaying: boolean;
  dropSeq: number;
}

function createFaceplateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#FAF8F7";
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = "#5A474A";
    ctx.font = "600 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("RECORD MUSIC MAGNETIC PLAYER", 256, 44);

    const tiles = [
      { x: 56, y: 68, w: 196, h: 164, bg: "#F4D142", accent: "#19090C", text: "LOVE" },
      { x: 260, y: 68, w: 196, h: 164, bg: "#9FD4EE", accent: "#184664", text: "PHONK" },
      { x: 56, y: 240, w: 196, h: 164, bg: "#F4EAEC", accent: "#6D0D1D", text: "VINYL" },
      { x: 260, y: 240, w: 196, h: 164, bg: "#232125", accent: "#F5F2F2", text: "DRIFT" },
    ];

    for (const t of tiles) {
      ctx.fillStyle = t.bg;
      ctx.fillRect(t.x, t.y, t.w, t.h);
      ctx.fillStyle = t.accent;
      ctx.font = "bold 20px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(t.text, t.x + t.w / 2, t.y + t.h / 2 + 8);
    }

    ctx.beginPath();
    ctx.arc(256, 236, 114, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();

    ctx.fillStyle = "#D8C9CB";
    ctx.fillRect(76, 424, 360, 3);
    ctx.fillStyle = "#6D0D1D";
    ctx.fillRect(76, 424, 160, 3);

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

function createDiscLabelTexture(colorHex: string, label: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = colorHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.stroke();

    const isLight =
      colorHex.toLowerCase() === "#efe6e8" || colorHex.toLowerCase() === "#f2bd2e";
    ctx.fillStyle = isLight ? "#19090C" : "#FFFFFF";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("NFC DISC", 128, 72);
    ctx.font = "600 15px sans-serif";
    ctx.fillText(label.toUpperCase(), 128, 198);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Hero3DStage({
  activeDiscIdx,
  isPlaying,
  dropSeq,
}: Hero3DStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    activeDiscIdx,
    isPlaying,
    discDropAnim: 0,
    targetRotX: 0.08,
    targetRotY: -0.22,
  });

  useEffect(() => {
    stateRef.current.activeDiscIdx = activeDiscIdx;
  }, [activeDiscIdx]);

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    if (dropSeq > 0) {
      stateRef.current.discDropAnim = 1;
    }
  }, [dropSeq]);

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
        '<div style="width:100%;height:100%;display:grid;place-items:center;"><div style="width:180px;height:180px;border-radius:9999px;background:#151417;display:grid;place-items:center;box-shadow:0 20px 48px rgba(0,0,0,0.28);"><div style="width:70px;height:70px;border-radius:9999px;background:#9A1628;"></div></div></div>';
      return;
    }

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 380;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    // Slightly pulled-back camera for a sleeker, smaller 3D player profile
    camera.position.set(0, 0.1, 6.75);

    const initialSong = NFC_DISC_SONGS[stateRef.current.activeDiscIdx];

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7f0, 2.1);
    keyLight.position.set(3.2, 4.4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialSong.color, 1.65);
    rimLight.position.set(-4, -2, 3);
    scene.add(rimLight);

    const warmGlowLight = new THREE.PointLight(initialSong.glow, 2.3, 9);
    warmGlowLight.position.set(0, 0.4, 2.4);
    scene.add(warmGlowLight);

    // =========================================================================
    // 3D FRIDGE MAGNET VINYL NFC PLAYER (COLOR-MORPHING SHELL & CHASSIS)
    // =========================================================================
    const vinylGroup = new THREE.Group();
    scene.add(vinylGroup);

    // Outer translucent tinted acrylic shell (smoothly morphs color!)
    const acrylicMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialSong.modelShellHex),
      roughness: 0.12,
      metalness: 0.06,
      transmission: 0.58,
      transparent: true,
      opacity: 0.9,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const acrylicBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 2.85, 0.44),
      acrylicMat
    );
    vinylGroup.add(acrylicBox);

    // Inner player chassis (smoothly morphs color between light & dark phonk shells!)
    const innerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialSong.modelBodyHex),
      roughness: 0.35,
      metalness: 0.12,
    });
    const innerBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 2.6, 0.34),
      innerMat
    );
    vinylGroup.add(innerBody);

    // Colored outer accent bezel frame
    const bezelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialSong.color),
      roughness: 0.28,
      metalness: 0.45,
    });
    const bezelMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.46, 2.66, 0.22),
      bezelMat
    );
    vinylGroup.add(bezelMesh);

    const faceplateTex = createFaceplateTexture();
    const faceplate = new THREE.Mesh(
      new THREE.PlaneGeometry(2.34, 2.52),
      new THREE.MeshStandardMaterial({
        map: faceplateTex,
        roughness: 0.35,
      })
    );
    faceplate.position.z = 0.176;
    vinylGroup.add(faceplate);

    // 4 Corner Metallic Screws/Pins
    const pinGeo = new THREE.CylinderGeometry(0.054, 0.054, 0.48, 20);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xd8d0d2,
      metalness: 0.88,
      roughness: 0.18,
    });
    for (const [px, py] of [
      [-1.14, 1.24],
      [1.14, 1.24],
      [-1.14, -1.24],
      [1.14, -1.24],
    ]) {
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(px, py, 0);
      vinylGroup.add(pin);
    }

    // 3 Tactile Bottom Buttons (accented by active disc color)
    const btnGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.14, 24);
    const btnMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialSong.color),
      roughness: 0.28,
      metalness: 0.35,
    });
    [-0.42, 0, 0.42].forEach((bx) => {
      const btn = new THREE.Mesh(btnGeo, btnMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(bx, -1.48, 0.04);
      vinylGroup.add(btn);
    });

    // Glowing Ambient LED Halo Ring behind the disc
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(initialSong.glow),
      transparent: true,
      opacity: 0.82,
    });
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.67, 0.036, 16, 64),
      haloMat
    );
    haloRing.position.set(0, 0.12, 0.195);
    vinylGroup.add(haloRing);

    // Rotating Vinyl Disc Assembly
    const discAssembly = new THREE.Group();
    discAssembly.position.set(0, 0.12, 0.25);
    vinylGroup.add(discAssembly);

    const discBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.63, 0.63, 0.045, 64),
      new THREE.MeshStandardMaterial({
        color: 0x121114,
        roughness: 0.26,
        metalness: 0.48,
      })
    );
    discBody.rotation.x = Math.PI / 2;
    discAssembly.add(discBody);

    const grooveMat = new THREE.MeshStandardMaterial({
      color: 0x2f2d34,
      roughness: 0.35,
      metalness: 0.65,
    });
    [0.54, 0.47, 0.4, 0.33].forEach((r) => {
      const groove = new THREE.Mesh(new THREE.TorusGeometry(r, 0.005, 8, 64), grooveMat);
      groove.position.z = 0.024;
      discAssembly.add(groove);
    });

    let currentLabelTex = createDiscLabelTexture(initialSong.color, initialSong.label);
    const labelMat = new THREE.MeshStandardMaterial({
      map: currentLabelTex,
      roughness: 0.32,
    });
    const labelMesh = new THREE.Mesh(new THREE.CircleGeometry(0.25, 48), labelMat);
    labelMesh.position.z = 0.026;
    discAssembly.add(labelMesh);

    const spindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.064, 0.08, 24),
      pinMat
    );
    spindle.rotation.x = Math.PI / 2;
    spindle.position.z = 0.025;
    discAssembly.add(spindle);

    // Pointer drag orbit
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
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Reusable target Color objects for smooth per-frame lerp transitions
    const targetShellColor = new THREE.Color(initialSong.modelShellHex);
    const targetBodyColor = new THREE.Color(initialSong.modelBodyHex);
    const targetAccentColor = new THREE.Color(initialSong.color);
    const targetGlowColor = new THREE.Color(initialSong.glow);

    let rafId = 0;
    let lastDiscApplied = stateRef.current.activeDiscIdx;
    let spinVelocity = 0.038;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      if (lastDiscApplied !== s.activeDiscIdx) {
        lastDiscApplied = s.activeDiscIdx;
        const preset = NFC_DISC_SONGS[s.activeDiscIdx];
        currentLabelTex.dispose();
        currentLabelTex = createDiscLabelTexture(preset.color, preset.label);
        labelMat.map = currentLabelTex;
        labelMat.needsUpdate = true;

        targetShellColor.set(preset.modelShellHex);
        targetBodyColor.set(preset.modelBodyHex);
        targetAccentColor.set(preset.color);
        targetGlowColor.set(preset.glow);
      }

      // Smoothly interpolate 3D model chassis, bezel, buttons, halo & lighting colors!
      acrylicMat.color.lerp(targetShellColor, 0.055);
      innerMat.color.lerp(targetBodyColor, 0.055);
      bezelMat.color.lerp(targetAccentColor, 0.065);
      btnMat.color.lerp(targetAccentColor, 0.065);
      rimLight.color.lerp(targetAccentColor, 0.065);
      haloMat.color.lerp(targetGlowColor, 0.07);
      warmGlowLight.color.lerp(targetGlowColor, 0.07);

      const targetSpeed = s.isPlaying ? 0.042 : 0;
      spinVelocity += (targetSpeed - spinVelocity) * 0.07;
      discAssembly.rotation.z -= spinVelocity;

      if (s.discDropAnim > 0.005) {
        s.discDropAnim *= 0.86;
        discAssembly.position.z = 0.25 + s.discDropAnim * 0.68;
        discAssembly.scale.setScalar(1 + s.discDropAnim * 0.14);
      } else {
        discAssembly.position.z = 0.25;
        discAssembly.scale.setScalar(1);
      }

      haloMat.opacity = s.isPlaying ? 0.64 + Math.sin(t * 2.8) * 0.18 : 0.3;
      vinylGroup.rotation.y +=
        (s.targetRotY + Math.sin(t * 0.65) * 0.06 - vinylGroup.rotation.y) * 0.08;
      vinylGroup.rotation.x +=
        (s.targetRotX + Math.cos(t * 0.45) * 0.03 - vinylGroup.rotation.x) * 0.08;
      vinylGroup.position.y = Math.sin(t * 1.1) * 0.045;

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

  return (
    <div
      ref={containerRef}
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
    />
  );
}
