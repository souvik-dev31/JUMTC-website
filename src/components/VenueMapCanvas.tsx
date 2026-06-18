"use client";

import React, { Suspense, useRef, useState, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  useGLTF,
  Center,
  Html,
  BakeShadows,
} from "@react-three/drei";
import * as THREE from "three";

function LoadingIndicator() {
  return (
    <Html center>
      <div
        style={{
          color: "#22d3ee",
          fontSize: "13px",
          fontFamily: "monospace",
          letterSpacing: "0.05em",
        }}
      >
        Loading map…
      </div>
    </Html>
  );
}

function Model() {
  const { scene } = useGLTF(
    "https://yi2oedd2gsljph6f.public.blob.vercel-storage.com/statera_map.glb"
  );

  useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        const fixMat = (m: THREE.Material): THREE.Material => {
          const mat = m.clone() as THREE.MeshStandardMaterial;
          mat.side = THREE.DoubleSide;

          if (mat.color) {
            const { r, g, b } = mat.color;
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            if (lum > 0.85) {
              mat.emissive = new THREE.Color(0.9, 0.85, 0.7);
              mat.emissiveIntensity = 0.45;
            } else {
              mat.emissive = new THREE.Color(0, 0, 0);
              mat.emissiveIntensity = 0;
            }
          }

          mat.needsUpdate = true;
          return mat;
        };

        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(fixMat);
        } else if (mesh.material) {
          mesh.material = fixMat(mesh.material as THREE.Material);
        }
      }
    });
  }, [scene]);

  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
}

function ShadowSetup() {
  const { scene } = useThree();
  useEffect(() => {
    scene.traverse((obj) => {
      const light = obj as THREE.DirectionalLight;
      if (light.isDirectionalLight && light.castShadow) {
        light.shadow.mapSize.set(2048, 2048);
        light.shadow.camera.near = 0.5;
        light.shadow.camera.far = 250;
        light.shadow.camera.left = -50;
        light.shadow.camera.right = 50;
        light.shadow.camera.top = 50;
        light.shadow.camera.bottom = -50;
        light.shadow.bias = -0.0005;
        light.shadow.normalBias = 0.02;
        light.shadow.camera.updateProjectionMatrix();
      }
    });
  }, [scene]);
  return null;
}

useGLTF.preload(
  "https://yi2oedd2gsljph6f.public.blob.vercel-storage.com/statera_map.glb"
);

export default function VenueMapCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
        height: "480px",
        borderRadius: "12px",
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.06)",
        background: "#4a4a4a",
      }}
    >
      <Canvas
        shadows="soft"
        gl={{
          antialias: true,
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        camera={{ position: [18, 14, 22], fov: 42, near: 0.1, far: 500 }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color("#4a4a4a"), 1);
        }}
      >
        <color attach="background" args={["#4a4a4a"]} />

        {/* Warm ambient */}
        <ambientLight intensity={1.1} color="#fff4e0" />

        {/* Key light with shadows */}
        <directionalLight
          position={[-12, 20, 8]}
          intensity={1.6}
          color="#fff8f0"
          castShadow
        />

        {/* Soft cool fill */}
        <directionalLight
          position={[12, 8, -10]}
          intensity={0.35}
          color="#ddeeff"
        />

        {/* Hemisphere */}
        <hemisphereLight args={["#ffe8c0", "#4a6a40", 0.5]} />

        <ShadowSetup />

        <Suspense fallback={<LoadingIndicator />}>
          <Model />
          <BakeShadows />
        </Suspense>

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={5}
          maxDistance={120}
          maxPolarAngle={Math.PI / 2.1}
          autoRotate
          autoRotateSpeed={0.4}
        />
      </Canvas>

      <div
        style={{
          position: "absolute",
          bottom: 12,
          left: 12,
          fontSize: 11,
          color: "rgba(255,255,255,0.4)",
          background: "rgba(0,0,0,0.4)",
          backdropFilter: "blur(6px)",
          padding: "4px 10px",
          borderRadius: 8,
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        🖱️ Drag · Scroll · Right-click to pan
      </div>

      <button
        onClick={toggleFullscreen}
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          padding: "4px 10px",
          fontSize: 11,
          background: "rgba(0,0,0,0.4)",
          backdropFilter: "blur(6px)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 8,
          color: "rgba(255,255,255,0.6)",
          cursor: "pointer",
        }}
      >
        {isFullscreen ? "✕ Exit" : "⛶ Expand"}
      </button>
    </div>
  );
}