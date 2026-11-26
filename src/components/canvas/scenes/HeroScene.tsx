
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';

import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  Group,
  InstancedMesh,
  MathUtils,
  MeshBasicMaterial,
  Object3D,
  SRGBColorSpace,
  Texture,
  LinearFilter,
  LinearMipmapLinearFilter,
} from 'three';

import { makeGlowTexture } from '@/lib/textures';
import { scrollState } from '@/lib/scrollState';
import { useStageVisible } from '../useStageVisible';

const WIDTH = 4.2;
const HEIGHT = 5.25;

const COLS = 80;
const ROWS = 100;
const COUNT = COLS * ROWS;

const CURSOR_COUNT = 32;
const BACKGROUND_PARTICLE_COUNT = 110;
const TRANSITION_DURATION = 1.65;

const CELL_W = WIDTH / COLS;
const CELL_H = HEIGHT / ROWS;

function sampleTexture(texture: Texture): Color[] {
  const image = texture.image as HTMLImageElement;

  if (!image || !image.width || !image.height) {
    throw new Error('Portrait image could not be read.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = COLS;
  canvas.height = ROWS;

  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas is not supported.');
  }

  const targetAspect = WIDTH / HEIGHT;
  const imageAspect = image.width / image.height;

  let sx = 0;
  let sy = 0;
  let sw = image.width;
  let sh = image.height;

  if (imageAspect > targetAspect) {
    sw = image.height * targetAspect;
    sx = (image.width - sw) / 2;
  } else {
    sh = image.width / targetAspect;
    sy = (image.height - sh) / 2;
  }

  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, COLS, ROWS);

  const pixels = ctx.getImageData(0, 0, COLS, ROWS).data;
  const colors: Color[] = [];

  for (let i = 0; i < COUNT; i++) {
    const index = i * 4;

    colors.push(
      new Color().setRGB(
        pixels[index] / 255,
        pixels[index + 1] / 255,
        pixels[index + 2] / 255,
        SRGBColorSpace
      )
    );
  }

  return colors;
}

