"use client";
import { Suspense, useState, useRef } from "react";
import clsx from "clsx";
import { Canvas } from "@react-three/fiber";
import styles from "./index.module.scss";
import styleScene from "@/shared/components/ThreeScene/style.module.scss";
import NebulaV2 from "@/shared/components/ThreeScene/Nebula/v2";
import MovingLightV2 from "@/shared/components/ThreeScene/MovingLight/v2";
import CursorTrail from "@/shared/components/ThreeScene/CursorTrail";
import { useResponsiveFov } from "@/hooks/use-responsive-fov";
import { Hero } from "@/screens/home/01-hero";
import styleNebula from "@/shared/components/ThreeScene/style.module.scss";
import { dataOurProgress } from "@/data/dataLists";
import { useDoubleScrollDirection } from "@/hooks/use-double-scroll-direction";
import { useOnVisiblePercentage } from "@/hooks/use-on-visible-percentage";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export function OurProgress() {
  const fov = useResponsiveFov();
  const [triggerExplosion, setTriggerExplosion] = useState(false);
  const [triggerAssemble, setTriggerAssemble] = useState(true);

  const ambient = {
    color: "#5500aa",
    intensity: 50,
  };

  const sceneRef = useRef();

  useOnVisiblePercentage(
    sceneRef,
    () => {
      console.log("Game section is visible");
      setTriggerExplosion(false);
      setTriggerAssemble(true);
    },
    0.1,
  );

  useDoubleScrollDirection({
    onDoubleScroll: (dir) => {
      if (dir === "down") {
        setTriggerExplosion(true);
        setTriggerAssemble(false);
      }
    },
    className: styles.OurProgress,
    timeout: 1000,
    minInterval: 100,
    longScrollDistance: 250,
  });

  useGSAP(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power2.out",
        duration: 3,
      },
      scrollTrigger: {
        trigger: `.${styles.History}`,
        start: "top top",
        end: "bottom bottom",
        toggleActions: "play none none none",
      },
    });

    tl.from(`.${styles.Item}`, { yPercent: 100, opacity: 0, stagger: 0.25 }, 0);
  }, []);

  return (
    <>
      <section className={clsx(styleNebula.blockNebula)} ref={sceneRef}>
        <Canvas
          camera={{ position: [0, 0, 40], fov }}
          className={clsx(styleScene.scene)}
        >
          <ambientLight color={ambient.color} intensity={ambient.intensity} />
          <MovingLightV2 />
          <Suspense fallback={null}>
            <directionalLight position={[5, 10, 5]} intensity={1} />
            <NebulaV2
              triggerExplosion={triggerExplosion}
              triggerAssemble={triggerAssemble}
              defaultState="exploding"
            />
          </Suspense>
          <CursorTrail />
        </Canvas>
      </section>
      <Hero
        title="our progress"
        description="Lorem Ipsum is simply dummy text of the printing and typesetting industry Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book."
      />
      <section className={styles.History}>
        {dataOurProgress.map((item) => (
          <div key={item.id} className={styles.Item} style={{ ...item.style }}>
            <div className={styles.Title}>{item.title}</div>
            <div className={styles.Description}>{item.description}</div>
          </div>
        ))}
      </section>
    </>
  );
}
