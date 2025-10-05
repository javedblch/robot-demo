import { useRef, useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

export default function RobotV2(props) {
  // Завантажуємо GLB-модель робота
  const gltf = useLoader(GLTFLoader, "/models/robot/Robot 21.05.glb");
  const group = useRef();

  // Витягуємо всі mesh-об'єкти з моделі (можна кастомізувати)
  const meshes = useMemo(() => {
    const arr = [];
    gltf.scene.traverse((child) => {
      if (child.isMesh) arr.push(child);
    });
    return arr;
  }, [gltf]);

  return (
    <group ref={group} position={[0, 0, 0]} {...props}>
      {meshes.map((mesh, i) => (
        <primitive object={mesh} key={i} />
      ))}
    </group>
  );
}
