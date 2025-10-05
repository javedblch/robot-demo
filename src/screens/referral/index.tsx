"use client";
export * from "./01-hero";
export * from "./02-how-it-works";
export * from "./03-what";
export * from "./04-faq";

import { Screens } from "screens";
import { Suspense, useState, useEffect } from "react";
import clsx from "clsx";
import { Canvas } from "@react-three/fiber";
import styleScene from "@/shared/components/ThreeScene/style.module.scss";
import NebulaV2 from "@/shared/components/ThreeScene/Nebula/v2";
import MovingLightV2 from "@/shared/components/ThreeScene/MovingLight/v2";
import CursorTrail from "@/shared/components/ThreeScene/CursorTrail";
import { useResponsiveFov } from "@/hooks/use-responsive-fov";

export const Referral = () => {
  const fov = useResponsiveFov();
  const [animated, setAnimated] = useState(false);

  const ambient = {
    color: "#5500aa",
    intensity: 50,
  };

  useEffect(() => {
    setTimeout(() => {
      setAnimated(true);
    }, 1000);
  }, []);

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
          <NebulaV2
            enableMouse={true}
            enableSway={false}
            triggerExplosion={animated}
          />
        </Suspense>
        <CursorTrail />
      </Canvas>
      <Screens.Home.Hero isLittle title="Referral" />
      <Screens.Referral.Hero />
      <Screens.Referral.How />
      <Screens.Referral.What />
      <Screens.Referral.Faq />
    </main>
  );
};
