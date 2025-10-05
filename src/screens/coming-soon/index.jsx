"use client";
import { Screens } from "screens";
import { Suspense, useState, useEffect } from "react";
import clsx from "clsx";
import { Canvas } from "@react-three/fiber";
import styleScene from "@/shared/components/ThreeScene/style.module.scss";
import NebulaV2 from "@/shared/components/ThreeScene/Nebula/v2";
import MovingLightV2 from "@/shared/components/ThreeScene/MovingLight/v2";
import CursorTrail from "@/shared/components/ThreeScene/CursorTrail";
import { useResponsiveFov } from "@/hooks/use-responsive-fov";

export function Coming() {
  const fov = useResponsiveFov();
  const [start, setStart] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      setStart(true);
    }, 2000);
  }, []);

  const ambient = {
    color: "#5500aa",
    intensity: 50,
  };

  return (
    <main className="page">
      <Canvas
        camera={{ position: [0, 0, 40], fov }}
        className={clsx(styleScene.scene)}
      >
        <ambientLight color={ambient.color} intensity={ambient.intensity} />
        <MovingLightV2 />
        <Suspense fallback={null}>
          <directionalLight position={[5, 10, 5]} intensity={1} />
          <NebulaV2 triggerAssemble={start} defaultState="exploding" />
        </Suspense>
        <CursorTrail />
      </Canvas>
      <Screens.Home.Hero description="Lorem Ipsum is simply dummy text of the printing and typesetting industry Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book." isLittle isComing title="COMING SOON" />
    </main>
  );
}
