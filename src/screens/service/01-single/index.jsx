"use client";
import { Suspense, useState, useEffect } from "react";
import clsx from "clsx";
import { Canvas } from "@react-three/fiber";
import styles from "./index.module.scss";
import styleScene from "@/shared/components/ThreeScene/style.module.scss";
import NebulaV2 from "@/shared/components/ThreeScene/Nebula/v2";
import MovingLightV2 from "@/shared/components/ThreeScene/MovingLight/v2";
import CursorTrail from "@/shared/components/ThreeScene/CursorTrail";
import { useResponsiveFov } from "@/hooks/use-responsive-fov";
import { Paragraph } from "shared/components/Paragraph";
import { gsap } from "gsap";
import { Blur } from "shared/components/blur";
import { CursorParticlesImage } from "@/screens/project/01-single/ui/CursorParticlesImage";
import { dataTexts } from "./data/dataTexts";
import { BigLink } from "../../project/01-single/ui/BigLink";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export function Single({ service, nextService }) {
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

  const startAnimation = () => {
    const blurElements = document.querySelectorAll(`.${styles.Single} .blur`);
    if (blurElements.length === 0) return;

    blurElements?.forEach((element, index) => {
      const xRange = 15 + Math.random() * 40;
      const yRange = 10 + Math.random() * 30;
      const duration = 3 + Math.random() * 2;
      const delay = index * 0.5;

      gsap.fromTo(
        element,
        {
          "--x": "0px",
          "--y": "0px",
          "--opacity": "1",
          x: 0,
          y: 0,
        },
        {
          "--x": `${-xRange}px`,
          "--y": `${-yRange}px`,
          x: `${-xRange / 6}px`,
          y: `${-yRange / 6}px`,
          "--opacity": "0",
          duration: duration,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          delay: delay,
        },
      );

      gsap.to(element, {
        "--y": `${yRange}px`,
        duration: duration * 0.7,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        delay: delay + duration * 0.3,
      });
    });
  };

  useEffect(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power2.out",
        duration: 1,
      },
      scrollTrigger: {
        trigger: `.${styles.Single}`,
        start: "top top",
        end: "bottom bottom",
      },
    });

    tl.fromTo(
      `.${styles.Single} .blur`,
      { opacity: 0, stagger: 0.25 },
      { x: 0, y: 0, opacity: 1, stagger: 0.25 },
      0,
    ).fromTo(
      `.${styles.Text}`,
      { y: 100, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.25, onComplete: startAnimation },
      0,
    );

    const tl2 = gsap.timeline({
      defaults: {
        ease: "power2.out",
        duration: 1,
        stagger: {
          amount: 0.25,
          from: "center",
        },
      },
      scrollTrigger: {
        trigger: `.link-next`,
        start: "top center",
      },
    });

    tl2.fromTo(
      `.link-next .char`,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1 },
      0,
    );
  }, []);

  return (
    <section className={clsx(styles.Single)}>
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
      <div className={clsx(styles.Content)}>
        <Blur className={styles.image}>
          <CursorParticlesImage src={service.image} alt={service.mainText} />
        </Blur>
        <Paragraph
          includeChars={false}
          text={
            "At Platformz, we offer an all-encompassing 3D and 3D animation service suite designed to bring even the most complex ideas to life. We specialize in crafting realistic animations and visuals that are crucial for commercials, videos, marketing campaigns, and online web presentations. Whether you're looking for detailed product animations, character rigging for motion, or seamless physics-driven effects, we leverage the industry's most advanced tools to make it happen."
          }
        ></Paragraph>
        {(() => {
          let globalIndex = 0;
          return dataTexts.map((array, indexBig) => {
            return (
              <div className={clsx(styles.Section)} key={indexBig}>
                {array.map(({ text, title }, indexMini) => {
                  const currentIndex = globalIndex++;
                  const isEven = currentIndex % 2 !== 0;
                  return (
                    <div
                      key={indexMini}
                      className={clsx(styles.Wrapper, isEven && styles.isEven)}
                    >
                      <div className={clsx(styles.Text)}>
                        <h2>{title}</h2>
                        <Paragraph includeChars={false} text={text} />
                      </div>
                      <Blur className={clsx(styles.blur)} />
                    </div>
                  );
                })}
                {indexBig < dataTexts.length - 1 && (
                  <div className={clsx(styles.Grid)}>
                    <Blur className={clsx(styles.blur)} />
                    <Blur className={clsx(styles.blur)} />
                    <Blur className={clsx(styles.blur)} />
                  </div>
                )}
              </div>
            );
          });
        })()}
        <BigLink href={nextService.link} text="next" />
      </div>
    </section>
  );
}
