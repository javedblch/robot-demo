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
import { Leva, useControls } from "leva";
import { BoardGroup } from "@/shared/components/ThreeScene/BoardGroup";
import { BoardData } from "@/types";
import { boardControlsConfig } from "@/shared/config/boardControlsConfig";
import { useDoubleScrollDirection } from "@/hooks/use-double-scroll-direction";
import { dataBoards, dataPersons } from "@/data/dataLists";

gsap.registerPlugin(ScrollTrigger);

export function About() {
  const fov = useResponsiveFov();
  const [animated, setAnimated] = useState(false);
  const [animateFinished, setAnimateFinished] = useState(false);
  const [animateBoardFinished, setAnimateBoardFinished] = useState(false);
  const [triggerExplosion, setTriggerExplosion] = useState(false);
  // Стани для основних дощечок (grid-fixed) - БЕЗ РОЗШИРЕННЯ
  const [active, setActive] = useState<boolean[]>(() =>
    dataBoards.map((board) => board?.isActive || false),
  );

  // Стани для нових дощечок (animated-entry)
  const [shouldScatter, setShouldScatter] = useState(false);
  const [hideProjects, setHideProjects] = useState(false);
  const [showNewBoards, setShowNewBoards] = useState(false);
  const [newBoardsData, setNewBoardsData] = useState<BoardData[]>([]);
  const ambient = {
    color: "#5500aa",
    intensity: 50,
  };
  const h1Ref = useRef(null);
  const gridOffsetX = 3.8; // зміщення по горизонталі (X)
  const gridOffsetY = -1.0; // зміщення по вертикалі (Y)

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

  // Leva-контролі для групи та дошки
  const c = useControls(boardControlsConfig);

  const BOARD_SIZE: [number, number, number] = [
    c.boardWidth,
    c.boardHeight,
    c.boardDepth,
  ];

  c.spacing = 0.23; // відстань між дошками

  // Позиція дошки
  const getPosition = (row: number, col: number): [number, number, number] => {
    const x = (col - 1.5) * (c.boardWidth + c.spacing) + gridOffsetX;
    const y = (row - 1) * (c.boardHeight + c.spacing) + gridOffsetY;
    return [x, y, 0];
  };

  // Тогл активності для основних дощечок
  const handleToggle = useCallback((idx: number) => {
    setActive((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      return next;
    });
  }, []);

  useDoubleScrollDirection({
    onDoubleScroll: (dir) => {
      if (dir === "down") {
        console.log("Scrolling down - triggering board scatter");
        if (!hideProjects) {
          setHideProjects(true);
        }
        if (!shouldScatter && !showNewBoards && animateBoardFinished) {
          setShouldScatter(true);
          setShowNewBoards(true);
        }
      }
    },
    className: styles.About, // Контейнер для скроллу
    timeout: 2500,
    minInterval: 500,
    longScrollDistance: 600,
  });

  const boards: BoardData[] = dataBoards.map((item, i) => ({
    id: item.id,
    position: getPosition(item.row, item.col),
    isActive: active[i],
    mainText: item.mainText,
    subText: item.subText,
  }));

  // Функція для генерації НОВИХ дощечок з великим розлітом (тільки для animated-entry)
  const generateNewBoards = useCallback(() => {
    const activeBoardsFromOriginal = dataBoards.filter(
      (board) => board.isActive,
    );
    const activeCount = activeBoardsFromOriginal.length;
    const inactiveCount = activeCount * 9;
    const totalNewBoards = activeCount + inactiveCount;
    const personCount = dataPersons.length;

    // --- Формуємо типи для кожної частини ---
    const firstPartCount = Math.floor(totalNewBoards * 0.6);
    const secondPartCount = totalNewBoards - firstPartCount;

    // Перша частина: default + inactive
    let defaultLeft = activeCount;
    const firstTypes: ("default" | "inactive")[] = [];
    for (let i = 0; i < firstPartCount; i++) {
      if (defaultLeft > 0 && Math.random() < 0.5) {
        firstTypes.push("default");
        defaultLeft--;
      } else {
        firstTypes.push("inactive");
      }
    }
    while (defaultLeft > 0 && firstTypes.length < firstPartCount) {
      firstTypes.push("default");
      defaultLeft--;
    }
    while (firstTypes.length < firstPartCount) {
      firstTypes.push("inactive");
    }

    // Друга частина: person + inactive
    let personLeft = personCount;
    const secondTypes: ("person" | "inactive")[] = [];
    for (let i = 0; i < secondPartCount; i++) {
      if (personLeft > 0 && Math.random() < 0.5) {
        secondTypes.push("person");
        personLeft--;
      } else {
        secondTypes.push("inactive");
      }
    }
    while (personLeft > 0 && secondTypes.length < secondPartCount) {
      secondTypes.push("person");
      personLeft--;
    }
    while (secondTypes.length < secondPartCount) {
      secondTypes.push("inactive");
    }

    // Перемішуємо обидві частини
    for (let i = firstTypes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [firstTypes[i], firstTypes[j]] = [firstTypes[j], firstTypes[i]];
    }
    for (let i = secondTypes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [secondTypes[i], secondTypes[j]] = [secondTypes[j], secondTypes[i]];
    }

    const allTypes = [...firstTypes, ...secondTypes];

    // --- ДИНАМІЧНИЙ РОЗРАХУНОК КВАДРАНТІВ НА ОСНОВІ СЦЕНИ ---
    const calculateSceneBounds = () => {
      // Розраховуємо видимі межі сцени на основі камери
      const camera = {
        position: [0, 0, 10], // позиція камери з Canvas
        fov: fov, // field of view
      };

      // Розраховуємо висоту та ширину сцени на z=0
      const distance = camera.position[2]; // відстань камери від сцени
      const vFOV = (camera.fov * Math.PI) / 180; // вертикальний FOV в радіанах

      const sceneHeight = 2 * Math.tan(vFOV / 2) * distance;
      const aspect = window.innerWidth / window.innerHeight;
      const sceneWidth = sceneHeight * aspect;

      return {
        width: sceneWidth,
        height: sceneHeight,
        centerX: 0,
        centerY: 0,
      };
    };

    const generateQuadrantPosition = (
      index: number,
    ): {
      startPos: [number, number, number];
      finalPos: [number, number, number];
    } => {
      // Розраховуємо межі сцени
      const scene = calculateSceneBounds();

      // Налаштування - ЗБІЛЬШУЄМО значення для більшого розкиду стартових позицій
      const zStep = 8; // статичний крок по Z між дощечками
      const overallDistance = 15; // ЗБІЛЬШУЄМО загальну віддаленість для стартових позицій
      const paddingFactor = 0.8; // ЗБІЛЬШУЄМО для більшого розкиду стартових позицій

      // ВРАХОВУЄМО РОЗМІР ДОЩЕЧОК
      const boardWidth = c.boardWidth;
      const boardHeight = c.boardHeight;
      const minSpacing = Math.max(boardWidth, boardHeight) * 1.5; // відстань між дощечками

      // Розраховуємо розміри квадрантів з урахуванням розміру дощечок
      const quadrantWidth = (scene.width * paddingFactor) / 2;
      const quadrantHeight = (scene.height * paddingFactor) / 2;

      // Визначаємо квадрант (0-3) циклічно
      const quadrant = index % 4;

      // Рахуємо позицію в квадранті (скільки дощечок вже розміщено в цьому квадранті)
      const positionInQuadrant = Math.floor(index / 4);

      // Розраховуємо центри квадрантів відносно центру сцени
      let centerX, centerY;
      switch (quadrant) {
        case 0: // верхній лівий
          centerX = scene.centerX - quadrantWidth / 2;
          centerY = scene.centerY + quadrantHeight / 2;
          break;
        case 1: // верхній правий
          centerX = scene.centerX + quadrantWidth / 2;
          centerY = scene.centerY + quadrantHeight / 2;
          break;
        case 2: // нижній лівий
          centerX = scene.centerX - quadrantWidth / 2;
          centerY = scene.centerY - quadrantHeight / 2;
          break;
        case 3: // нижній правий
          centerX = scene.centerX + quadrantWidth / 2;
          centerY = scene.centerY - quadrantHeight / 2;
          break;
        default:
          centerX = scene.centerX;
          centerY = scene.centerY;
      }

      // Спіраль для стартових позицій (далеко від центру)
      const maxRadius = Math.min(quadrantWidth, quadrantHeight) * 0.8;
      const spiralRadius = Math.min(
        positionInQuadrant * minSpacing * 0.7,
        maxRadius,
      );
      const spiralAngle = positionInQuadrant * 137.5 * (Math.PI / 180); // золотий кут

      // Стартова позиція (ДАЛЕКО від центру)
      const startX = centerX + Math.cos(spiralAngle) * spiralRadius;
      const startY = centerY + Math.sin(spiralAngle) * spiralRadius;
      const startZ = -overallDistance - index * zStep; // статичний крок по Z

      const finalZ = 15; // за екран але видимо

      return {
        startPos: [startX, startY, startZ],
        finalPos: [startX, startY, finalZ],
      };
    };

    // --- Генеруємо дошки з новою системою позиціонування ---
    const newBoards: BoardData[] = [];
    const newActive: boolean[] = [];
    let defaultCounter = 0;
    let personCounter = 0;

    for (let i = 0; i < totalNewBoards; i++) {
      const type = allTypes[i];
      const { startPos, finalPos } = generateQuadrantPosition(i);
      let board: BoardData;

      if (type === "default") {
        const active = activeBoardsFromOriginal[defaultCounter];

        board = {
          id: `default-board-${i}`,
          position: startPos,
          finalPosition: finalPos,
          isActive: true,
          mainText: active?.mainText || `Default ${defaultCounter + 1}`,
          subText: active?.subText || `Default sub ${defaultCounter + 1}`,
          type: "default",
          animationDelay: 0,
        };
        defaultCounter++;
      } else if (type === "person") {
        const person = dataPersons[personCounter];

        board = {
          id: `person-board-${i}`,
          position: startPos,
          finalPosition: finalPos,
          isActive: false,
          mainText: person?.name || `Person ${personCounter + 1}`,
          subText: person?.role || "",
          type: "person",
          animationDelay: 0,
          personProps: person
            ? {
                assetPath: person.image,
                name: person.name,
                role: person.role,
                description: person.description,
              }
            : undefined,
        };
        personCounter++;
      } else {
        // inactive
        board = {
          id: `inactive-board-${i}`,
          position: startPos,
          finalPosition: finalPos,
          isActive: false,
          mainText: `Board ${i + 1}`,
          subText: `Description ${i + 1}`,
          type: "inactive",
          animationDelay: 0,
        };
      }

      newBoards.push(board);
      newActive.push(type === "default");
    }

    // Розраховуємо статистику по квадрантах
    const scene = calculateSceneBounds();
    console.log("📐 Розміри сцени:", {
      width: scene.width.toFixed(2),
      height: scene.height.toFixed(2),
      center: [scene.centerX, scene.centerY],
    });

    console.log("📊 Згенеровано нових дощечок по квадрантах:", {
      "Квадрант 0 (верхній лівий)": newBoards.filter((_, i) => i % 4 === 0)
        .length,
      "Квадрант 1 (верхній правий)": newBoards.filter((_, i) => i % 4 === 1)
        .length,
      "Квадрант 2 (нижній лівий)": newBoards.filter((_, i) => i % 4 === 2)
        .length,
      "Квадрант 3 (нижній правий)": newBoards.filter((_, i) => i % 4 === 3)
        .length,
    });

    return { newBoards, newActive };
  }, [fov]);

  const handleAnimationComplete = useCallback(() => {
    console.log("Animation complete");
    const { newBoards } = generateNewBoards();
    setNewBoardsData(newBoards);
    setAnimateBoardFinished(true);
  }, []);

  return (
    <section className={clsx(styles.About)}>
      <Leva collapsed={true} hidden={true} />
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
            enableMouse={true}
            enableSway={false}
            onExplosionStart={() => setAnimated(true)}
            onExplosionEnd={() => setAnimateFinished(true)}
          ></NebulaV2>
        </Suspense>
        <CursorTrail />
      </Canvas>
      <Canvas
        camera={{ position: [0, 0, 8.5], fov }}
        style={{
          width: "100vw",
          height: "100vh",
          position: "absolute",
          top: 0,
          left: 0,
          zIndex: 999,
          minHeight: "100vh",
          minWidth: "100vw",
        }}
      >
        {/* ОСНОВНА ГРУПА - оригінальні dataBoards з grid-fixed */}
        <BoardGroup
          id="about-board-group"
          boards={boards}
          BOARD_SIZE={BOARD_SIZE}
          boardHeight={c.boardHeight}
          boardWidth={c.boardWidth}
          handleToggle={handleToggle}
          gradientMaterial={c}
          glowMaterial={c}
          edgeActiveColor={c.edgeActiveColor}
          edgeColor={c.edgeColor}
          glowBoxScaleX={c.glowBoxScaleX}
          glowBoxScaleY={c.glowBoxScaleY}
          glowBoxScaleZ={c.glowBoxScaleZ}
          triggerAnimation={animateFinished}
          layoutMode="grid-fixed"
          shouldScatter={shouldScatter}
          onAnimationComplete={handleAnimationComplete}
        />

        {/* НОВА ГРУПА - згенеровані дощечки з animated-entry */}
        {showNewBoards && (
          <BoardGroup
            id="new-board-group"
            boards={newBoardsData}
            BOARD_SIZE={BOARD_SIZE}
            boardHeight={c.boardHeight}
            boardWidth={c.boardWidth}
            gradientMaterial={c}
            glowMaterial={c}
            edgeActiveColor={c.edgeActiveColor}
            edgeColor={c.edgeColor}
            glowBoxScaleX={c.glowBoxScaleX}
            glowBoxScaleY={c.glowBoxScaleY}
            glowBoxScaleZ={c.glowBoxScaleZ}
            triggerAnimation={true}
            layoutMode="animated-entry"
            shouldScatter={false}
          />
        )}
        {/* <Experience assetPath={dataPersons[0].image} /> */}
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
