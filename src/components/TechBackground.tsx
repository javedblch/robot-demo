/* eslint-disable */
// @ts-nocheck

'use client';

import { useEffect, useRef, RefObject, useState, useCallback } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import gsap from 'gsap';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface TechBackgroundProps {
  containerRef: RefObject<HTMLDivElement>;
  onRobotLanded?: () => void;
  onLoadingComplete?: () => void;
}

export function TechBackground({ containerRef, onRobotLanded, onLoadingComplete }: TechBackgroundProps) {
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const composerRef = useRef<EffectComposer | null>(null);
  const robotRef = useRef<THREE.Object3D | null>(null);
  const robotLandedRef = useRef<boolean>(false);
  const onLoadingCompleteRef = useRef(onLoadingComplete);
  const onRobotLandedRef = useRef(onRobotLanded);
  const explosionParticlesRef = useRef<THREE.Points[]>([]);
  const frameIdRef = useRef<number | null>(null);
  const objectsRef = useRef<any[]>([]);
  const textAnimationRef = useRef<any>(null);
  const loaderRef = useRef<SVGSVGElement | null>(null);
  const isAnimatingClickRef = useRef(false);
  const animationMixerRef = useRef<THREE.AnimationMixer | null>(null);
  const animationsRef = useRef<Record<string, THREE.AnimationAction>>({});
  const controlsRef = useRef<OrbitControls | null>(null);
  const targetRotationRef = useRef<number>(0);
  const isMovingRef = useRef<boolean>(false); // Track if robot is moving

  const [robotText, setRobotText] = useState('');
  const [textOpacity, setTextOpacity] = useState(0);
  const [textPosition, setTextPosition] = useState({ top: '50%', left: '50%' });
  const [textScale, setTextScale] = useState(1);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [showProgress, setShowProgress] = useState(false);

  useEffect(() => {
    onLoadingCompleteRef.current = onLoadingComplete;
    onRobotLandedRef.current = onRobotLanded;
  }, [onLoadingComplete, onRobotLanded]);

  const createExplosion = useCallback((position: THREE.Vector3) => {
    if (!sceneRef.current) return;

    const particleCount = 150;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const life = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        positions[i3] = position.x;
        positions[i3 + 1] = position.y;
        positions[i3 + 2] = position.z;

        const vec = new THREE.Vector3().randomDirection().multiplyScalar(Math.random() * 1.5 + 0.5);
        velocities[i3] = vec.x;
        velocities[i3 + 1] = vec.y;
        velocities[i3 + 2] = vec.z;
        life[i] = 1.0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('life', new THREE.BufferAttribute(life, 1));

    const material = new THREE.PointsMaterial({ size: 0.015, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, color: 0x00ffff });
    const particles = new THREE.Points(geometry, material);
    particles.userData.isExplosion = true;
    
    sceneRef.current.add(particles);
    explosionParticlesRef.current.push(particles);
  }, []);

  // Improved mouse move handler with camera-aware rotation
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!cameraRef.current || !robotRef.current || !robotLandedRef.current || isMovingRef.current) return;

    const mouse = new THREE.Vector2((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, cameraRef.current);
    
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.5);
    const intersectPoint = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(floorPlane, intersectPoint)) {
      // Get camera position to consider viewing angle
      const cameraPos = cameraRef.current.position;
      const robotPos = robotRef.current.position;
      
      // Calculate direction from robot to mouse position
      const direction = new THREE.Vector3().subVectors(intersectPoint, robotPos);
      
      // Calculate angle - considering camera perspective
      let angle = Math.atan2(direction.x, direction.z);
      
      // Get angle from robot to camera
      const toCameraDir = new THREE.Vector3().subVectors(cameraPos, robotPos);
      const cameraAngle = Math.atan2(toCameraDir.x, toCameraDir.z);
      
      // Calculate the difference between target and camera angles
      let angleDiff = angle - cameraAngle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      
      // Limit rotation to prevent back facing camera (±120 degrees from camera direction)
      const maxRotation = Math.PI * 2 / 3; // 120 degrees
      if (Math.abs(angleDiff) > maxRotation) {
        angle = cameraAngle + Math.sign(angleDiff) * maxRotation;
      }
      
      targetRotationRef.current = angle;
    }
  }, []);

  const handleClick = useCallback((event: MouseEvent) => {
    if (!cameraRef.current || !sceneRef.current || !robotRef.current || controlsRef.current?.state !== -1) return;

    const mouse = new THREE.Vector2((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, cameraRef.current);
    
    const intersects = raycaster.intersectObject(robotRef.current, true);

    if (intersects.length > 0 && !isAnimatingClickRef.current && animationsRef.current.click) {
        isAnimatingClickRef.current = true;

        const clickAction = animationsRef.current.click;
        const idleAction = animationsRef.current.idle;

        clickAction.reset().play();
        
        if(idleAction) idleAction.crossFadeTo(clickAction, 0.3, true);

        const onFinish = () => {
            if (idleAction) {
                clickAction.crossFadeTo(idleAction, 0.3, true);
            }
            isAnimatingClickRef.current = false;
            animationMixerRef.current?.removeEventListener('finished', onFinish);
        };
        animationMixerRef.current?.addEventListener('finished', onFinish);

    } else if (intersects.length === 0 && !isAnimatingClickRef.current) {
        const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.5);
        const intersectPoint = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(floorPlane, intersectPoint)) {
            createExplosion(intersectPoint);
            if (robotRef.current && robotLandedRef.current) {
                const direction = new THREE.Vector3().subVectors(intersectPoint, robotRef.current.position);
                if (direction.length() > 0.1) {
                    const angle = Math.atan2(direction.x, direction.z);
                    isMovingRef.current = true;
                    gsap.to(robotRef.current.rotation, { duration: 0.7, y: angle, ease: "power2.out" });
                    gsap.to(robotRef.current.position, { 
                      duration: 1.5, 
                      x: intersectPoint.x, 
                      z: intersectPoint.z, 
                      ease: "power2.inOut",
                      onComplete: () => { isMovingRef.current = false; }
                    });
                }
            }
        }
    }
  }, [createExplosion]);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    cameraRef.current = camera;
    
    camera.position.set(0, 2, 8);
    camera.lookAt(0, 0.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', stencil: false });
    rendererRef.current = renderer;
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    containerRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.minDistance = 2;
    controls.maxDistance = 10;
    controls.target.set(0, 0.5, 0);
    controlsRef.current = controls;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const hdrLoader = new RGBELoader();
    hdrLoader.load('/textures/hdris/moon_lab_1k.hdr', (texture) => {
      scene.environment = pmremGenerator.fromEquirectangular(texture).texture;
      texture.dispose();
      pmremGenerator.dispose();
    });

    const composer = new EffectComposer(renderer);
    composerRef.current = composer;
    composer.addPass(new RenderPass(scene, camera));
    
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.2, 0.3, 0.85);
    composer.addPass(bloomPass);

    const showText = (text: string, duration: number = 2000) => {
      if (textAnimationRef.current) textAnimationRef.current.kill();
      
      const fromBottom = Math.random() > 0.5;
      const startY = fromBottom ? 75 : 25;
      const endY = fromBottom ? 25 : 75;
      
      const leftSide = Math.random() > 0.5;
      const xPos = leftSide ? Math.random() * 25 + 10 : Math.random() * 25 + 65;
      
      setTextPosition({ top: `${startY}%`, left: `${xPos}%` });
      setRobotText(text);
      setTextScale(1);
      
      const tl = gsap.timeline();
      textAnimationRef.current = tl;
      
      tl.to({ val: 0 }, { val: 1, duration: 0.6, onUpdate: function() { setTextOpacity(this.targets()[0].val); } });
      tl.to({}, { duration: duration / 1000, onUpdate: function() {
          const progress = this.progress();
          const currentY = startY + (endY - startY) * progress;
          setTextPosition(prev => ({ ...prev, top: `${currentY}%` }));
          setTextScale(1 + progress * 0.2);
      }}, 0);
      tl.to({ val: 1 }, { val: 0, duration: 0.6, onUpdate: function() { setTextOpacity(this.targets()[0].val); }}, `-=0.6`);
    };

    const startRobotDialogue = () => {
      const sequence = [
        { text: "Welcome to Platformz.", duration: 2500 },
        { text: "Building your intelligent experience...", duration: 2500 },
        { text: "Initializing Platformz AI...", duration: 2000 },
        { text: "Booting Neural Matrix...", duration: 2000 }
      ];
      let index = 0;
      const next = () => {
        if (index < sequence.length) {
          showText(sequence[index].text, sequence[index].duration);
          setTimeout(() => { index++; next(); }, sequence[index].duration);
        } else {
          setTimeout(startLoadingProcess, 500);
        }
      };
      setTimeout(next, 1000);
    };

    const startLoadingProcess = () => {
      setShowProgress(true);
      const steps = [
        { text: "Establishing backend connections...", progress: 20 },
        { text: "Spinning up AI cores...", progress: 40 },
        { text: "Deploying frontend environment...", progress: 60 },
        { text: "Synchronizing neural pathways...", progress: 80 },
        { text: "Finalizing initialization...", progress: 100 }
      ];
      let currentStep = 0;
      const nextStep = () => {
        if (currentStep < steps.length) {
          const step = steps[currentStep];
          showText(step.text, 2000);
          gsap.to({ val: loadingProgress }, { val: step.progress, duration: 1.5,
            onUpdate: function() { setLoadingProgress(Math.floor(this.targets()[0].val)); },
            onComplete: () => { currentStep++; setTimeout(nextStep, 500); }
          });
        } else {
          setTimeout(() => {
            showText("Ready to begin your journey", 2000);
            if (onLoadingCompleteRef.current) setTimeout(onLoadingCompleteRef.current, 2500);
          }, 500);
        }
      };
      nextStep();
    };

    const loadRobotModel = (onLoadComplete: () => void) => {
      const loader = new GLTFLoader();
      loader.load('/models/robot/Robot_animation.glb', (gltf) => {
        const robot = gltf.scene;
        robotRef.current = robot;
        
        const box = new THREE.Box3().setFromObject(robot);
        const scale = 1.0 / box.getSize(new THREE.Vector3()).y;
        robot.scale.set(scale, scale, scale);
        
        box.setFromObject(robot);
        const center = box.getCenter(new THREE.Vector3());
        robot.position.sub(center);
        
        const floorY = -0.5;
        const offsetY = floorY - box.min.y;
        
        robot.position.set(0, 4, 0);

        robot.traverse((child) => {
          if ((child as any).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        scene.add(robot);

        if (gltf.animations.length) {
            animationMixerRef.current = new THREE.AnimationMixer(robot);
            
            const idleClip = gltf.animations[0];
            const clickClip = gltf.animations.length > 1 ? gltf.animations[1] : null;

            if (idleClip) {
                animationsRef.current.idle = animationMixerRef.current.clipAction(idleClip);
                animationsRef.current.idle.play();
            }

            if (clickClip) {
                animationsRef.current.click = animationMixerRef.current.clipAction(clickClip);
                animationsRef.current.click.setLoop(THREE.LoopOnce, 1);
                animationsRef.current.click.clampWhenFinished = true;
            }
        }

        const landingTimeline = gsap.timeline({ onComplete: () => {
          robotLandedRef.current = true;
          if (onRobotLandedRef.current) onRobotLandedRef.current();
          startRobotDialogue();
        }});
        
        landingTimeline.to(robot.position, { y: offsetY + 0.05, duration: 1.8, ease: "power2.in" });
        landingTimeline.to(robot.position, { y: offsetY, duration: 0.2, ease: "power1.out" });
        
        onLoadComplete();
      });
    };

    const createTechEnvironment = () => {
      const primaryColor = new THREE.Color('#0055ff');
      const secondaryColor = new THREE.Color('#00ccff');
      
      const gridShader = {
        uniforms: { time: { value: 0.0 }, primaryColor: { value: primaryColor }, secondaryColor: { value: secondaryColor }, resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) } },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float time; uniform vec3 primaryColor; uniform vec3 secondaryColor; varying vec2 vUv;
          float random(vec2 st) { return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123); }
          float noise(vec2 st) { vec2 i = floor(st); vec2 f = fract(st); float a = random(i); float b = random(i + vec2(1.0, 0.0)); float c = random(i + vec2(0.0, 1.0)); float d = random(i + vec2(1.0, 1.0)); vec2 u = smoothstep(0.0, 1.0, f); return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y; }
          float circuit(vec2 uv, float scale, float seed) {
            vec2 st = uv * scale; float result = 0.0; vec2 grid = abs(fract(st - 0.5) - 0.5) / fwidth(st); float line = min(grid.x, grid.y);
            result += 1.0 - min(line, 1.0); float flowSpeed = time * 0.5; float flowPattern = 0.0;
            for (int i = 0; i < 5; i++) {
              float y = float(i) / 5.0 + seed * 0.2; float x = mod(flowSpeed + noise(vec2(y * 10.0, seed * 20.0)), 1.0);
              float pulseWidth = 0.05 * (noise(vec2(y, time * 0.1)) * 0.5 + 0.5); float pulse = smoothstep(pulseWidth, 0.0, abs(uv.x - x));
              flowPattern += pulse * smoothstep(0.01, 0.0, abs(uv.y - y)) * 2.0;
            }
            for (int i = 0; i < 20; i++) {
              float nodeX = noise(vec2(float(i), seed * 5.0)) * 0.9 + 0.05; float nodeY = noise(vec2(float(i) + 100.0, seed * 5.0)) * 0.9 + 0.05;
              float nodePulse = sin(time + float(i) * 0.5) * 0.5 + 0.5; float nodeSize = 0.005 + 0.005 * nodePulse;
              float node = smoothstep(nodeSize, 0.0, length(uv - vec2(nodeX, nodeY))); flowPattern += node * 3.0;
            }
            return result * 0.5 + flowPattern;
          }
          void main() {
            vec2 uv = vUv; float pattern = circuit(uv, 10.0, 0.5); pattern += circuit(uv, 20.0, 2.5) * 0.3;
            float distFromCenter = length(uv - 0.5) * 2.0; float edgeFade = 1.0 - smoothstep(0.5, 1.0, distFromCenter);
            pattern *= edgeFade; vec3 color = mix(primaryColor, secondaryColor, pattern * 0.5);
            float pulse = sin(time) * 0.05 + 0.95; color *= pulse; float alpha = min(pattern * 1.2, 1.0);
            gl_FragColor = vec4(color, alpha);
          }`,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      };
      const gridGeometry = new THREE.PlaneGeometry(8, 8, 1, 1);
      gridGeometry.rotateX(-Math.PI / 2);
      const grid = new THREE.Mesh(gridGeometry, new THREE.ShaderMaterial(gridShader));
      grid.position.y = -0.5;
      scene.add(grid);
      objectsRef.current.push(grid);

      const galaxyParameters = { count: 100000, size: 0.01, radius: 70, branches: 5, spin: 1, randomness: 0.5, randomnessPower: 3 };
      const positions = new Float32Array(galaxyParameters.count * 3);
      const colors = new Float32Array(galaxyParameters.count * 3);
      const colorInside = new THREE.Color('#9a34eb');
      const colorOutside = new THREE.Color('#1b3984');

      for (let i = 0; i < galaxyParameters.count; i++) {
        const i3 = i * 3;
        const radius = Math.random() * galaxyParameters.radius;
        const spinAngle = radius * galaxyParameters.spin;
        const branchAngle = (i % galaxyParameters.branches) / galaxyParameters.branches * Math.PI * 2;
        const randomX = Math.pow(Math.random(), galaxyParameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * galaxyParameters.randomness * radius;
        const randomY = Math.pow(Math.random(), galaxyParameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * galaxyParameters.randomness * radius;
        const randomZ = Math.pow(Math.random(), galaxyParameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * galaxyParameters.randomness * radius;
        positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
        positions[i3 + 1] = randomY;
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

        const mixedColor = colorInside.clone();
        mixedColor.lerp(colorOutside, radius / galaxyParameters.radius);
        colors[i3] = mixedColor.r;
        colors[i3 + 1] = mixedColor.g;
        colors[i3 + 2] = mixedColor.b;
      }
      const galaxyGeometry = new THREE.BufferGeometry();
      galaxyGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      galaxyGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      
      const galaxyMaterial = new THREE.PointsMaterial({
        size: galaxyParameters.size,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        transparent: true,
        opacity: 0.4
      });
      const galaxy = new THREE.Points(galaxyGeometry, galaxyMaterial);
      scene.add(galaxy);
      objectsRef.current.push(galaxy);
    };

    createTechEnvironment();
    
    loadRobotModel(() => {
        gsap.timeline()
            .to(camera.position, {
                x: 0, y: 1.02, z: 3.6,
                duration: 2.5, ease: 'power2.inOut',
            })
            .to({}, {
                duration: 2.0,
                onComplete: () => {
                    robotLandedRef.current = true;
                }
            });
    });


    let lastTime = 0;
    const animate = (now: number) => {
      frameIdRef.current = requestAnimationFrame(animate);
      
      now *= 0.001;
      const delta = now - lastTime;
      lastTime = now;

      objectsRef.current.forEach(obj => {
        if (obj instanceof THREE.Mesh && obj.material instanceof THREE.ShaderMaterial && obj.material.uniforms.time) {
            obj.material.uniforms.time.value += delta;
        }
        if (obj instanceof THREE.Points && obj.userData.isExplosion !== true) {
            obj.rotation.y += delta * 0.05;
        }
      });

      if (controlsRef.current) {
          controlsRef.current.update();
      }

      // Improved smooth rotation with faster response
      if (robotRef.current && robotLandedRef.current && !isMovingRef.current) {
        const currentRotation = robotRef.current.rotation.y;
        let diff = targetRotationRef.current - currentRotation;
        
        // Normalize angle difference to [-PI, PI]
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        
        // Faster, more responsive rotation (increased from 0.02 to 0.05)
        robotRef.current.rotation.y += diff * 0.05;
      }

      if (robotRef.current && cameraRef.current && showProgress && loaderRef.current) {
        const robotWorldPos = new THREE.Vector3();
        robotRef.current.getWorldPosition(robotWorldPos);
        robotWorldPos.y += 1.2;
        
        const vector = robotWorldPos.clone();
        vector.project(cameraRef.current);
        
        const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
        const y = (-(vector.y * 0.5) + 0.5) * window.innerHeight;
        
        loaderRef.current.style.left = `${x}px`;
        loaderRef.current.style.top = `${y}px`;
      }

      explosionParticlesRef.current.forEach((particles, index) => {
        const life = particles.geometry.getAttribute('life');
        if (!life) return;
        
        const lifeArray = life.array as Float32Array;
        let allDead = true;
        for(let i = 0; i < lifeArray.length; i++) {
            lifeArray[i] -= delta;
            if (lifeArray[i] > 0) allDead = false;
        }

        if (allDead) {
          scene.remove(particles);
          particles.geometry.dispose();
          (particles.material as THREE.Material).dispose();
          explosionParticlesRef.current.splice(index, 1);
        } else {
            const positions = particles.geometry.getAttribute('position');
            const velocities = particles.geometry.getAttribute('velocity');
            for (let i = 0; i < positions.count; i++) {
                (velocities as any).array[i * 3 + 1] -= 9.8 * delta * 0.1;
                (positions as any).array[i * 3] += (velocities as any).array[i * 3] * delta;
                (positions as any).array[i * 3 + 1] += (velocities as any).array[i * 3 + 1] * delta;
                (positions as any).array[i * 3 + 2] += (velocities as any).array[i * 3 + 2] * delta;
            }
            positions.needsUpdate = true;
            life.needsUpdate = true;
        }
      });
      
      if (animationMixerRef.current) animationMixerRef.current.update(delta);
      if (composerRef.current) composerRef.current.render();
    };
    
    animate(0);

    const handleResize = () => {
      if (cameraRef.current && rendererRef.current && composerRef.current) {
        cameraRef.current.aspect = window.innerWidth / window.innerHeight;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(window.innerWidth, window.innerHeight);
        composerRef.current.setSize(window.innerWidth, window.innerHeight);
      }
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('click', handleClick);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      if (frameIdRef.current) cancelAnimationFrame(frameIdRef.current);
      gsap.globalTimeline.clear();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('mousemove', handleMouseMove);
      controlsRef.current?.dispose();
      if (containerRef.current && rendererRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
      }
    };
  }, [handleClick, handleMouseMove]);

  return (
    <>
      <div style={{
        position: 'absolute', top: textPosition.top, left: textPosition.left, transform: `translate(-50%, -50%) scale(${textScale})`,
        padding: '10px 20px', background: 'rgba(0, 25, 40, 0.85)', border: '1px solid #00ffff', borderRadius: '8px',
        color: '#00ffff', fontSize: '14px', fontFamily: 'monospace', textAlign: 'center', boxShadow: '0 0 15px rgba(0, 255, 255, 0.6)',
        opacity: textOpacity, transition: 'opacity 0.4s ease, top 2s linear', pointerEvents: 'none', zIndex: 100, visibility: textOpacity > 0 ? 'visible' : 'hidden'
      }}>
        {robotText}
      </div>
      
      {showProgress && (
        <svg ref={loaderRef} style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -100%)', width: '200px', height: '200px', pointerEvents: 'none', zIndex: 99 }}>
          <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(0, 255, 255, 0.1)" strokeWidth="3" />
          <circle cx="100" cy="100" r="90" fill="none" stroke="url(#progressGradient)" strokeWidth="3" strokeDasharray={`${2 * Math.PI * 90}`} strokeDashoffset={`${2 * Math.PI * 90 * (1 - loadingProgress / 100)}`} transform="rotate(-90 100 100)" style={{ transition: 'stroke-dashoffset 0.5s ease', filter: 'drop-shadow(0 0 10px #00ffff)' }} />
          <defs><linearGradient id="progressGradient"><stop offset="0%" stopColor="#0088ff" /><stop offset="100%" stopColor="#00ffff" /></linearGradient></defs>
          <text x="100" y="105" textAnchor="middle" fill="#00ffff" fontSize="24" fontFamily="monospace" style={{ textShadow: '0 0 10px #00ffff' }}>{loadingProgress}%</text>
        </svg>
      )}
    </>
  );
}