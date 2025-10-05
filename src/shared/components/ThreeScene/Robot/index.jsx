import { useLoader, useFrame } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import {
  useMemo,
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
} from "react";
import { HolographicMaterial } from "./HolographicMaterial";
import * as THREE from "three";
import gsap from "gsap";

export const Robot = forwardRef((props, ref) => {
  const robotRef = useRef();
  const holographicGroupRef = useRef();
  const normalGroupRef = useRef();
  const insideRef = useRef();
  const mixerRef = useRef();
  const clockRef = useRef(new THREE.Clock());
  const actionsRef = useRef({});
  const animationRef = useRef(null);
  const robotGltf = useLoader(GLTFLoader, "/models/robot/Robot animation.glb");

  const { sceneObjects, normalScene } = useMemo(() => {
    const normalScene = robotGltf.scene;

    const box = new THREE.Box3().setFromObject(normalScene);
    const center = box.getCenter(new THREE.Vector3());
    const offset = {
      x: -center.x,
      y: -box.min.y,
      z: -center.z,
    };

    normalScene.position.set(offset.x, offset.y, offset.z);

    const objects = [];

    normalScene.traverse((child) => {
      if (child.isMesh) {
        objects.push({
          geometry: child.geometry.clone(),
          material: child.material.clone(),
          skeleton: child.skeleton.clone(),
          position: child.position.clone(),
          rotation: child.rotation.clone(),
          scale: child.scale.clone(),
          matrixWorld: child.matrixWorld.clone(),
        });
        child.material.transparent = true;
        child.material.opacity = 0;
      }
    });

    return {
      sceneObjects: objects,
      normalScene: normalScene,
    };
  }, [robotGltf]);

  useImperativeHandle(
    ref,
    () => ({
      robot: robotRef.current,

      toggleAnimation: (animationName, onComplete) => {
        if (!mixerRef.current) return;

        const action = actionsRef.current[animationName];
        if (action) {
          if (action.isRunning() && !action.paused) {
            action.paused = true;
          } else if (action.paused) {
            action.paused = false;
          } else {
            action.reset();
            action.setLoop(THREE.LoopOnce);
            action.play();

            if (onComplete) {
              const onFinished = (event) => {
                if (event.action === action) {
                  onComplete();
                  mixerRef.current.removeEventListener("finished", onFinished);
                }
              };
              mixerRef.current.addEventListener("finished", onFinished);
            }
          }
        }
      },

      toNormal: (onComplete) => {
        const transitionProgress = { value: 0 };

        gsap.to(transitionProgress, {
          value: 1,
          duration: 3,
          ease: "power1.inOut",
          onComplete: () => {
            // resolve();
            onComplete?.();
            normalGroupRef.current?.traverse((child, i) => {
              if (child.isMesh) {
                child.material.transparent = false;
              }
            });
          },
          onUpdate: () => {
            const opacity = transitionProgress.value;
            holographicGroupRef.current?.children?.forEach((child) => {
              child.material.opacity = 1 - opacity;
            });
            normalGroupRef.current?.traverse((child, i) => {
              if (child.isMesh) {
                child.material.transparent = true;
                child.material.opacity = opacity;
              }
            });
          },
        });
      },
    }),
    [],
  );

  useEffect(() => {
    if (robotGltf.animations && robotGltf.animations.length > 0) {
      mixerRef.current = new THREE.AnimationMixer(normalScene);
      robotGltf.animations.forEach((clip) => {
        const clonedClip = clip.clone();
        const action = mixerRef.current.clipAction(clonedClip);
        actionsRef.current[clip.name] = action;
      });

      if (props.autoPlay && robotGltf.animations.length > 0) {
        const firstAnimation = robotGltf.animations[0];
        const action = actionsRef.current[firstAnimation.name];
        action.play();
        action.setLoop(THREE.LoopRepeat);
      }

      if (props.onReady) {
        props.onReady();
      }
    }

    return () => {
      if (mixerRef.current) {
        mixerRef.current.stopAllAction();
        mixerRef.current = null;
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      actionsRef.current = {};
    };
  }, [robotGltf, normalScene, props.autoPlay, props.onReady]);

  useFrame(() => {
    if (mixerRef.current) {
      const delta = clockRef.current.getDelta();
      mixerRef.current.update(delta);
    }
  });

  useEffect(() => {
    // Функция для создания случайной анимации
    const createRandomFloat = () => {
      // Случайные направления и амплитуды
      const randomX = (Math.random() - 0.5) * 1.5;
      const randomY = (Math.random() - 0.5) * 2;
      const randomZ = (Math.random() - 0.5) * 1;

      const randomRotX = (Math.random() - 0.5) * 0.1;
      const randomRotY = (Math.random() - 0.5) * 0.15;
      const randomRotZ = (Math.random() - 0.5) * 0.08;

      const randomDuration = 2 + Math.random() * 3; // От 2 до 5 секунд

      gsap.to(insideRef.current.position, {
        x: `+=${randomX}`,
        y: `+=${randomY}`,
        z: `+=${randomZ}`,
        duration: randomDuration,
        ease: "sine.inOut",
        yoyo: true,
        repeat: 1,
        onComplete: createRandomFloat, // Рекурсивно создаем новое движение
      });

      gsap.to(insideRef.current.rotation, {
        x: `+=${randomRotX}`,
        y: `+=${randomRotY}`,
        z: `+=${randomRotZ}`,
        duration: randomDuration * 0.8,
        ease: "power1.inOut",
        yoyo: true,
        repeat: 1,
      });
    };

    // Базовое парение
    gsap.to(insideRef.current.position, {
      y: "+=0.8",
      duration: 4,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });

    // Запускаем случайные движения
    createRandomFloat();

    return () => {
      gsap.killTweensOf(insideRef.current?.position);
      gsap.killTweensOf(insideRef.current?.rotation);
    };
  }, []);

  return (
    <group ref={robotRef} position={props.position} rotation={props.rotation}>
      <group ref={insideRef}>
        <group
          position={[0, -props.scale / 2, props.scale / 4]}
          scale={props.scale}
          ref={holographicGroupRef}
        >
          {sceneObjects.map((obj, i) => (
            <mesh
              key={`holo-${i}`}
              geometry={obj.geometry}
              position={obj.position}
              rotation={obj.rotation}
              scale={obj.scale}
              skeleton={obj.skeleton}
              matrixWorld={obj.matrixWorld}
            >
              <HolographicMaterial
                hologramColor={props.hologramColor || "#51a4de"}
                hologramOpacity={1}
                scanlineSize={8}
                signalSpeed={0.5}
              />
            </mesh>
          ))}
        </group>
        <group
          position={[0, -props.scale / 2, props.scale / 4]}
          scale={props.scale}
          ref={normalGroupRef}
        >
          <primitive object={normalScene} />
        </group>
      </group>
    </group>
  );
});

Robot.displayName = "Robot";
