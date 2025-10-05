"use client";
import React, { Suspense, useRef, useState, useEffect, useMemo } from "react";
import clsx from "clsx";
import { Canvas } from "@react-three/fiber";
import styles from "./index.module.scss";
import styleScene from "@/shared/components/ThreeScene/style.module.scss";
import Link from "next/link";
import { Projects as ProjectsNebula } from "@/shared/components/ThreeScene/Nebula/Projects";
import NebulaV2 from "@/shared/components/ThreeScene/Nebula/v2";
import MovingLightV2 from "@/shared/components/ThreeScene/MovingLight/v2";
import CursorTrail from "@/shared/components/ThreeScene/CursorTrail";
import { useResponsiveFov } from "@/hooks/use-responsive-fov";
import ProjectCard from "./project-card";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { dataProjects } from "@/data/dataLists";
import { Blur } from "shared/components/blur";
gsap.registerPlugin(ScrollTrigger);

export function Projects() {
  const rowHeight = 17;
  const colWidth = 29;
  const startZ = 14;

  const mobileRowHeight = 20;
  const mobileStartY = -10;
  const mobileZOffset = 25;

  const fov = useResponsiveFov();
  const [animated, setAnimated] = useState(false);
  // const [animateFinished, setAnimateFinished] = useState(false);
  const [startY, setStartY] = useState(-6);
  const ambient = {
    color: "#5500aa",
    intensity: 50,
  };
  const h1Ref = useRef(null);
  const [triggerExplosion, setTriggerExplosion] = useState(false);
  const [isPhone, setIsPhone] = useState(false);
  const minHeight = `${50 + dataProjects.length * (isPhone ? 80 : 65)}vh`;
  const [viewMode, setViewMode] = useState("grid");
  const [openedIndex, setOpenedIndex] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleResize = () => {
      setIsPhone(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    setTimeout(() => {
      ScrollTrigger.refresh();
    }, 100);
  }, [viewMode]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTriggerExplosion(true);
      setTimeout(() => setTriggerExplosion(false), 100);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollFactor = isPhone ? 30 : 50;
      const baseY = isPhone ? mobileStartY : -6;
      setStartY(baseY + window.scrollY / scrollFactor);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isPhone]);

  useEffect(() => {
    if (!animated) {
      setTimeout(() => {
        document.body.style.overflow = "hidden";
      }, 100);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [animated]);

  const getRandomStart = (index, total) => {
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const theta = goldenAngle * index;
    const phi = Math.acos(1 - (2 * (index + 0.5)) / total);
    const r = isPhone ? 80 + Math.random() * 80 : 100 + Math.random() * 100;
    return [
      Math.sin(phi) * Math.cos(theta) * r,
      Math.sin(phi) * Math.sin(theta) * r,
      -1000,
    ];
  };

  const frontBlocks = useMemo(() => {
    let blocks = [];
    let i = 0;
    let row = 0;
    if (isPhone) {
      for (let i = 0; i < dataProjects.length; i++) {
        const y = mobileStartY - i * mobileRowHeight;
        const x = 0;
        const z = mobileZOffset + (i % 2 === 0 ? 0 : -2);

        blocks.push({
          position: [x, y, z],
          flySpeed: dataProjects[i].flySpeed,
          flyDelay: dataProjects[i].flyDelay + i * 0.1,
          levitatePhase: Math.random() * Math.PI * 2,
          startPosition: getRandomStart(i, dataProjects.length),
          html: <ProjectCard project={dataProjects[i]} />,
        });
      }
    } else {
      while (i < dataProjects.length) {
        const y = 1 - row * rowHeight;
        if (row % 2 === 0) {
          for (let col = 0; col < 2 && i < dataProjects.length; col++, i++) {
            const position1 = [(col - 0.5) * colWidth, y, startZ];
            blocks.push({
              position: position1,
              flySpeed: dataProjects[i].flySpeed,
              flyDelay: dataProjects[i].flyDelay,
              levitatePhase: Math.random() * Math.PI * 2,
              startPosition: getRandomStart(i, dataProjects.length),
              html: <ProjectCard project={dataProjects[i]} />,
            });
          }
        } else {
          blocks.push({
            position: [0, y, startZ],
            flySpeed: dataProjects[i].flySpeed,
            flyDelay: dataProjects[i].flyDelay,
            levitatePhase: Math.random() * Math.PI * 2,
            startPosition: getRandomStart(i, dataProjects.length),
            html: <ProjectCard project={dataProjects[i]} />,
          });
          i++;
        }
        row++;
      }
    }
    return blocks;
  }, [dataProjects.length, isPhone]);

  return (
    <section className={clsx(styles.Projects)}>
      <Canvas
        camera={{
          position: isPhone ? [0, 0, 35] : [0, 0, 40],
          fov: isPhone ? fov + 5 : fov,
        }}
        className={clsx(styleScene.scene)}
      >
        <ambientLight color={ambient.color} intensity={ambient.intensity} />
        <MovingLightV2 />
        <Suspense fallback={null}>
          <directionalLight position={[5, 10, 5]} intensity={1} />
          <NebulaV2
            triggerExplosion={triggerExplosion}
            enableMouse={!isPhone}
            enableSway={!isPhone}
            onExplosionStart={() => setAnimated(true)}
            // onExplosionEnd={() => setAnimateFinished(true)}
          >
            <ProjectsNebula
              isPhone={isPhone}
              visible={viewMode === "grid"}
              frontBlocks={frontBlocks}
              explosionStarted={animated}
              scrollOffsetY={startY}
            />
          </NebulaV2>
        </Suspense>
        <CursorTrail />
      </Canvas>
      <div
        className={styles.projects}
        style={
          viewMode === "grid"
            ? { minHeight }
            : { minHeight: "auto", height: "auto" }
        }
      >
        <h1 ref={h1Ref} className={clsx({ [styles.animated]: animated })}>
          projects
        </h1>
        <div
          className={clsx(styles.description, { [styles.animated]: animated })}
        >
          <span>
            Lorem Ipsum is simply dummy text of the printing and typesetting
            industry. Lorem Ipsum has been the industry's standard dummy
          </span>
          <div className={styles.views}>
            {["grid", "list"].map((view) => (
              <React.Fragment key={view}>
                <button
                  className={clsx({ [styles.active]: viewMode === view })}
                  onClick={() => setViewMode(view)}
                >
                  {view}
                </button>
                {view !== "list" && " | "}
              </React.Fragment>
            ))}
          </div>
        </div>
        <div
          className={clsx(styles.list, {
            [styles.visible]: viewMode === "list",
            [styles.hidden]: viewMode !== "list",
          })}
        >
          {dataProjects.map((block, index) => (
            <React.Fragment key={index}>
              <div
                className={styles.row}
                onMouseEnter={() => !isPhone && setHoveredIndex(index)}
                onMouseLeave={() => !isPhone && setHoveredIndex(null)}
                onMouseMove={(e) => {
                  if (!isPhone) {
                    setCursorPos({ x: e.clientX, y: e.clientY });
                  }
                }}
              >
                <Link
                  href={block.link}
                  className={clsx(styles.col, styles.title)}
                  data-cat={block.category}
                >
                  {block.title}
                </Link>
                <div className={clsx(styles.col, styles.category)}>
                  {block.category}
                </div>
                <div className={clsx(styles.col, styles.desc)}>
                  {block.description}
                </div>
                <div className={clsx(styles.col, styles.collapseButton)}>
                  <button
                    onClick={(e) =>
                      setOpenedIndex(openedIndex === index ? null : index)
                    }
                  >
                    {openedIndex === index ? "[-]" : "[+]"}
                  </button>
                </div>
              </div>
              <div
                className={clsx(styles.row, styles.rowCollapsed, {
                  [styles.open]: openedIndex === index,
                })}
                style={{
                  maxHeight: openedIndex === index ? "100vh" : 0,
                  opacity: openedIndex === index ? 1 : 0,
                  transition:
                    "max-height 0.5s cubic-bezier(.4,0,.2,1), opacity 0.4s",
                  overflow: "hidden",
                }}
                dangerouslySetInnerHTML={{ __html: block.content }}
              />
            </React.Fragment>
          ))}
          {viewMode === "list" && hoveredIndex !== null && !isPhone && (
            <div
              className={styles.previewImage}
              style={{
                left: cursorPos.x + 32,
                top: cursorPos.y - 40,
                opacity: hoveredIndex !== null ? 1 : 0,
                overflow: "hidden",
              }}
            >
              <Blur className={styles.blur} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
