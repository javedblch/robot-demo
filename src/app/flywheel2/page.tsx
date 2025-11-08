/* eslint-disable */
// @ts-nocheck

'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import styles from './preloader.module.css';

export default function FlyerWheelPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.Fog(0x000000, 100, 500);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 50, 150);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    containerRef.current.appendChild(renderer.domElement);

    // Lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(50, 50, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const pointLight1 = new THREE.PointLight(0x00ff88, 2, 200);
    pointLight1.position.set(-50, 30, 50);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xff00ff, 2, 200);
    pointLight2.position.set(50, 30, -50);
    scene.add(pointLight2);

    // Post-processing setup
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      1.5,
      0.4,
      0.85
    );
    bloomPass.threshold = 0.2;
    bloomPass.strength = 1.5;
    bloomPass.radius = 0.5;
    composer.addPass(bloomPass);

    // Controls setup
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.minDistance = 50;
    controls.maxDistance = 300;
    controls.maxPolarAngle = Math.PI / 2;

    // Grid helper
    const gridHelper = new THREE.GridHelper(200, 20, 0x444444, 0x222222);
    scene.add(gridHelper);

    // Load SVG
    const svgGroup = new THREE.Group();
    const loader = new SVGLoader();
    
    // Load SVG from file - replace '/path/to/your/logo.svg' with your actual SVG file path
    loader.load(
      '/1.svg', // Place your SVG file in the public folder
      (data) => {
        // Parse SVG paths
        const paths = data.paths;

        // Calculate bounds for centering
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        paths.forEach((path, index) => {
          const shapes = SVGLoader.createShapes(path);
          
          shapes.forEach((shape) => {
            // Calculate bounds
            const points = shape.getPoints();
            points.forEach(point => {
              minX = Math.min(minX, point.x);
              maxX = Math.max(maxX, point.x);
              minY = Math.min(minY, point.y);
              maxY = Math.max(maxY, point.y);
            });

            // Create extruded geometry with fixed settings
            const geometry = new THREE.ExtrudeGeometry(shape, {
              depth: 20,
              bevelEnabled: true,
              bevelThickness: 2,
              bevelSize: 1,
              bevelSegments: 3
            });
            
            // Create material with fixed settings
            const material = new THREE.MeshStandardMaterial({
              color: path.color || new THREE.Color(0x00ff88),
              metalness: 0.5,
              roughness: 0.2,
              emissive: new THREE.Color(0x00ff88),
              emissiveIntensity: 0.2,
              side: THREE.DoubleSide
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            
            // Add subtle animation to individual pieces
            gsap.to(mesh.rotation, {
              z: Math.PI * 0.1,
              duration: 3 + index * 0.5,
              repeat: -1,
              yoyo: true,
              ease: "power2.inOut"
            });
            
            svgGroup.add(mesh);
          });
        });

        // Center the group
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;
        svgGroup.position.x = -centerX;
        svgGroup.position.y = centerY;
        svgGroup.position.z = -10;

        const scale = 100 / Math.max(maxX - minX, maxY - minY);
        svgGroup.scale.multiplyScalar(scale);
        svgGroup.scale.y *= -1; 
        
        scene.add(svgGroup);

        gsap.from(svgGroup.scale, {
          x: 0,
          y: 0,
          z: 0,
          duration: 1.5,
          ease: "elastic.out(1, 0.3)"
        });
      },
   
      (xhr) => {
        console.log((xhr.loaded / xhr.total * 100) + '% loaded');
      },
    
      (error) => {
        
        console.error('Error loading SVG:', error);
        
        const fallbackSVG = `<svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="10" width="30" height="30" rx="5" fill="#FF6B6B"/>
          <circle cx="70" cy="25" r="15" fill="#4ECDC4"/>
          <polygon points="25,70 40,50 55,70" fill="#95E77E"/>
          <path d="M 60 60 Q 80 50 90 70 T 90 90" stroke="#FFE66D" stroke-width="3" fill="none"/>
        </svg>`;
        
        const fallbackData = loader.parse(fallbackSVG);
        const paths = fallbackData.paths;
        
        paths.forEach((path, index) => {
          const shapes = SVGLoader.createShapes(path);
          
          shapes.forEach((shape) => {
            const geometry = new THREE.ExtrudeGeometry(shape, {
              depth: 20,
              bevelEnabled: true,
              bevelThickness: 2,
              bevelSize: 1,
              bevelSegments: 3
            });
            
            const material = new THREE.MeshStandardMaterial({
              color: new THREE.Color(0x00ff88),
              metalness: 0.5,
              roughness: 0.2,
              emissive: new THREE.Color(0x00ff88),
              emissiveIntensity: 0.2,
              side: THREE.DoubleSide
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            svgGroup.add(mesh);
          });
        });
        
        // Center and scale fallback
        svgGroup.scale.set(0.5, -0.5, 0.5);
        scene.add(svgGroup);
        
        gsap.from(svgGroup.scale, {
          x: 0,
          y: 0,
          z: 0,
          duration: 1.5,
          ease: "elastic.out(1, 0.3)"
        });
      }
    );

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      
      controls.update();
      
      // Rotate the entire SVG group slowly
      if (svgGroup) {
        svgGroup.rotation.y += 0.005;
      }
      
      composer.render();
    };
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className={styles.preloaderContainer}>
      <div ref={containerRef} style={{ 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        width: '100%', 
        height: '100%' 
      }} />
    </div>
  );
}