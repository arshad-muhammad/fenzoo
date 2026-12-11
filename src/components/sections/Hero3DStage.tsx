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

    ctx.beginPath();
    ctx.arc(256, 236, 114, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();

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
    targetRotY: -0.18,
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
        '<div style="width:100%;height:100%;display:grid;place-items:center;"><div style="width:240px;height:240px;border-radius:9999px;background:#151417;display:grid;place-items:center;box-shadow:0 24px 60px rgba(0,0,0,0.28);"><div style="width:94px;height:94px;border-radius:9999px;background:#9A1628;"></div></div></div>';
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 560;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.12, 5.8);

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7f0, 2.2);
    keyLight.position.set(3.2, 4.4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.3);
    rimLight.position.set(-4, -2, 3);
    scene.add(rimLight);

    const initialSong = NFC_DISC_SONGS[stateRef.current.activeDiscIdx];
    const warmGlowLight = new THREE.PointLight(initialSong.glow, 2.4, 9);
    warmGlowLight.position.set(0, 0.4, 2.4);
    scene.add(warmGlowLight);

    // =========================================================================
    // 3D FRIDGE MAGNET VINYL NFC PLAYER
    // =========================================================================
    const vinylGroup = new THREE.Group();
    scene.add(vinylGroup);

    // Clear outer acrylic shell
    const acrylicBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.85, 3.05, 0.46),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.1,
        metalness: 0.05,
        transmission: 0.65,
        transparent: true,
        opacity: 0.88,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      })
    );
    vinylGroup.add(acrylicBox);

    // Inner porcelain body & album faceplate
    const innerBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.58, 2.78, 0.35),
      new THREE.MeshStandardMaterial({
        color: 0xfbf9f8,
        roughness: 0.38,
        metalness: 0.04,
      })
    );
    vinylGroup.add(innerBody);

    const faceplateTex = createFaceplateTexture();
    const faceplate = new THREE.Mesh(
      new THREE.PlaneGeometry(2.52, 2.7),
      new THREE.MeshStandardMaterial({
        map: faceplateTex,
        roughness: 0.35,
      })
    );
    faceplate.position.z = 0.18;
    vinylGroup.add(faceplate);

    // 4 Corner Metallic Screws/Pins
    const pinGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.5, 20);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xd4ccce,
      metalness: 0.86,
      roughness: 0.18,
    });
    for (const [px, py] of [
      [-1.22, 1.32],
      [1.22, 1.32],
      [-1.22, -1.32],
      [1.22, -1.32],
    ]) {
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(px, py, 0);
      vinylGroup.add(pin);
    }

    // 3 Tactile Bottom Buttons
    const btnGeo = new THREE.CylinderGeometry(0.078, 0.078, 0.15, 24);
    const btnMat = new THREE.MeshStandardMaterial({
      color: 0x1d1618,
      roughness: 0.28,
      metalness: 0.22,
    });
    [-0.46, 0, 0.46].forEach((bx) => {
      const btn = new THREE.Mesh(btnGeo, btnMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(bx, -1.58, 0.04);
      vinylGroup.add(btn);
    });

    // Glowing Ambient LED Halo Ring behind the disc
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(initialSong.glow),
      transparent: true,
      opacity: 0.78,
    });
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.71, 0.036, 16, 64),
      haloMat
    );
    haloRing.position.set(0, 0.13, 0.2);
    vinylGroup.add(haloRing);

    // Rotating Vinyl Disc Assembly
    const discAssembly = new THREE.Group();
    discAssembly.position.set(0, 0.13, 0.26);
    vinylGroup.add(discAssembly);

    const discBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.67, 0.67, 0.048, 64),
      new THREE.MeshStandardMaterial({
        color: 0x121114,
        roughness: 0.26,
        metalness: 0.48,
      })
    );
    discBody.rotation.x = Math.PI / 2;
    discAssembly.add(discBody);

    // Concentric vinyl grooves
    const grooveMat = new THREE.MeshStandardMaterial({
      color: 0x2f2d34,
      roughness: 0.35,
      metalness: 0.65,
    });
    [0.58, 0.51, 0.44, 0.36].forEach((r) => {
      const groove = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0055, 8, 64), grooveMat);
      groove.position.z = 0.025;
      discAssembly.add(groove);
    });

    let currentLabelTex = createDiscLabelTexture(initialSong.color, initialSong.label);
    const labelMat = new THREE.MeshStandardMaterial({
      map: currentLabelTex,
      roughness: 0.32,
    });
    const labelMesh = new THREE.Mesh(new THREE.CircleGeometry(0.27, 48), labelMat);
    labelMesh.position.z = 0.027;
    discAssembly.add(labelMesh);

    const spindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.085, 24),
      pinMat
    );
    spindle.rotation.x = Math.PI / 2;
    spindle.position.z = 0.026;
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
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Animation loop
    let rafId = 0;
    let lastDiscApplied = stateRef.current.activeDiscIdx;
    let spinVelocity = 0.036;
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
        haloMat.color.set(preset.glow);
        warmGlowLight.color.set(preset.glow);
      }

      const targetSpeed = s.isPlaying ? 0.042 : 0;
      spinVelocity += (targetSpeed - spinVelocity) * 0.07;
      discAssembly.rotation.z -= spinVelocity;

      if (s.discDropAnim > 0.005) {
        s.discDropAnim *= 0.86;
        discAssembly.position.z = 0.26 + s.discDropAnim * 0.72;
        discAssembly.scale.setScalar(1 + s.discDropAnim * 0.14);
      } else {
        discAssembly.position.z = 0.26;
        discAssembly.scale.setScalar(1);
      }

      haloMat.opacity = s.isPlaying ? 0.62 + Math.sin(t * 2.8) * 0.18 : 0.28;
      vinylGroup.rotation.y +=
        (s.targetRotY + Math.sin(t * 0.65) * 0.06 - vinylGroup.rotation.y) * 0.08;
      vinylGroup.rotation.x +=
        (s.targetRotX + Math.cos(t * 0.45) * 0.03 - vinylGroup.rotation.x) * 0.08;
      vinylGroup.position.y = Math.sin(t * 1.1) * 0.05;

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
