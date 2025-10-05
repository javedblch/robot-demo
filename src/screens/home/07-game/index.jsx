"use client";
import clsx from "clsx";
import { Suspense, useState, useRef } from "react";
import styles from "./index.module.scss";
import { Canvas } from "@react-three/fiber";
import MovingLightV2 from "shared/components/ThreeScene/MovingLight/v2";
import NebulaV2 from "shared/components/ThreeScene/Nebula/v2";
import CursorTrail from "@/shared/components/ThreeScene/CursorTrail";
import { useResponsiveFov } from "@/hooks/use-responsive-fov";
import { useOnVisiblePercentage } from "@/hooks/use-on-visible-percentage";
import { RobotGame } from "../../../shared/components/ThreeScene/RobotGame";
import Particle from "@/hooks/Particle";

export const Game = ({ onButtonClick = function () {} }) => {
  const [triggerExplosion, setTriggerExplosion] = useState(false);
  const [triggerAssemble, setTriggerAssemble] = useState(false);
  const [isButtonHidden, setIsButtonHidden] = useState(false);
  const gameRef = useRef();
  const robotRef = useRef();

  const ambient = {
    // color: "#5500aa",
    // intensity: 50,
    color: "#8c8c8c",
    color2: "#fff",
    intensity: 0.9,
  };
  const fov = useResponsiveFov();
  useOnVisiblePercentage(
    gameRef,
    () => {
      console.log("Game section is visible");
      // setTriggerAssemble(true);
      // setTriggerExplosion(false);
    },
    0.6,
    // () => {
    //   console.log("Game section is hidden");
    //   setTriggerExplosion(true);
    //   setTriggerAssemble(false);
    // },
    0.1,
  );
  return (
    <section className={clsx(styles.Game, "three-shake")}>
      <Canvas
        camera={{ position: [0, 0, 40], fov }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          pointerEvents: "none",
          zIndex: 0,
        }}
        gl={{ alpha: true }}
      >
        <ambientLight color={ambient.color} intensity={ambient.intensity} />
        <directionalLight
          color={ambient.color}
          intensity={30}
          position={[0, -1, 10]}
        />
      </Canvas>
      <Canvas
        camera={{ position: [0, 0, 40], fov }}
        style={{
          height: "100vh",
          width: "100vw",
          position: "relative",
          top: 0,
          left: 0,
          zIndex: -1,
        }}
        ref={gameRef}
      >
        <ambientLight color={ambient.color} intensity={ambient.intensity} />
        {/* <directionalLight color={ambient.color2} intensity={3} position={[0,0,50]} /> */}
        {/* <directionalLight color={ambient.color2} intensity={3} position={[0,0,2]} /> */}
        <pointLight position={[20, 0, 35]} intensity={2900} color="white" />
        <pointLight position={[-20, 0, 35]} intensity={2900} color="white" />
        <MovingLightV2 radius={50} intensity={500} distance={80} speed={0.15} />
        <RobotGame ref={robotRef} scale={4.8} position={[0, -1, 0]} />

        {/* <Suspense fallback={null}>
          
          <directionalLight position={[5, 10, 5]} intensity={1} />
          <NebulaV2
            triggerExplosion={triggerExplosion}
            triggerAssemble={triggerAssemble}
            enableMouse={true}
            enableSway={false}
            explosionDuration={1}
            onExplosionStart={() => {}}
            onExplosionEnd={() => {}}
            hideNegativeZCount={4400}
            floatingCount={0}
            defaultState="exploding"
          />
        </Suspense> */}

        <CursorTrail />
      </Canvas>

      <Canvas
        camera={{ position: [0, 0, 40], fov }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          pointerEvents: "none",
          zIndex: -2,
        }}
        gl={{ alpha: true }}
      >
        <ambientLight color={ambient.color} intensity={ambient.intensity} />
        <directionalLight
          color={ambient.color}
          intensity={30}
          position={[0, -1, 10]}
        />
        <MovingLightV2 />
        <Suspense fallback={null}>
          <NebulaV2
            triggerExplosion={triggerExplosion}
            enableMouse={true}
            floatingCount={2000}
            enableSway={false}
            onExplosionStart={() => setTriggerExplosion(false)}
            onExplosionEnd={() => setTriggerAssemble(false)}
          ></NebulaV2>
        </Suspense>
        <Particle />
      </Canvas>
      <button
        className={clsx(styles.button, isButtonHidden && styles.hidden)}
        onClick={() => {
          if (onButtonClick) setIsButtonHidden(true);
          setTriggerExplosion(true);
          setTriggerAssemble(false);
          onButtonClick();

          robotRef.current?.animatePositions(
            {
              robot: [0, -0.3, -1.1],
              circle: [0.05, -0.3, 5.9],
              cube: [0, -0.8, 5.2],
              mountains: [0, -14, 0],
            },
            2.5,
          );
          //               robotRef.current?.animateRotation({
          //   mountains: [5, 0, 0],
          // }, 14.5);

          robotRef.current?.playAllAnimations();
        }}
      >
        Click <br /> here
      </button>
    </section>
  );
};
