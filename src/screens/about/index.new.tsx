/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, {
  Suspense,
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";
import clsx from "clsx";
import { Canvas } from "@react-three/fiber";

import styles from "./index.module.scss";
import styleProjects from "@/screens/projects/index.module.scss";
import styleScene from "@/shared/components/ThreeScene/style.module.scss";
import NebulaV2 from "@/shared/components/ThreeScene/Nebula/v2";
import MovingLightV2 from "@/shared/components/ThreeScene/MovingLight/v2";
import CursorTrail from "@/shared/components/ThreeScene/CursorTrail";
import { useResponsiveFov } from "@/hooks/use-responsive-fov";
import { useFadeInByClass } from "@/hooks/use-fade-in-by-class";
import stylesHeader from "@/widgets/header/index.module.scss";
import stylesFooter from "@/widgets/footer/index.module.scss";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import {
  ScrollDirection,
  useDoubleScrollDirection,
} from "@/hooks/use-double-scroll-direction";
import { BoardWithOpacity } from "@/shared/components/ThreeScene/BoardWithOpacity";
// import { PersonWithOpacity } from "@/shared/components/ThreeScene/PersonWithOpacity";
import AnimateFromScroll from "@/shared/components/ThreeScene/AnimateFromScroll";
import {
  dataBoards,
  // dataPersons,
  dataMixed,
} from "@/data/dataLists";
import { renderComponent, FlexibleComponent } from "@/utils/renderComponents";
import { dataBoardsAll } from "./animation";

// Імпортуємо всю логіку анімації
import {
  allSteps,
  getCurrentGroup,
  animationGroups,
  type GroupName,
} from "./animation";

gsap.registerPlugin(ScrollTrigger);

const ambient = {
  color: "#5500aa",
  intensity: 50,
};

export function About() {
  const fov = useResponsiveFov();
  const [animated, setAnimated] = useState(false);
  const [animateFinished, setAnimateFinished] = useState(false);
  const [triggerExplosion, setTriggerExplosion] = useState(false);
  const [hideProjects, setHideProjects] = useState(false);
  const [scrollDirection, setScrollDirection] = useState<"up" | "down">("down");
  const [currentGroup, setCurrentGroup] = useState<GroupName>("dataBoards");
  const h1Ref = useRef(null);

  useFadeInByClass([stylesHeader.Header, stylesFooter.Footer], animateFinished);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const timer = setTimeout(() => {
      setTriggerExplosion(true);
      setTimeout(() => setTriggerExplosion(false), 100); // скидаємо флаг
    }, 1000);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, []);

  useDoubleScrollDirection({
    onDoubleScroll: (dir) => {
      if (dir === "down") {
        if (!hideProjects) {
          // setHideProjects(true);
        }
      }
    },
    onScroll: (deltaY: number, direction: ScrollDirection | null) => {
      if (direction) setScrollDirection(direction);
    },
    className: styles.About, // Контейнер для скроллу
    timeout: 1500,
    minInterval: 100,
    longScrollDistance: 300,
  });

  const handleStepStart = useCallback(
    (stepIndex: number) => {
      const group = getCurrentGroup(stepIndex);

      if (group !== currentGroup) {
        setCurrentGroup(group);
      }

      console.log(`Step ${stepIndex} started, direction: ${scrollDirection}`);

      if (stepIndex === 2) {
        if (scrollDirection === "down") {
          setHideProjects(true);
        }
      }

      if (stepIndex <= 2) {
        if (scrollDirection === "up") {
          setHideProjects(false);
        }
      }
    },
    [currentGroup, scrollDirection],
  );

  const handleStepEnd = useCallback(
    (stepIndex: number, direction: "up" | "down") => {
      console.log(`Step ${stepIndex} ended, direction: ${direction}`);
      // if (direction === "down" && stepIndex === 2) {
      //     setHideProjects(true);
      // }
    },
    [],
  );

  const handleAnimationStart = useCallback(() => {
    console.log(`🎬 Загальна анімація почалась`, scrollDirection);
    if (scrollDirection === "up") {
      document.body.style.overflow = "hidden";
      // setHideProjects(false);
    }
  }, [scrollDirection]);

  const handleAnimationEnd = useCallback(() => {
    console.log(`🏁 Загальна анімація закінчилась`);
    const timer = setTimeout(() => {
      document.body.style.overflow = "";
    }, 2500);
    return () => {
      clearTimeout(timer);
    };
  }, []);

  const renderAnimationItems = useCallback(
    (opacity: number, activeGroup?: number | string) => {
      // Рендеримо всі групи одразу, але плоско (без групування)
      const allElements: React.ReactNode[] = [];

      // Проходимо по всім групам і рендеримо їх елементи
      animationGroups.forEach((animationGroup, groupIndex) => {
        // Перевіряємо тип даних у групі для правильного рендерингу
        if (
          animationGroup.data === dataBoards ||
          animationGroup.data === dataBoardsAll
        ) {
          // Рендеримо як Board компоненти
          const groupElements = animationGroup.data.map((board, index) => (
            <BoardWithOpacity
              key={`${animationGroup.name}-${index}`}
              {...board}
              idx={index}
              isActive={Boolean(board.isActive)}
              mainText={String(board.mainText || "")}
            />
          ));
          allElements.push(...groupElements);
        } else {
          // Загальний рендеринг для будь-яких інших типів даних
          const groupElements = animationGroup.data.map((item, index) =>
            renderComponent(
              item as FlexibleComponent,
              index,
              animationGroup.name,
            ),
          );
          allElements.push(...groupElements);
        }
      });

      return allElements;
    },
    [],
  );

  return (
    <section className={clsx(styles.About)}>
      <Canvas
        camera={{ position: [0, 0, 40], fov }}
        className={clsx(styles.scene)}
      >
        <ambientLight color={ambient.color} intensity={ambient.intensity} />
        <MovingLightV2 />
        <Suspense fallback={null}>
          <directionalLight position={[5, 10, 5]} intensity={1} />
          <NebulaV2
            triggerExplosion={triggerExplosion}
            enableMouse={true}
            enableSway={false}
            onExplosionStart={() => setAnimated(true)}
            onExplosionEnd={() => setAnimateFinished(true)}
          ></NebulaV2>
          <AnimateFromScroll
            steps={allSteps}
            scrollSettings={{
              sensitivity: 0.0002, // Дуже повільна анімація
              minDelta: 0.01,
              snapThreshold: 0.7,
            }}
            callbacks={{
              onAnimationStart: handleAnimationStart,
              onAnimationEnd: handleAnimationEnd,
              onStepStart: handleStepStart,
              onStepEnd: handleStepEnd,
            }}
            getGroupForStep={getCurrentGroup}
            debug={false}
          >
            {renderAnimationItems}
          </AnimateFromScroll>
        </Suspense>
        <CursorTrail />
      </Canvas>

      <div
        className={clsx(styleProjects.projects, styles.About, {
          [styles.hideProjects]: hideProjects,
        })}
      >
        <h1
          ref={h1Ref}
          className={clsx({ [styleProjects.animated]: animated })}
        >
          about
        </h1>
        <div
          className={clsx(styleProjects.description, {
            [styleProjects.animated]: animated,
          })}
        >
          Lorem Ipsum is simply dummy text of the printing and typesetting
          industry. Lorem Ipsum has been the industrys standard dummy
        </div>

        <div
          className={clsx(styles.description, {
            [styles.animated]: animated,
          })}
        >
          <h2>The desire to #makeitbetter guides everything we do.</h2>
          <p>
            Creative where it counts. Strategic when it matters. We bring
            adaptability and ambition to align with your goals and keep momentum
            strong. Driven by curiosity and a commitment to quality, our team
            thrives in collaborative environments, crafting impactful solutions
            and delivering meaningful user experiences.
          </p>
        </div>
      </div>
    </section>
  );
}
