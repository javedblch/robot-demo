"use client";
import { Canvas } from "@react-three/fiber";
import { Suspense, useState, useRef } from "react";
import { Leva } from "leva";
import NebulaV2 from "./Nebula/v2";
import { Robot } from "./Robot";
import style from "./style.module.scss";
import CursorTrail from "./CursorTrail";
import clsx from "clsx";
import MovingLightV2 from "./MovingLight/v2";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import scrollManager from "utils/scrollManager";
import {
  useMovingLightControls,
  setRobot,
  useNebulaControls,
  useAmbientControls,
  useResponsiveFov,
  lights,
  calculateFlexibleTrajectory,
} from "./utils";
gsap.registerPlugin(ScrollTrigger);

export function ThreeScene() {
  const fov = useResponsiveFov();
  const mainLayer = 0;
  const movingLight = useMovingLightControls();
  const nebula = useNebulaControls();
  const { ambientColor, ambientIntensity } = useAmbientControls();
  const [triggerExplosion, setTriggerExplosion] = useState(false);
  const sceneRef = useRef();
  const robotIsStart = useRef(false);
  const robotRef = useRef();
  const [robotReady, setRobotReady] = useState(false);

  useGSAP(() => {
    if (!robotReady) return;

    const robot = robotRef.current.robot;
    const startPos = { x: 0, y: 0, z: 17 };

    const flightData1 = { progress: 0 };
    const flightData2 = { progress: 0 };
    const flightData3 = { progress: 0 };
    const flightData4 = { progress: 0 };

    const tl = gsap.timeline({
      defaults: {
        ease: "sine.inOut",
        duration: 1,
      },
      scrollTrigger: {
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        scrub: 2,
      },
    });

    tl.to(
      {},
      {
        duration: 1,
        onStart: () => {
          if (robotIsStart.current || !robotRef.current) return;
          scrollManager.freezeScroll();
          setTriggerExplosion(true);

          robotIsStart.current = true;

          robotRef.current?.toNormal(() => {
            robotRef.current?.toggleAnimation("Armature.002Action", () => {
              gsap
                .timeline({
                  duration: 1,
                  ease: "sine.inOut",
                  onComplete: () => {
                    scrollManager.unfreezeScroll();
                  },
                })
                .to(
                  robotRef.current.robot.position,
                  {
                    z: 17,
                  },
                  0,
                )
                .to(
                  robotRef.current.robot.rotation,
                  {
                    x: 0.15,
                  },
                  0,
                )
                .to(
                  robotRef.current.robot.rotation,
                  {
                    x: 0,
                  },
                  1,
                );
            });
          });
        },
      },
      0,
    )

      .to(
        flightData1,
        {
          progress: 1,
          duration: 3,
          ease: "power2.inOut",
          onUpdate: () => {
            if (!robot) return;

            const { progress } = flightData1;

            const controlPoints = [
              { x: 0, y: 0, z: 0 },
              { x: 35, y: 8, z: 0 },
              { x: 35 / 2, y: -20, z: 0 },
              { x: -20, y: -6, z: 0 },
            ];

            const rotationPoints = [
              { x: 0, y: 0, z: 0 },
              { x: Math.PI, y: Math.PI / 2, z: 0 },
              { x: Math.PI / 2, y: -Math.PI / 2, z: Math.PI / 2 },
              { x: 0, y: Math.PI / 4, z: 0 },
            ];

            const scalePoints = [1, 0.6, 0.8, 1];

            const trajectoryData = calculateFlexibleTrajectory({
              progress,
              startPos,
              controlPoints,
              rotationPoints,
              scalePoints,
            });

            setRobot({
              robot,
              trajectoryData,
            });
          },
        },
        1,
      )

      .to(
        flightData2,
        {
          progress: 1,
          duration: 1,
          ease: "power2.inOut",
          onUpdate: () => {
            if (!robot) return;

            const { progress } = flightData2;

            const controlPoints = [
              { x: -20, y: -6, z: 0 },
              { x: -20, y: -8, z: 0 },
              { x: -20, y: -8, z: 0 },
              { x: -120, y: -8, z: 0 },
            ];

            const rotationPoints = [
              { x: 0, y: Math.PI / 4, z: 0 },
              { x: Math.PI / 2, y: -Math.PI / 4, z: Math.PI / 2 },
              { x: (Math.PI / 4) * 3, y: -Math.PI / 4, z: Math.PI / 2 },
              { x: (Math.PI / 4) * 3, y: -Math.PI / 4, z: Math.PI / 2 },
            ];

            const scalePoints = [1, 1, 1, 1];

            const trajectoryData = calculateFlexibleTrajectory({
              progress,
              startPos,
              controlPoints,
              rotationPoints,
              scalePoints,
            });

            setRobot({
              robot,
              trajectoryData,
            });
          },
        },
        4,
      )

      .to(
        flightData3,
        {
          progress: 1,
          duration: 1,
          ease: "power2.inOut",
          onUpdate: () => {
            if (!robot) return;

            const { progress } = flightData3;

            const controlPoints = [
              { x: 120, y: -8, z: 0 },
              { x: 20, y: -4, z: 0 },
              { x: 20, y: -4, z: 0 },
              { x: 20, y: -4, z: 0 },
            ];

            const rotationPoints = [
              { x: Math.PI / 2, y: 0, z: Math.PI / 2 },
              { x: Math.PI / 2, y: 0, z: Math.PI / 2 },
              { x: Math.PI / 2, y: 0, z: Math.PI / 2 },
              { x: 0, y: -Math.PI / 4, z: 0 },
            ];

            const scalePoints = [1, 1, 1, 1];

            const trajectoryData = calculateFlexibleTrajectory({
              progress,
              startPos,
              controlPoints,
              rotationPoints,
              scalePoints,
            });

            setRobot({
              robot,
              trajectoryData,
            });
          },
        },
        5,
      )

      .to(
        flightData4,
        {
          progress: 1,
          duration: 2,
          ease: "power1.inOut",
          onUpdate: () => {
            if (!robot) return;

            const { progress } = flightData4;

            // Контрольные точки для траектории сальто влево и вверх
            const controlPoints = [
              { x: 20, y: -4, z: 0 }, // Старт
              { x: 10, y: 5, z: 0 }, // Начало подъема
              { x: 0, y: 15, z: 0 }, // Верх петли (слева)
              { x: 10, y: -5, z: 0 }, // Продолжение петли
              { x: 20, y: -15, z: 0 }, // Выход из петли
              { x: 20, y: 60, z: 0 }, // Финальный подъем
            ];

            // Контрольные точки поворота для полного сальто (360° вокруг оси Z)
            const rotationPoints = [
              { x: 0, y: -Math.PI / 4, z: 0 }, // Начальный поворот
              { x: 0, y: -Math.PI / 6, z: Math.PI / 2 }, // Четверть оборота
              { x: 0, y: 0, z: Math.PI }, // Половина оборота (вверх ногами)
              { x: 0, y: Math.PI / 6, z: Math.PI * 1.5 }, // Три четверти оборота
              { x: 0, y: Math.PI / 4, z: Math.PI * 2 }, // Полный оборот
              { x: 0, y: 0, z: Math.PI * 2 }, // Стабилизация
            ];

            // Масштаб остается постоянным
            const scalePoints = [1, 1, 1, 0.9, 0.7, 0.5];

            const trajectoryData = calculateFlexibleTrajectory({
              progress,
              startPos,
              controlPoints,
              rotationPoints,
              scalePoints,
            });

            setRobot({
              robot,
              trajectoryData,
            });
          },
        },
        6,
      )

      .to(
        {},
        {
          duration: 1,
        },
        20,
      );
  }, [robotReady]);

  return (
    fov && (
      <div className={style.blockNebula} ref={sceneRef}>
        <Leva collapsed={true} hidden={true} />
        <Canvas
          camera={{ position: [0, 0, 40], fov }}
          className={clsx("three-shake", style.scene)}
          onCreated={({ camera }) => {
            camera.layers.enable(0);
            camera.layers.enable(1);
          }}
        >
          <ambientLight
            layers={mainLayer}
            color={ambientColor}
            intensity={ambientIntensity}
          />
          <MovingLightV2 layers={mainLayer} {...movingLight} />
          <Suspense fallback={null}>
            <Robot
              ref={robotRef}
              scale={30}
              position={[0, 0, 0]}
              showNormal={true}
              showHolographic={true}
              onReady={() => {
                setRobotReady(true);
              }}
            />
            {lights.map((pos, i) => (
              <directionalLight
                key={i}
                layers={mainLayer}
                position={pos}
                intensity={1}
                color={"#fff"}
              />
            ))}
            <NebulaV2
              {...nebula}
              layers={mainLayer}
              triggerExplosion={triggerExplosion}
              defaultState="normal"
            />
          </Suspense>
          <CursorTrail />
        </Canvas>
      </div>
    )
  );
}
