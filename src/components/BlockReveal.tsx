/* eslint-disable */
// @ts-nocheck

'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import gsap from 'gsap';

interface BlockRevealProps {
  onExplosionComplete?: () => void;
  explosionDelay?: number; // Delay before starting explosion in ms
}

export function BlockReveal({ onExplosionComplete, explosionDelay = 2000 }: BlockRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const blocksRef = useRef<THREE.Mesh[]>([]);
  const frameIdRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(true);
  const hasExplodedRef = useRef(false);
  const isExplodingRef = useRef(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Configuration
    const conf = {
      objectWidth: 14, // Back to original size for more blocks
      objectThickness: 4,
      ambientColor: 0x404040,
      lightColor: 0x6694ff,
      perspective: 75,
      cameraZ: 75,
    };

    // Initialize renderer
    const renderer = new THREE.WebGLRenderer({ 
      canvas: canvasRef.current, 
      antialias: true, // Re-enable for quality
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;

    // Initialize camera
    const camera = new THREE.PerspectiveCamera(
      conf.perspective, 
      window.innerWidth / window.innerHeight, 
      0.1, 
      1000
    );
    camera.position.z = conf.cameraZ;

    // Initialize scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Load HDR environment map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    
    const hdrLoader = new RGBELoader();
    hdrLoader.load(
      '/textures/hdris/moon_lab_1k.hdr',
      (texture) => {
        const envMap = pmremGenerator.fromEquirectangular(texture).texture;
        scene.environment = envMap;
        texture.dispose();
        pmremGenerator.dispose();
        console.log('HDR environment loaded for blocks');
      },
      undefined,
      (error) => {
        console.warn('HDR environment map not found for blocks, using fallback lighting');
      }
    );

    // Lighting setup
    scene.add(new THREE.AmbientLight(0x404040, 0.4));
    
    const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
    mainLight.position.set(5, 5, 5);
    mainLight.castShadow = true;
    scene.add(mainLight);

    const rimLight = new THREE.PointLight(0x0099ff, 1, 100);
    rimLight.position.set(0, 0, 50);
    scene.add(rimLight);

    // Create material
    const createEnvironmentMaterial = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d')!;
      
      // Dark granite pattern
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, 256, 256);
      
      // Add texture detail
      for (let i = 0; i < 1000; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const size = Math.random() * 3 + 1;
        const brightness = Math.random() * 0.3;
        
        ctx.fillStyle = `rgba(${40 + brightness * 80}, ${40 + brightness * 80}, ${60 + brightness * 80}, 0.6)`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      
      return new THREE.MeshStandardMaterial({
        map: texture,
        color: 0x2a2a3e,
        metalness: 0.3,
        roughness: 0.7,
        envMapIntensity: 1.0,
        transparent: true,
        opacity: 1,
        side: THREE.FrontSide
      });
    };

    // Calculate grid size
    const fov = camera.fov * Math.PI / 180;
    const height = 2 * Math.tan(fov / 2) * Math.abs(conf.cameraZ);
    const width = height * camera.aspect;
    
    const nx = Math.ceil(width / conf.objectWidth) + 2;
    const ny = Math.ceil(height / conf.objectWidth) + 2;

    // Create block geometry
    const geometry = new THREE.BoxGeometry(
      conf.objectWidth * 0.95,
      conf.objectWidth * 0.95,
      conf.objectThickness
    );

    // Create blocks
    const sharedMaterial = createEnvironmentMaterial();
    const blocks: THREE.Mesh[] = [];
    
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) {
        const mesh = new THREE.Mesh(geometry, sharedMaterial.clone());
        
        const x = -width / 2 + i * conf.objectWidth;
        const y = -height / 2 + j * conf.objectWidth;
        
        mesh.position.set(x, y, 0);
        
        // Vary material properties
        if (mesh.material instanceof THREE.MeshStandardMaterial) {
          mesh.material.metalness = 0.2 + Math.random() * 0.2;
          mesh.material.roughness = 0.6 + Math.random() * 0.2;
        }
        
        // Store animation data - RESTORED ORIGINAL TIMING
        mesh.userData = {
          originalX: x,
          originalY: y,
          originalZ: 0,
          delay: Math.random() * 1.5 + 0.5 // Spread delay between 0.5 - 2 seconds
        };
        
        blocks.push(mesh);
        scene.add(mesh);
      }
    }
    
    blocksRef.current = blocks;

    // Trigger explosion after delay
    const triggerExplosion = () => {
      if (hasExplodedRef.current) return;
      hasExplodedRef.current = true;
      isExplodingRef.current = true;
      
      console.log('Starting explosion animation...');
      
      let completedAnimations = 0;
      const totalBlocks = blocksRef.current.length;

      blocksRef.current.forEach((mesh, index) => {
        const delay = mesh.userData.delay;
        
        // RESTORED ORIGINAL DRAMATIC TIMING
        
        // Rotation animation - slower and more dramatic
        gsap.to(mesh.rotation, {
          duration: 6, // Increased from 2
          x: (Math.random() - 0.5) * Math.PI * 4,
          y: (Math.random() - 0.5) * Math.PI * 4,
          z: (Math.random() - 0.5) * Math.PI * 4,
          delay: delay,
          ease: "power2.inOut" // Changed from power2.in for smoother effect
        });

        // Position animation - more dramatic movement
        gsap.to(mesh.position, {
          duration: 6, // Increased from 2
          z: 100 + Math.random() * 50,
          x: mesh.position.x + (Math.random() - 0.5) * 30,
          y: mesh.position.y + (Math.random() - 0.5) * 30,
          delay: delay + 0.5, // Slightly delayed from rotation
          ease: "power3.in"
        });

        // Opacity fade - slower fade out
        gsap.to(mesh.material, {
          duration: 2.5, // Increased from 1.5
          opacity: 0,
          delay: delay + 1, // Start fading after movement begins
          ease: "power2.in",
          onComplete: () => {
            if (mesh.parent) {
              mesh.parent.remove(mesh);
            }
            
            completedAnimations++;
            
            if (completedAnimations === totalBlocks) {
              console.log('All blocks exploded');
              setTimeout(() => {
                if (onExplosionComplete) {
                  onExplosionComplete();
                }
                if (canvasRef.current) {
                  gsap.to(canvasRef.current.style, {
                    duration: 2.5,
                    opacity: 0,
                    onComplete: () => {
                      if (canvasRef.current) {
                        canvasRef.current.style.display = 'none';
                      }
                    }
                  });
                }
              }, 500);
            }
          }
        });

        // Emissive glow effect - more subtle and cinematic
        if (mesh.material instanceof THREE.MeshStandardMaterial) {
          gsap.to(mesh.material, {
            duration: 2,
            emissive: new THREE.Color(0x0099ff),
            emissiveIntensity: 0.5,
            metalness: 0.8,
            roughness: 0.1,
            delay: delay,
            ease: "power2.inOut"
          });
        }
      });
    };

    // Start explosion after delay
    const explosionTimer = setTimeout(triggerExplosion, explosionDelay);

    // Animation loop
    let time = 0;
    const animate = () => {
      if (!isAnimatingRef.current) return;
      
      frameIdRef.current = requestAnimationFrame(animate);
      time += 0.01;
      
      // Subtle floating animation before explosion
      if (!isExplodingRef.current) {
        blocks.forEach((mesh, i) => {
          if (mesh.parent) {
            const floatY = Math.sin(time + i * 0.1) * 0.2;
            const floatZ = Math.sin(time * 0.5 + i * 0.15) * 0.3;
            mesh.position.y = mesh.userData.originalY + floatY;
            mesh.position.z = floatZ;
            
            // Subtle rotation
            mesh.rotation.z = Math.sin(time * 0.3 + i * 0.2) * 0.01;
          }
        });
      }
      
      if (renderer && scene && camera) {
        renderer.render(scene, camera);
      }
    };
    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      clearTimeout(explosionTimer);
      isAnimatingRef.current = false;
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      blocks.forEach(block => {
        if (block.material instanceof THREE.Material) {
          if (block.material.map) block.material.map.dispose();
          block.material.dispose();
        }
      });
      renderer.dispose();
      pmremGenerator.dispose();
    };
  }, [explosionDelay, onExplosionComplete]);

  return (
    <canvas 
      ref={canvasRef} 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 2000,
        opacity: 1
      }}
    />
  );
}