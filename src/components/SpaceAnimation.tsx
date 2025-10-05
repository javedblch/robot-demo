/* eslint-disable */
// @ts-nocheck

'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const SpaceAnimation = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const nucleusRef = useRef<THREE.Mesh | null>(null);
  const sphereBgRef = useRef<THREE.Mesh | null>(null);
  const starsRef = useRef<THREE.Points | null>(null);
  const clockRef = useRef<THREE.Clock | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Simple noise function
  const simpleNoise3D = (x: number, y: number, z: number): number => {
    return (Math.sin(x * 10) * Math.sin(y * 15) * Math.sin(z * 8) + 1) / 2;
  };

  // Create random points on a sphere
  const randomPointSphere = (radius: number): THREE.Vector3 => {
    const theta = 2 * Math.PI * Math.random();
    const phi = Math.acos(2 * Math.random() - 1);
    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.sin(phi) * Math.sin(theta);
    const z = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  };

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup with darker background
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#000005'); // Very dark blue-black
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      55, 
      window.innerWidth / window.innerHeight, 
      0.01, 
      1000
    );
    camera.position.set(0, 0, 130);
    cameraRef.current = camera;

    // Lighting - reduced intensity for darker atmosphere
    const directionalLight = new THREE.DirectionalLight("#fff", 0.8);
    directionalLight.position.set(0, 50, -20);
    scene.add(directionalLight);

    const ambientLight = new THREE.AmbientLight("#334466", 0.5); // Darker blue ambient light
    ambientLight.position.set(0, 20, 20);
    scene.add(ambientLight);

    // Renderer with proper sizing
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Clock
    const clock = new THREE.Clock();
    clockRef.current = clock;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2; // Slower rotation for more elegance
    controls.maxDistance = 350;
    controls.minDistance = 150;
    controls.enablePan = false;

    // Load textures
    const loader = new THREE.TextureLoader();
    const loadTexture = (url: string): Promise<THREE.Texture> => {
      return new Promise((resolve) => {
        loader.load(url, (texture) => {
          resolve(texture);
        });
      });
    };

    const initScene = async () => {
      // Load all textures concurrently
      const [textureSphereBg, texturenucleus, textureStar, texture1, texture2, texture4] = await Promise.all([
        loadTexture('https://i.ibb.co/HC0vxMw/sky2.jpg'),
        loadTexture('https://i.ibb.co/hcN2qXk/star-nc8wkw.jpg'),
        loadTexture('https://i.ibb.co/ZKsdYSz/p1-g3zb2a.png'),
        loadTexture('https://i.ibb.co/F8by6wW/p2-b3gnym.png'),
        loadTexture('https://i.ibb.co/yYS2yx5/p3-ttfn70.png'),
        loadTexture('https://i.ibb.co/yWfKkHh/p4-avirap.png')
      ]);

      // Sphere background with darker material
      textureSphereBg.anisotropy = 16;
      const geometrySphereBg = new THREE.SphereGeometry(150, 40, 40);
      const materialSphereBg = new THREE.MeshBasicMaterial({
        side: THREE.BackSide,
        map: textureSphereBg,
        color: new THREE.Color('#050510'), // Tint the texture darker
        opacity: 0.8, // Make it slightly transparent
        transparent: true
      });
      const sphereBg = new THREE.Mesh(geometrySphereBg, materialSphereBg);
      scene.add(sphereBg);
      sphereBgRef.current = sphereBg;

      // Nucleus (include it but make it subtle)
      texturenucleus.anisotropy = 16;
      const icosahedronGeometry = new THREE.IcosahedronGeometry(30, 10);
      const lambertMaterial = new THREE.MeshPhongMaterial({ 
        map: texturenucleus,
        color: new THREE.Color('#050530'), // Darker tint
        emissive: new THREE.Color('#000015'), // Subtle glow
        opacity: 0.9,
        transparent: true
      });
      const nucleus = new THREE.Mesh(icosahedronGeometry, lambertMaterial);
      scene.add(nucleus);
      nucleusRef.current = nucleus;

      // Moving stars
      const starCount = 150; // More stars for better effect
      const starPositions = new Float32Array(starCount * 3);
      const starVelocities = new Float32Array(starCount);
      const starStartPositions = new Float32Array(starCount * 3);
      
      for (let i = 0; i < starCount; i++) {
        const star = randomPointSphere(150);
        const idx = i * 3;
        
        starPositions[idx] = star.x;
        starPositions[idx + 1] = star.y;
        starPositions[idx + 2] = star.z;
        
        starStartPositions[idx] = star.x;
        starStartPositions[idx + 1] = star.y;
        starStartPositions[idx + 2] = star.z;
        
        starVelocities[i] = THREE.MathUtils.randInt(50, 200);
      }
      
      const starsGeometry = new THREE.BufferGeometry();
      starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      starsGeometry.setAttribute('velocity', new THREE.BufferAttribute(starVelocities, 1));
      starsGeometry.setAttribute('startPosition', new THREE.BufferAttribute(starStartPositions, 3));
      
      const starsMaterial = new THREE.PointsMaterial({
        size: 5,
        color: "#aaccff", // Slightly blue tint for stars
        transparent: true,
        opacity: 0.8,
        map: textureStar,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      
      const stars = new THREE.Points(starsGeometry, starsMaterial);
      scene.add(stars);
      starsRef.current = stars;

      // Fixed stars
      const createStars = (texture: THREE.Texture, size: number, total: number, color: string = "#ffffff") => {
        const positions = new Float32Array(total * 3);
        
        for (let i = 0; i < total; i++) {
          const radius = THREE.MathUtils.randInt(70, 149);
          const particle = randomPointSphere(radius);
          const idx = i * 3;
          
          positions[idx] = particle.x;
          positions[idx + 1] = particle.y;
          positions[idx + 2] = particle.z;
        }
        
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
          size: size,
          map: texture,
          color: color,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
          opacity: 0.7
        });
        
        return new THREE.Points(geometry, material);
      };

      scene.add(createStars(texture1, 15, 20, "#aabbff"));
      scene.add(createStars(texture2, 5, 5, "#88aaff"));
      scene.add(createStars(texture4, 7, 5, "#77bbff"));
    };

    // Initialize the scene
    initScene();

    // Animation
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);
      
      if (starsRef.current) {
        const starsGeometry = starsRef.current.geometry as THREE.BufferGeometry;
        const positions = starsGeometry.attributes.position.array as Float32Array;
        const velocities = starsGeometry.getAttribute('velocity').array as Float32Array;
        const startPositions = starsGeometry.getAttribute('startPosition').array as Float32Array;
        
        for (let i = 0; i < positions.length / 3; i++) {
          const idx = i * 3;
          
          positions[idx] += (0 - positions[idx]) / velocities[i];
          positions[idx + 1] += (0 - positions[idx + 1]) / velocities[i];
          positions[idx + 2] += (0 - positions[idx + 2]) / velocities[i];
          
          velocities[i] -= 0.3;
          
          if (positions[idx] <= 5 && positions[idx] >= -5 && 
              positions[idx + 2] <= 5 && positions[idx + 2] >= -5) {
            positions[idx] = startPositions[idx];
            positions[idx + 1] = startPositions[idx + 1];
            positions[idx + 2] = startPositions[idx + 2];
            velocities[i] = THREE.MathUtils.randInt(50, 300);
          }
        }
        
        starsGeometry.attributes.position.needsUpdate = true;
      }

      if (nucleusRef.current) {
        const time = Date.now() * 0.0005;
        const nucleusGeometry = nucleusRef.current.geometry as THREE.IcosahedronGeometry;
        const positionAttribute = nucleusGeometry.attributes.position;
        const vertices = positionAttribute.array as Float32Array;
        
        for (let i = 0; i < vertices.length; i += 3) {
          const x = vertices[i];
          const y = vertices[i + 1];
          const z = vertices[i + 2];
          const length = Math.sqrt(x * x + y * y + z * z);
          
          const nx = x / length;
          const ny = y / length;
          const nz = z / length;
          
          const noise = simpleNoise3D(
            nx + time,
            ny + time * 0.6,
            nz + time * 1.6
          );
          
          const distance = 30 + noise * 3;
          
          vertices[i] = nx * distance;
          vertices[i + 1] = ny * distance;
          vertices[i + 2] = nz * distance;
        }
        
        positionAttribute.needsUpdate = true;
        nucleusGeometry.computeVertexNormals();
        
        nucleusRef.current.rotation.y += 0.002;
      }

      if (sphereBgRef.current) {
        sphereBgRef.current.rotation.x += 0.002;
        sphereBgRef.current.rotation.y += 0.002;
        sphereBgRef.current.rotation.z += 0.002;
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    
    animate();

    // Handle window resize
    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return;
      
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };
    
    window.addEventListener('resize', handleResize);

    // Force an immediate resize to ensure proper dimensions
    handleResize();

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      
      window.removeEventListener('resize', handleResize);
      
      if (rendererRef.current && containerRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
      }
      
      // Dispose resources
      if (nucleusRef.current) {
        nucleusRef.current.geometry.dispose();
        (nucleusRef.current.material as THREE.Material).dispose();
      }
      
      if (sphereBgRef.current) {
        sphereBgRef.current.geometry.dispose();
        (sphereBgRef.current.material as THREE.Material).dispose();
      }
      
      if (starsRef.current) {
        starsRef.current.geometry.dispose();
        (starsRef.current.material as THREE.Material).dispose();
      }
    };
  }, []);

  return (
    <div ref={containerRef} style={{ 
      width: '100%', 
      height: '100vh',
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: -1,
      background: '#000005' // Fallback background
    }}></div>
  );
};

export default SpaceAnimation;