function smoother(t: number) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export default function HeroScene({
  scale = 1,
}: {
  scale?: number;
}) {
  const root = useRef<Group>(null);
  const photo = useRef<Group>(null);
  const particleMesh = useRef<InstancedMesh>(null);

  const originalMaterial = useRef<MeshBasicMaterial>(null);
  const nextMaterial = useRef<MeshBasicMaterial>(null);

  const scanBeam = useRef<Group>(null);

  const atmosphere = useRef<Group>(null);
  const subtleRings = useRef<Group>(null);
  const backgroundParticles = useRef<InstancedMesh>(null);
  const lightBeams = useRef<Group>(null);
  const portraitGlow = useRef<Group>(null);

  const cursorGlow = useRef<Group>(null);
  const cursorGlowMaterial = useRef<MeshBasicMaterial>(null);
  const cursorParticles = useRef<InstancedMesh>(null);

  const cursorPosition = useRef({ x: 0, y: 0 });
  const cursorTarget = useRef({ x: 0, y: 0 });

  const currentIndex = useRef(0);
  const transitionProgress = useRef(0);
  const transitioning = useRef(false);

  const dummy = useMemo(() => new Object3D(), []);
  const tempColor = useMemo(() => new Color(), []);

  const copperColor = useMemo(
    () => new Color('#FF2245'),
    []
  );

  const [currentIndexUI, setCurrentIndexUI] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useStageVisible(root, 0);

  const texture1 = useTexture('/images/portrait-1.png');
  const texture2 = useTexture('/images/portrait-2.png');
  const texture3 = useTexture('/images/portrait-3.png');
  const texture4 = useTexture('/images/portrait-4.png');

  const textures = useMemo(
    () => [texture1, texture2, texture3, texture4],
    [texture1, texture2, texture3, texture4]
  );

  const colorSets = useRef<Color[][]>([]);

  const directions = useMemo(() => {
    return Array.from({ length: COUNT }, (_, i) => {
      const a = Math.sin(i * 127.1) * 43758.5453;
      const b = Math.sin(i * 311.7) * 24634.6345;
      const c = Math.sin(i * 74.7) * 12515.873;
      const d = Math.sin(i * 93.2) * 15731.743;

      const randomA = a - Math.floor(a);
      const randomB = b - Math.floor(b);
      const randomC = c - Math.floor(c);
      const randomD = d - Math.floor(d);

      return {
        x: randomA * 2 - 1,
        y: randomB * 2 - 1,
        z: randomC,
        size: 0.032 + randomD * 0.018,
        phase: randomA * Math.PI * 2,
      };
    });
  }, []);

  const cursorParticleData = useMemo(() => {
    return Array.from({ length: CURSOR_COUNT }, (_, i) => {
      const angle = (i / CURSOR_COUNT) * Math.PI * 2;
      const radius = 0.22 + (i % 5) * 0.075;

      return {
        angle,
        radius,
        phase: i * 1.7,
        size: 0.018 + (i % 4) * 0.006,
      };
    });
  }, []);

  const backgroundParticleData = useMemo(() => {
    return Array.from(
      { length: BACKGROUND_PARTICLE_COUNT },
      (_, i) => {
        const random = (seed: number) => {
          const value = Math.sin(seed * 127.1) * 43758.5453;
          return value - Math.floor(value);
        };

        return {
          x: (random(i + 1) - 0.5) * 8.5,
          y: (random(i + 100) - 0.5) * 9.5,
          z: -0.45 + random(i + 200) * 0.18,
          size: 0.008 + random(i + 300) * 0.018,
          speed: 0.025 + random(i + 400) * 0.055,
          phase: random(i + 500) * Math.PI * 2,
          drift: 0.025 + random(i + 600) * 0.08,
        };
      }
    );
  }, []);

  const glow = useMemo(
    () => makeGlowTexture('255,75,22'),
    []
  );

  // STRONGER CINEMATIC BOTTOM FADE
  const bottomFade = useMemo(() => {
    const canvas = document.createElement('canvas');

    canvas.width = 128;
    canvas.height = 512;

    const ctx = canvas.getContext('2d');

    if (!ctx) return null;

    const gradient = ctx.createLinearGradient(0, 0, 0, 512);

    gradient.addColorStop(0, 'rgba(5, 5, 5, 0)');
    gradient.addColorStop(0.12, 'rgba(5, 5, 5, 0.02)');
    gradient.addColorStop(0.28, 'rgba(5, 5, 5, 0.12)');
    gradient.addColorStop(0.42, 'rgba(5, 5, 5, 0.38)');
    gradient.addColorStop(0.58, 'rgba(5, 5, 5, 0.72)');
    gradient.addColorStop(0.75, 'rgba(5, 5, 5, 0.94)');
    gradient.addColorStop(0.9, 'rgba(5, 5, 5, 0.99)');
    gradient.addColorStop(1, 'rgba(5, 5, 5, 1)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 512);

    const texture = new CanvasTexture(canvas);
    texture.needsUpdate = true;

    return texture;
  }, []);

  useEffect(() => {
    textures.forEach((texture: Texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.magFilter = LinearFilter;
      texture.minFilter = LinearMipmapLinearFilter;
      texture.anisotropy = 16;
      texture.generateMipmaps = true;
      texture.needsUpdate = true;
    });

    colorSets.current = textures.map(sampleTexture);

    return () => {
      glow.dispose();
      bottomFade?.dispose();
    };
  }, [textures, glow, bottomFade]);

  const startTransition = () => {
    if (transitioning.current) return;
    if (!particleMesh.current) return;
    if (colorSets.current.length !== textures.length) return;

    transitioning.current = true;
    transitionProgress.current = 0;

    if (scanBeam.current) {
      scanBeam.current.position.y = HEIGHT / 2 - 0.15;
      scanBeam.current.scale.set(1, 1, 1);
    }

    setIsTransitioning(true);
  };

  useFrame((state, dt) => {
    const pointer = scrollState.pointer;
    const time = state.clock.elapsedTime;

    // ATMOSPHERE PARALLAX
    if (atmosphere.current) {
      atmosphere.current.rotation.y = MathUtils.damp(
        atmosphere.current.rotation.y,
        pointer.x * 0.055,
        2,
        dt
      );

      atmosphere.current.rotation.x = MathUtils.damp(
        atmosphere.current.rotation.x,
        -pointer.y * 0.035,
        2,
        dt
      );

      atmosphere.current.position.x = MathUtils.damp(
        atmosphere.current.position.x,
        pointer.x * 0.045,
        2,
        dt
      );
    }

    // SUBTLE RING MOVEMENT
    if (subtleRings.current) {
      subtleRings.current.rotation.z += dt * 0.025;
      subtleRings.current.rotation.x = MathUtils.damp(
        subtleRings.current.rotation.x,
        pointer.y * 0.035,
        2,
        dt
      );
    }

    // SOFT VOLUMETRIC LIGHT MOVEMENT
    if (lightBeams.current) {
      lightBeams.current.rotation.z = MathUtils.damp(
        lightBeams.current.rotation.z,
        pointer.x * 0.025,
        2,
        dt
      );
    }

    // CONTROLLED GLOW BEHIND PORTRAIT
    if (portraitGlow.current) {
      const glowPulse = 1 + Math.sin(time * 1.15) * 0.035;

      portraitGlow.current.scale.set(glowPulse, glowPulse, 1);
      portraitGlow.current.rotation.z =
        Math.sin(time * 0.3) * 0.012;
    }

    // FLOATING BACKGROUND PARTICLES
    const backgroundMesh = backgroundParticles.current;

    if (backgroundMesh) {
      for (let i = 0; i < BACKGROUND_PARTICLE_COUNT; i++) {
        const particle = backgroundParticleData[i];

        const driftX =
          Math.sin(time * 0.35 + particle.phase) *
          particle.drift;

        const driftY =
          Math.sin(time * particle.speed + particle.phase) *
          0.16;

        const x =
          particle.x +
          driftX +
          pointer.x * 0.045;

        const y =
          particle.y +
          driftY +
          pointer.y * 0.035;

        const twinkle =
          0.65 +
          Math.sin(time * 1.8 + particle.phase) * 0.35;

        const size = particle.size * twinkle;

        dummy.position.set(x, y, particle.z);
        dummy.rotation.set(0, 0, particle.phase);
        dummy.scale.set(size, size, size);
        dummy.updateMatrix();

        backgroundMesh.setMatrixAt(i, dummy.matrix);
      }

      backgroundMesh.instanceMatrix.needsUpdate = true;
    }

    // PORTRAIT MAGNETIC MOVEMENT
    if (photo.current) {
      photo.current.rotation.y = MathUtils.damp(
        photo.current.rotation.y,
        pointer.x * 0.20,
        4,
        dt
      );

      photo.current.rotation.x = MathUtils.damp(
        photo.current.rotation.x,
        -pointer.y * 0.12,
        4,
        dt
      );

      photo.current.position.x = MathUtils.damp(
        photo.current.position.x,
        pointer.x * 0.045,
        4,
        dt
      );

      photo.current.position.y = MathUtils.damp(
        photo.current.position.y,
        0.45 + Math.sin(time * 0.65) * 0.025,
        2,
        dt
      );

      photo.current.position.z = MathUtils.damp(
        photo.current.position.z,
        0.04 + Math.abs(pointer.x) * 0.06,
        4,
        dt
      );
    }

    // CURSOR FOLLOWING LIGHT
    cursorTarget.current.x = MathUtils.clamp(pointer.x, -1, 1);
    cursorTarget.current.y = MathUtils.clamp(pointer.y, -1, 1);

    cursorPosition.current.x = MathUtils.damp(
      cursorPosition.current.x,
      cursorTarget.current.x,
      7,
      dt
    );

    cursorPosition.current.y = MathUtils.damp(
      cursorPosition.current.y,
      cursorTarget.current.y,
      7,
      dt
    );

    if (cursorGlow.current) {
      const targetX = cursorPosition.current.x * WIDTH * 0.43;
      const targetY = cursorPosition.current.y * HEIGHT * 0.43;

      cursorGlow.current.position.x = MathUtils.damp(
        cursorGlow.current.position.x,
        targetX,
        8,
        dt
      );

      cursorGlow.current.position.y = MathUtils.damp(
        cursorGlow.current.position.y,
        targetY,
        8,
        dt
      );

      const lightPulse = 1 + Math.sin(time * 3.5) * 0.07;
      cursorGlow.current.scale.set(lightPulse, lightPulse, 1);
    }

    if (cursorGlowMaterial.current) {
      cursorGlowMaterial.current.opacity = MathUtils.damp(
        cursorGlowMaterial.current.opacity,
        isTransitioning ? 0 : 0.48,
        5,
        dt
      );
    }

    // CURSOR PARTICLES
    const cursorMesh = cursorParticles.current;

    if (cursorMesh) {
      for (let i = 0; i < CURSOR_COUNT; i++) {
        const particle = cursorParticleData[i];

        const angle =
          particle.angle +
          time * (i % 2 === 0 ? 0.42 : -0.32);

        const breathing =
          Math.sin(time * 2.5 + particle.phase) * 0.045;

        const radius = particle.radius + breathing;

        const x =
          cursorPosition.current.x * WIDTH * 0.43 +
          Math.cos(angle) * radius;

        const y =
          cursorPosition.current.y * HEIGHT * 0.43 +
          Math.sin(angle) * radius;

        const pulse =
          0.75 + Math.sin(time * 4 + particle.phase) * 0.25;

        const size = particle.size * pulse;

        dummy.position.set(x, y, 0.09);
        dummy.rotation.set(0, 0, angle);
        dummy.scale.set(size, size, size);
        dummy.updateMatrix();

        cursorMesh.setMatrixAt(i, dummy.matrix);
      }

      cursorMesh.instanceMatrix.needsUpdate = true;
    }

    // PORTRAIT TRANSITION
    const mesh = particleMesh.current;

    if (!transitioning.current || !mesh) return;

    transitionProgress.current = Math.min(
      transitionProgress.current + dt / TRANSITION_DURATION,
      1
    );

    const progress = transitionProgress.current;

    const fromIndex = currentIndex.current;
    const toIndex = (fromIndex + 1) % textures.length;

    const fromColors = colorSets.current[fromIndex];
    const toColors = colorSets.current[toIndex];

    if (scanBeam.current) {
      scanBeam.current.position.y =
        HEIGHT / 2 - 0.15 - progress * HEIGHT;

      const scanPulse = 0.88 + Math.sin(time * 12) * 0.12;
      scanBeam.current.scale.set(1, scanPulse, 1);
    }

    const originalFade = smoother(
      MathUtils.clamp(progress / 0.64, 0, 1)
    );

    const nextFade = smoother(
      MathUtils.clamp((progress - 0.48) / 0.52, 0, 1)
    );

    if (originalMaterial.current) {
      originalMaterial.current.opacity = 1 - originalFade;
    }

    if (nextMaterial.current) {
      nextMaterial.current.opacity = nextFade;
    }

    for (let i = 0; i < COUNT; i++) {
      const col = i % COLS;
      const row = Math.floor(i / COLS);

      const baseX = -WIDTH / 2 + (col + 0.5) * CELL_W;
      const baseY = HEIGHT / 2 - (row + 0.5) * CELL_H;

      const particle = directions[i];

      const dx = col / (COLS - 1) - 0.5;
      const dy = row / (ROWS - 1) - 0.5;

      const radial = Math.sqrt(dx * dx + dy * dy) / 0.7071;
      const delay = radial * 0.09;

      const localRaw = MathUtils.clamp(
        (progress - delay) / (1 - delay),
        0,
        1
      );

      const local = smoother(localRaw);

      const appear = smoother(
        MathUtils.clamp(local / 0.18, 0, 1)
      );

      const disappear = smoother(
        MathUtils.clamp((local - 0.78) / 0.22, 0, 1)
      );

      const visibility = appear * (1 - disappear);
      const scatter = Math.sin(local * Math.PI);

      const spiral =
        local * Math.PI * 2.2 +
        particle.phase;

      const distance =
        scatter * (0.65 + particle.z * 0.65);

      const xOffset =
        particle.x * distance +
        Math.cos(spiral) * scatter * 0.12;

      const yOffset =
        particle.y * distance +
        Math.sin(spiral) * scatter * 0.12;

      const zOffset =
        scatter * (0.30 + particle.z * 0.75);

      dummy.position.set(
        baseX + xOffset,
        baseY - 0.15 + yOffset,
        0.10 + zOffset
      );

      const pulse =
        1 + Math.sin(time * 5 + particle.phase) * 0.08;

      const particleScale =
        particle.size * visibility * pulse;

      dummy.scale.set(
        particleScale,
        particleScale,
        particleScale
      );

      const rotationAmount = scatter * visibility;

      dummy.rotation.set(
        particle.y * rotationAmount * 1.5,
        particle.x * rotationAmount * 1.5,
        particle.phase * rotationAmount
      );

      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      tempColor
        .copy(fromColors[i])
        .lerp(toColors[i], local);

      const copperMix = scatter * visibility * 0.40;
      tempColor.lerp(copperColor, copperMix);

      mesh.setColorAt(i, tempColor);
    }

    mesh.instanceMatrix.needsUpdate = true;

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    // SEAMLESS IMAGE HANDOFF
    if (progress >= 1) {
      if (originalMaterial.current) {
        originalMaterial.current.map = textures[toIndex];
        originalMaterial.current.needsUpdate = true;
        originalMaterial.current.opacity = 1;
      }

      if (nextMaterial.current) {
        nextMaterial.current.opacity = 0;
      }

      currentIndex.current = toIndex;

      setCurrentIndexUI(toIndex);
      setIsTransitioning(false);

      transitioning.current = false;
      transitionProgress.current = 0;
    }
  });

  return (
    <group
      ref={root}
      scale={scale}
      position={[0, -0.8, 0]}
    >
      <ambientLight intensity={1.2} />

      <directionalLight
        position={[2, 4, 6]}
        intensity={1.5}
      />

      {/* CINEMATIC ATMOSPHERE */}
      <group
        ref={atmosphere}
        position={[0, -0.15, -0.85]}
      >
        {/* DEEP DARK BACKGROUND */}
        <mesh position={[0, 0, -0.5]}>
          <planeGeometry args={[10, 11]} />
          <meshBasicMaterial
            color="#050505"
            toneMapped={false}
          />
        </mesh>

        {/* SOFT AMBIENT COPPER HAZE */}
        <mesh position={[0, 0, -0.42]}>
          <planeGeometry args={[7.2, 8.2]} />
          <meshBasicMaterial
            map={glow}
            color="#9D2336"
            transparent
            opacity={0.24}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        {/* SUBTLE VOLUMETRIC LIGHT BEAMS */}
        <group ref={lightBeams}>
          <mesh
            position={[-1.65, 0.15, -0.34]}
            rotation={[0, 0, 0.20]}
          >
            <planeGeometry args={[1.2, 7.8]} />
            <meshBasicMaterial
              map={glow}
              color="#D22C46"
              transparent
              opacity={0.105}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          <mesh
            position={[1.75, 0.1, -0.33]}
            rotation={[0, 0, -0.22]}
          >
            <planeGeometry args={[1.1, 7.5]} />
            <meshBasicMaterial
              map={glow}
              color="#B82F44"
              transparent
              opacity={0.09}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          <mesh
            position={[0, 2.1, -0.32]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <planeGeometry args={[0.8, 5.5]} />
            <meshBasicMaterial
              map={glow}
              color="#AC3145"
              transparent
              opacity={0.07}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* CONTROLLED GLOW BEHIND PORTRAIT */}
        <group
          ref={portraitGlow}
          position={[0, -0.15, -0.25]}
        >
          <mesh>
            <planeGeometry args={[5.8, 6.9]} />
            <meshBasicMaterial
              map={glow}
              color="#CD2942"
              transparent
              opacity={0.38}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          <mesh position={[0, 0, -0.015]}>
            <planeGeometry args={[4.9, 6.1]} />
            <meshBasicMaterial
              map={glow}
              color="#FF2245"
              transparent
              opacity={0.19}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* TWO VERY SUBTLE THIN RINGS */}
        <group ref={subtleRings}>
          <mesh position={[0, 0, -0.18]}>
            <torusGeometry args={[2.88, 0.009, 6, 180]} />
            <meshBasicMaterial
              color="#9D3344"
              transparent
              opacity={0.24}
              blending={AdditiveBlending}
              toneMapped={false}
            />
          </mesh>

          <mesh
            position={[0, 0, -0.19]}
            rotation={[0, 0, Math.PI / 5]}
          >
            <torusGeometry args={[3.13, 0.006, 6, 180]} />
            <meshBasicMaterial
              color="#D04057"
              transparent
              opacity={0.14}
              blending={AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* FLOATING FINE DUST PARTICLES */}
        <instancedMesh
          ref={backgroundParticles}
          args={[undefined, undefined, BACKGROUND_PARTICLE_COUNT]}
          frustumCulled={false}
        >
          <sphereGeometry args={[0.5, 6, 6]} />
          <meshBasicMaterial
            color="#D37181"
            transparent
            opacity={0.58}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </instancedMesh>
      </group>

      {/* PORTRAIT GROUP */}
      <group ref={photo}>
        {/* ORIGINAL IMAGE */}
        <mesh
          position={[0, -0.15, 0.01]}
          scale={1}
          renderOrder={1}
        >
          <planeGeometry args={[WIDTH, HEIGHT]} />
          <meshBasicMaterial
            ref={originalMaterial}
            map={textures[currentIndexUI]}
            color="#FFCDD7"
            transparent
            opacity={1}
            depthWrite={false}
            toneMapped={false}
            side={2}
          />
        </mesh>

        {/* NEXT IMAGE */}
        <mesh
          position={[0, -0.15, 0.015]}
          scale={1}
          renderOrder={2}
        >
          <planeGeometry args={[WIDTH, HEIGHT]} />
          <meshBasicMaterial
            ref={nextMaterial}
            map={textures[(currentIndexUI + 1) % textures.length]}
            color="#FFCDD7"
            transparent
            opacity={0}
            depthWrite={false}
            toneMapped={false}
            side={2}
          />
        </mesh>

        {/* CINEMATIC BOTTOM FADE - ALSO COVERS SCAN PARTICLES */}
        {bottomFade && (
          <mesh
            position={[0, -1.55, 1.5]}
            renderOrder={20}
          >
            <planeGeometry args={[WIDTH + 0.35, 2.75]} />

            <meshBasicMaterial
              map={bottomFade}
              transparent
              depthTest={false}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* CURSOR LIGHT */}
        <group
          ref={cursorGlow}
          position={[0, 0, 0.045]}
          visible={!isTransitioning}
          renderOrder={4}
        >
          <mesh>
            <planeGeometry args={[1.9, 1.9]} />
            <meshBasicMaterial
              ref={cursorGlowMaterial}
              map={glow}
              color="#FF2245"
              transparent
              opacity={0.48}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          <mesh position={[0, 0, 0.002]}>
            <circleGeometry args={[0.055, 32]} />
            <meshBasicMaterial
              color="#FFBECA"
              transparent
              opacity={0.65}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* CURSOR ORBIT PARTICLES */}
        <instancedMesh
          ref={cursorParticles}
          args={[undefined, undefined, CURSOR_COUNT]}
          visible={!isTransitioning}
          frustumCulled={false}
          renderOrder={5}
        >
          <sphereGeometry args={[0.5, 8, 8]} />
          <meshBasicMaterial
            color="#FF4968"
            transparent
            opacity={0.9}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </instancedMesh>

        {/* HOLOGRAPHIC SCANNER */}
        <group
          ref={scanBeam}
          visible={isTransitioning}
          position={[0, HEIGHT / 2 - 0.15, 0.055]}
        >
          <mesh>
            <planeGeometry args={[WIDTH + 0.4, 0.32]} />
            <meshBasicMaterial
              color="#FF1D40"
              transparent
              opacity={0.16}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          <mesh position={[0, 0, 0.001]}>
            <planeGeometry args={[WIDTH + 0.3, 0.12]} />
            <meshBasicMaterial
              color="#FF4968"
              transparent
              opacity={0.25}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          <mesh position={[0, 0, 0.003]}>
            <planeGeometry args={[WIDTH + 0.3, 0.012]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.95}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          <mesh position={[0, 0.09, 0.002]}>
            <planeGeometry args={[WIDTH + 0.1, 0.004]} />
            <meshBasicMaterial
              color="#FF2245"
              transparent
              opacity={0.75}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          <mesh position={[0, -0.09, 0.002]}>
            <planeGeometry args={[WIDTH + 0.1, 0.004]} />
            <meshBasicMaterial
              color="#FF2245"
              transparent
              opacity={0.75}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          <mesh position={[0, 0, 0.004]}>
            <planeGeometry args={[WIDTH + 0.12, 0.025]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.22}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* PORTRAIT HUD */}
        <Html
          position={[2.45, 1.85, 0.12]}
          transform={false}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              width: '125px',
              padding: '12px',
              background: 'rgba(8, 8, 8, 0.78)',
              border: '1px solid rgba(255,34,69, 0.35)',
              borderRadius: '8px',
              backdropFilter: 'blur(12px)',
              color: '#fff',
              fontFamily: 'monospace',
              boxShadow: '0 0 22px rgba(255,15,52, 0.12)',
            }}
          >
            <div
              style={{
                fontSize: '9px',
                letterSpacing: '2px',
                color: '#FF2245',
                marginBottom: '9px',
              }}
            >
              PORTRAIT SYSTEM
            </div>

            <div
              style={{
                fontSize: '25px',
                fontWeight: 700,
                letterSpacing: '2px',
              }}
            >
              0{currentIndexUI + 1}
              <span style={{ color: '#777', fontSize: '13px' }}>
                {' / 04'}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                marginTop: '10px',
                fontSize: '9px',
                letterSpacing: '1px',
                color: isTransitioning ? '#FF2245' : '#a7a7a7',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: isTransitioning ? '#FF2245' : '#777',
                  boxShadow: isTransitioning
                    ? '0 0 10px #FF2245'
                    : 'none',
                }}
              />
              {isTransitioning ? 'SCANNING' : 'SYSTEM READY'}
            </div>
          </div>
        </Html>

        {/* HOVER AREA */}
        <mesh
          position={[0, -0.15, 0.08]}
          visible={!isTransitioning}
          onPointerOver={(event) => {
            event.stopPropagation();
            startTransition();
          }}
        >
          <planeGeometry args={[WIDTH + 0.4, HEIGHT + 0.4]} />
          <meshBasicMaterial
            transparent
            opacity={0}
            depthWrite={false}
            side={2}
          />
        </mesh>

        {/* TRANSITION PARTICLES */}
        <instancedMesh
          ref={particleMesh}
          args={[undefined, undefined, COUNT]}
          visible={isTransitioning}
          frustumCulled={false}
          renderOrder={3}
        >
          <sphereGeometry args={[0.5, 6, 6]} />
          <meshStandardMaterial
            color="white"
            roughness={0.35}
            metalness={0.08}
            emissive="#FF1639"
            emissiveIntensity={0.25}
            toneMapped={false}
          />
        </instancedMesh>
      </group>
    </group>
  );
}
