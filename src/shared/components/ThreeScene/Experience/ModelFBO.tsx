import { useFBO, useTexture } from "@react-three/drei";
import { useThree, useFrame, createPortal } from "@react-three/fiber";
import { useRef, useEffect, useMemo } from "react";
import { Mesh, Scene, PerspectiveCamera, Color, ShaderMaterial } from "three";
import Model from "./Model";

type ModelFBOProps = {
  src: string;
  zoom?: number;
  opacity?: number;
};

export default function ModelFBO({
  src,
  zoom = 0.01,
  opacity = 1,
}: ModelFBOProps) {
  const { gl } = useThree();
  const fov = 50;
  const { texture } = useTexture({ texture: src });
  const { image } = texture;
  const aspect = image.width / image.height;
  const fbo = useFBO(image.width, image.height, { samples: 4 });
  const virtualCam = useRef(new PerspectiveCamera(fov, aspect, 0.1, 3000));
  const virtualScene = useRef(new Scene());
  const modelRef = useRef<Mesh>(null);
  const shaderRef = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      color1: { value: new Color("#012952") },
      color2: { value: new Color("#66D6FF") },
      alpha1: { value: 0.8 },
      alpha2: { value: 0.0 },
    }),
    [],
  );

  // Додаємо модель у віртуальну сцену один раз
  useEffect(() => {
    if (modelRef.current) {
      virtualScene.current.add(modelRef.current);
    }

    // Позиціонуємо камеру для FBO
    virtualCam.current.position.set(0, 0, 900); // 900
    // virtualScene.current.background = new Color("#012952");

    virtualCam.current.lookAt(0, 0, 0);

    return () => {
      if (modelRef.current) {
        virtualScene.current.remove(modelRef.current);
      }
    };
  }, [zoom]);

  // Рендеримо у FBO на кожному кадрі
  useFrame(() => {
    gl.setRenderTarget(fbo);
    gl.render(virtualScene.current, virtualCam.current);
    gl.setRenderTarget(null);
  });

  useEffect(() => {
    if (shaderRef.current) {
      uniforms.alpha1.value = Math.min(0.8, opacity);
      shaderRef.current.needsUpdate = true;
    }
  }, [opacity, uniforms]);

  // Відображаємо FBO як текстуру на площині у основній сцені
  return (
    <>
      {createPortal(<Model src={src} />, virtualScene.current)}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[image.width * zoom, image.height * zoom]} />
        <shaderMaterial
          ref={shaderRef}
          transparent
          uniforms={uniforms}
          vertexShader={`
                    varying vec2 vUv;
                    void main() {
                        vUv = uv;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
                    }
                    `}
          fragmentShader={`
                    uniform vec3 color1;
                    uniform vec3 color2;
                    uniform float alpha1;
                    uniform float alpha2;
                    varying vec2 vUv;
                    void main() {
                        float t = (vUv.x + vUv.y) / 2.0; // діагональний градієнт
                        vec3 color = mix(color1, color2, t);
                        float alpha = mix(alpha1, alpha2, t);
                        gl_FragColor = vec4(color, alpha);
                    }
                    `}
        />
      </mesh>
      <mesh scale={[1, 1, 1]}>
        <planeGeometry args={[image.width * zoom, image.height * zoom]} />

        <meshBasicMaterial map={fbo.texture} opacity={opacity} transparent />
      </mesh>
    </>
  );
}
