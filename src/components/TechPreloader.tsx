/* eslint-disable */
// @ts-nocheck

'use client';

import { useEffect, useRef, useState, RefObject } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import gsap from 'gsap';

interface TechPreloaderProps {
  onLoadComplete?: () => void;
  containerRef: RefObject<HTMLDivElement>;
}

export function TechPreloader({ onLoadComplete, containerRef }: TechPreloaderProps) {
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const composerRef = useRef<EffectComposer | null>(null);
  const frameIdRef = useRef<number | null>(null);
  const robotRef = useRef<THREE.Object3D | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const eyeLightRef = useRef<THREE.PointLight | null>(null);
  
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState<'init' | 'booting' | 'loading' | 'ready' | 'exit'>('init');
  const [statusText, setStatusText] = useState('Initializing Platformz AI...');

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color('#000000');

    // Initialize camera
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    cameraRef.current = camera;
    camera.position.set(0, 0, 3.5);
    camera.lookAt(0, 0, 0);

    // Initialize renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    rendererRef.current = renderer;
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.8;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    containerRef.current.appendChild(renderer.domElement);

    // Post-processing
    const composer = new EffectComposer(renderer);
    composerRef.current = composer;
    
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    // Bloom effect
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.5,
      0.4,
      0.85
    );
    composer.addPass(bloomPass);

    // Custom shader for tech effect
    const techShaderPass = new ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
        time: { value: 0 },
        scanlineIntensity: { value: 0.05 },
        noiseIntensity: { value: 0.02 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float time;
        uniform float scanlineIntensity;
        uniform float noiseIntensity;
        varying vec2 vUv;
        
        float random(vec2 st) {
          return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }
        
        void main() {
          vec4 color = texture2D(tDiffuse, vUv);
          
          // Scanlines
          float scanline = sin(vUv.y * 800.0 + time * 2.0) * scanlineIntensity;
          color.rgb += scanline;
          
          // Noise
          float noise = (random(vUv + time) - 0.5) * noiseIntensity;
          color.rgb += noise;
          
          // Vignette
          float vignette = smoothstep(0.7, 1.0, distance(vUv, vec2(0.5)));
          color.rgb *= 1.0 - vignette * 0.5;
          
          gl_FragColor = color;
        }
      `
    });
    composer.addPass(techShaderPass);

    // Create tech environment
    function createEnvironment() {
      // Circuit floor/grid
      const gridSize = 20;
      const gridGeometry = new THREE.BufferGeometry();
      const positions = [];
      const colors = [];
      
      for (let i = -gridSize; i <= gridSize; i++) {
        const color = new THREE.Color(0x0088ff);
        color.multiplyScalar(0.3);
        
        // X lines
        positions.push(-gridSize, -2, i);
        positions.push(gridSize, -2, i);
        colors.push(color.r, color.g, color.b);
        colors.push(color.r, color.g, color.b);
        
        // Z lines
        positions.push(i, -2, -gridSize);
        positions.push(i, -2, gridSize);
        colors.push(color.r, color.g, color.b);
        colors.push(color.r, color.g, color.b);
      }
      
      gridGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      gridGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      
      const gridMaterial = new THREE.LineBasicMaterial({
        vertexColors: true,
        opacity: 0.2,
        transparent: true,
        blending: THREE.AdditiveBlending
      });
      
      const grid = new THREE.LineSegments(gridGeometry, gridMaterial);
      scene.add(grid);
      
      // Floating particles
      const particleCount = 200;
      const particleGeometry = new THREE.BufferGeometry();
      const particlePositions = new Float32Array(particleCount * 3);
      
      for (let i = 0; i < particleCount; i++) {
        particlePositions[i * 3] = (Math.random() - 0.5) * 10;
        particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      }
      
      particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
      
      const particleMaterial = new THREE.PointsMaterial({
        color: 0x00ffff,
        size: 0.02,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending
      });
      
      const particles = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particles);
      
      // Store for animation
      scene.userData.particles = particles;
      scene.userData.grid = grid;
    }

    // Load and setup robot
    function loadRobot() {
      setStatusText('Booting Neural Matrix...');
      setCurrentPhase('booting');
      
      const loader = new GLTFLoader();
      
      loader.load(
        '/models/robot/Robot_animation.glb',
        (gltf) => {
          const robot = gltf.scene;
          robotRef.current = robot;
          
          // Scale and position robot
          robot.scale.set(0.8, 0.8, 0.8);
          robot.position.set(0, -0.5, 0);
          robot.visible = false; // Start invisible for fade-in
          
          // Enhance materials
          robot.traverse((child) => {
            if ((child as any).isMesh) {
              const mesh = child as THREE.Mesh;
              mesh.castShadow = true;
              mesh.receiveShadow = true;
              
              if (mesh.material) {
                const mat = mesh.material as THREE.MeshStandardMaterial;
                mat.metalness = 0.8;
                mat.roughness = 0.2;
                mat.envMapIntensity = 1.5;
              }
            }
          });
          
          scene.add(robot);
          
          // Create eye light (pulsing light)
          const eyeLight = new THREE.PointLight(0x00ffff, 0, 0.5);
          eyeLight.position.set(0, 0.8, 0.3);
          eyeLightRef.current = eyeLight;
          robot.add(eyeLight);
          
          // Add spotlights for robot
          const frontLight = new THREE.SpotLight(0xffffff, 2, 10, Math.PI / 4);
          frontLight.position.set(0, 2, 3);
          frontLight.target = robot;
          scene.add(frontLight);
          
          const backLight = new THREE.SpotLight(0x0088ff, 1, 10, Math.PI / 4);
          backLight.position.set(-2, 1, -2);
          scene.add(backLight);
          
          // Setup animations
          if (gltf.animations && gltf.animations.length > 0) {
            mixerRef.current = new THREE.AnimationMixer(robot);
            const idleAction = mixerRef.current.clipAction(gltf.animations[0]);
            idleAction.play();
          }
          
          // Fade in robot
          robot.visible = true;
          gsap.fromTo(robot.scale,
            { x: 0, y: 0, z: 0 },
            {
              x: 0.8,
              y: 0.8,
              z: 0.8,
              duration: 1,
              ease: "back.out(1.5)",
              onComplete: () => {
                startLoadingSequence();
              }
            }
          );
          
          // Start eye pulse
          startEyePulse();
        },
        undefined,
        (error) => {
          console.error('Error loading robot:', error);
        }
      );
    }

    // Eye pulse animation
    function startEyePulse() {
      if (!eyeLightRef.current) return;
      
      gsap.to(eyeLightRef.current, {
        intensity: 3,
        duration: 1,
        ease: "power2.inOut",
        yoyo: true,
        repeat: -1
      });
    }

    // Loading sequence
    function startLoadingSequence() {
      setCurrentPhase('loading');
      
      const phrases = [
        'Establishing backend connections...',
        'Spinning up AI cores...',
        'Deploying frontend environment...',
        'Optimizing neural pathways...',
        'Synchronizing data streams...',
        'Calibrating intelligence matrix...'
      ];
      
      let currentPhraseIndex = 0;
      let progress = 0;
      
      const interval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setLoadingProgress(100);
          setStatusText('Welcome to Platformz');
          setCurrentPhase('ready');
          
          // Trigger complete animation after delay
          setTimeout(() => {
            triggerExitAnimation();
          }, 1500);
        } else {
          setLoadingProgress(Math.floor(progress));
          
          // Update phrase
          if (progress > (currentPhraseIndex + 1) * 16) {
            currentPhraseIndex = Math.min(currentPhraseIndex + 1, phrases.length - 1);
            setStatusText(phrases[currentPhraseIndex]);
          }
        }
      }, 400);
    }

    // Exit animation
    function triggerExitAnimation() {
      setCurrentPhase('exit');
      
      // Robot nod animation
      if (robotRef.current) {
        gsap.timeline()
          .to(robotRef.current.rotation, {
            x: 0.2,
            duration: 0.3,
            ease: "power2.out"
          })
          .to(robotRef.current.rotation, {
            x: 0,
            duration: 0.3,
            ease: "power2.in"
          })
          .to(robotRef.current.scale, {
            x: 1.2,
            y: 1.2,
            z: 1.2,
            duration: 0.5,
            ease: "power2.in"
          })
          .to(scene, {
            onStart: () => {
              // Light burst effect
              const burstLight = new THREE.PointLight(0x00ffff, 50, 20);
              burstLight.position.copy(robotRef.current!.position);
              scene.add(burstLight);
              
              gsap.to(burstLight, {
                intensity: 0,
                duration: 1,
                ease: "power2.out",
                onComplete: () => {
                  scene.remove(burstLight);
                }
              });
            }
          })
          .to(containerRef.current!, {
            opacity: 0,
            duration: 0.5,
            onComplete: () => {
              if (onLoadComplete) onLoadComplete();
            }
          });
      }
    }

    // Mouse interaction
    function handleMouseMove(event: MouseEvent) {
      if (!robotRef.current || currentPhase !== 'loading' && currentPhase !== 'ready') return;
      
      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
      
      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const intersects = raycasterRef.current.intersectObject(robotRef.current, true);
      
      if (intersects.length > 0) {
        document.body.style.cursor = 'pointer';
        
        // Robot looks at cursor
        const worldPos = new THREE.Vector3();
        intersects[0].point.clone().add(camera.position).multiplyScalar(0.1);
        robotRef.current.lookAt(worldPos);
      } else {
        document.body.style.cursor = 'default';
      }
    }

    function handleClick(event: MouseEvent) {
      if (!robotRef.current || currentPhase !== 'loading' && currentPhase !== 'ready') return;
      
      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
      
      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const intersects = raycasterRef.current.intersectObject(robotRef.current, true);
      
      if (intersects.length > 0) {
        // Robot wave animation
        gsap.timeline()
          .to(robotRef.current.rotation, {
            z: 0.2,
            duration: 0.2,
            ease: "power2.out"
          })
          .to(robotRef.current.rotation, {
            z: -0.2,
            duration: 0.2,
            ease: "power2.inOut"
          })
          .to(robotRef.current.rotation, {
            z: 0,
            duration: 0.2,
            ease: "power2.in"
          });
      }
    }

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);

    // Animation loop
    let time = 0;
    function animate() {
      frameIdRef.current = requestAnimationFrame(animate);
      time += 0.01;
      
      // Update shader uniforms
      if (techShaderPass.uniforms.time) {
        techShaderPass.uniforms.time.value = time;
      }
      
      // Animate particles
      if (scene.userData.particles) {
        scene.userData.particles.rotation.y = time * 0.1;
        scene.userData.particles.position.y = Math.sin(time * 0.5) * 0.1;
      }
      
      // Animate grid
      if (scene.userData.grid) {
        scene.userData.grid.material.opacity = 0.2 + Math.sin(time * 2) * 0.05;
      }
      
      // Update animation mixer
      if (mixerRef.current) {
        mixerRef.current.update(0.016);
      }
      
      composer.render();
    }

    // Initialize
    createEnvironment();
    animate();
    
    // Start loading sequence
    setTimeout(() => {
      loadRobot();
    }, 500);

    // Handle resize
    function handleResize() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      if (camera) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      
      if (renderer && composer) {
        renderer.setSize(width, height);
        composer.setSize(width, height);
      }
    }
    
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }
      
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      
      if (containerRef.current && renderer) {
        containerRef.current.removeChild(renderer.domElement);
      }
      
      renderer?.dispose();
    };
  }, [containerRef, onLoadComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end pb-20">
      {/* Status Text */}
      <div className="text-center mb-4">
        <p className="text-cyan-400 text-sm font-mono tracking-wider animate-pulse">
          {statusText}
        </p>
      </div>
      
      {/* Loading Bar */}
      {currentPhase === 'loading' && (
        <div className="mx-auto w-64">
          <div className="relative h-1 bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
          <p className="text-center text-cyan-300 text-xs mt-2 font-mono">
            {loadingProgress}%
          </p>
        </div>
      )}
      
      {/* Welcome Message */}
      {currentPhase === 'ready' && (
        <div className="text-center">
          <h1 className="text-white text-2xl font-bold tracking-wide animate-fade-in">
            Welcome to Platformz
          </h1>
          <p className="text-cyan-300 text-sm mt-2 opacity-70">
            Building your intelligent experience...
          </p>
        </div>
      )}
    </div>
  );
}