import { AnimationStep } from "@/shared/components/ThreeScene/AnimateFromScroll/types";
import {
  dataBoards,
  dataBoardsAll,
  // dataPersons,
  dataMixed,
  dataAwards,
} from "@/data/dataLists";

// Type alias для 3D векторів
export type Vector3 = [number, number, number];

// Константи для часто використовуваних векторів
export const ZERO_VECTOR: Vector3 = [0, 0, 0];
export const ONE_VECTOR: Vector3 = [1, 1, 1];
export const SMALL_SCALE: Vector3 = [0.1, 0.1, 0.1];

// Генеруємо позиції для dataBoardsAllExtended (змінна кількість дощечок)
export const generateBoardsAllPositions = () => {
  const positions = [];
  const totalBoards = dataBoardsAll.length;

  // Розмір дощечки та відступ
  const boardSize = 2;
  const spacing = 1.5; // ще більший відступ між дощечками
  const cellSize = boardSize + spacing; // розмір комірки з відступом

  // Обчислюємо розміри сітки
  const gridCols = Math.ceil(Math.sqrt(totalBoards)); // квадратна сітка
  const gridRows = Math.ceil(totalBoards / gridCols);

  // Центруємо сітку відносно початку координат
  const gridWidth = gridCols * cellSize;
  const gridHeight = gridRows * cellSize;
  const startX = -gridWidth / 2 + cellSize / 2;
  const startY = -gridHeight / 2 + cellSize / 2;

  for (let i = 0; i < totalBoards; i++) {
    const row = Math.floor(i / gridCols);
    const col = i % gridCols;

    // Позиція в сітці
    const gridX = startX + col * cellSize;
    const gridY = startY + row * cellSize;

    // Додаємо невеликий рандомний зсув для природності
    const randomOffsetX = (Math.random() - 0.5) * 0.1; // зменшуємо зсув
    const randomOffsetY = (Math.random() - 0.5) * 0.1; // зменшуємо зсув

    positions.push({
      start: [
        gridX + randomOffsetX,
        gridY + randomOffsetY,
        20 - Math.random() * 100, // стартова позиція по z від -50 до -150 (за сценою)
      ] as Vector3,
      end: [
        gridX + randomOffsetX,
        gridY + randomOffsetY,
        45, // фінішна позиція по z = 45
      ] as Vector3,
    });
  }

  return positions;
};

export const boardsAllPositions = generateBoardsAllPositions();

export const getPosition = (row: number, col: number): Vector3 => {
  const x = (col - 1.5) * (2 + 0.23) + 3.8;
  const y = (row - 1) * (2 + 0.23) + -1.0;
  return [x, y, 32];
};

// Функція для генерації позицій для dataAwards в сітці
export const getAwardPosition = (row: number, col: number): Vector3 => {
  const x =
    row % 2 === 0 ? (col - 2.5) * (2 + 0.23) : -(col - 2.5) * (2 + 0.23); // Центруємо сітку 4x1 відносно (0,0)
  const y = -(row - 1) * (2 + 0.23);
  return [x, y, 32];
};

// Генеруємо стартові позиції для кожної Board (за екраном)
export const generateStartPositions = (dataArray: unknown[]) => {
  return dataArray.map(() => ({
    position: [
      (Math.random() - 0.5) * 20, // рандомно по x від -10 до 10
      (Math.random() - 0.5) * 20, // рандомно по y від -10 до 10
      40, // за екраном
    ] as Vector3,
    rotation: [
      Math.random() * Math.PI * 10, // рандомно по x
      Math.random() * Math.PI * 5, // рандомно по y
      Math.random() * Math.PI * 2, // рандомно по z
    ] as Vector3,
  }));
};

// Генеруємо позиції для змішаних груп з урахуванням типів
export const generateMixedPositions = (
  mixedData: Array<{ type: string }>,
  baseZ: number = 40,
) => {
  const positions: Array<{ from: Vector3; to: Vector3 }> = [];

  // Розділяємо person і board компоненти
  const personComponents = mixedData.filter((item) => item.type === "person");
  const boardComponents = mixedData.filter((item) => item.type === "board");

  // Фіксовані позиції для person компонентів (розсунуті від центра)
  const personPositions = personComponents.map((_, index) => {
    // Розміри person компонента
    const personWidth = 5;
    const personHeight = 3;

    // Відстань від центра з урахуванням розмірів
    const horizontalOffset = personWidth / 0.7 + 1; // половина ширини + відступ
    const verticalOffset = personHeight / 0.7 + 1; // половина висоти + відступ

    // Розташування в шаховому порядку навколо центра
    const positions = [
      [-horizontalOffset, verticalOffset], // вліво-вверх
      [horizontalOffset, verticalOffset], // вправо-вверх
      [-horizontalOffset, -verticalOffset], // вліво-вниз
      [horizontalOffset, -verticalOffset], // вправо-вниз
      [-horizontalOffset * 2, 0], // далі вліво
      [horizontalOffset * 2, 0], // далі вправо
      [0, verticalOffset * 2], // далі вверх
      [0, -verticalOffset * 2], // далі вниз
    ];

    // Отримуємо позицію для поточного індексу
    const positionIndex = index % positions.length;
    const [x, y] = positions[positionIndex];

    return {
      from: [x, y, 0] as Vector3,
      to: [x, y, baseZ] as Vector3,
    };
  });

  // Рандомні позиції для board компонентів (уникаємо накладання з person)
  const boardPositions = boardComponents.map(() => {
    let x, y;
    let attempts = 0;
    const maxAttempts = 50;

    do {
      x = (Math.random() - 0.5) * 25; // Рандомно від -12.5 до 12.5
      y = (Math.random() - 0.5) * 20; // Рандомно від -10 до 10
      attempts++;
    } while (
      attempts < maxAttempts &&
      isPositionTooClose(
        x,
        y,
        personPositions.map((p) => p.to),
      )
    );

    return {
      from: [
        x,
        y,
        baseZ - 20, // Стартуємо трохи позаду
      ] as Vector3,
      to: [x, y, baseZ] as Vector3,
    };
  });

  // Об'єднуємо позиції відповідно до оригінального порядку
  let personIndex = 0;
  let boardIndex = 0;

  mixedData.forEach((item) => {
    if (item.type === "person") {
      positions.push(personPositions[personIndex]);
      personIndex++;
    } else {
      positions.push(boardPositions[boardIndex]);
      boardIndex++;
    }
  });

  return positions;
};

// Функція для перевірки, чи не занадто близько до інших позицій
const isPositionTooClose = (
  x: number,
  y: number,
  existingPositions: Vector3[],
  minDistance: number = 5,
) => {
  return existingPositions.some((pos) => {
    const dx = x - pos[0];
    const dy = y - pos[1];
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < minDistance;
  });
};

// Позиції для основних Board
export const startPositions = generateStartPositions(dataBoards);
export const finalPositions = dataBoards.map((_) => getPosition(_.row, _.col));

// Позиції для Awards
export const startAwardPositions = generateStartPositions(dataAwards);
export const finalAwardPositions = dataAwards.map((_) =>
  getAwardPosition(_.row, _.col),
);

// Генеруємо позиції для змішаних груп
export const mixedPositions1 = generateMixedPositions(dataMixed, 40);
export const mixedPositions2 = generateMixedPositions(dataMixed, 45);

// Динамічна система груп анімацій
export interface AnimationGroup {
  name: string;
  data: Record<string, unknown>[];
  steps: AnimationStep[];
}

// Створюємо кроки для кожної групи
export const createAnimationSteps = () => {
  const steps: AnimationStep[] = [];
  const groupMap: { stepIndex: number; group: string }[] = [];

  // Кроки для dataBoards (3 кроки) - розподіляємо скрол між кроками
  const dataBoardsSteps: AnimationStep[] = [
    {
      scrollRange: 0.3,
      elements: dataBoards.map((_, index) => ({
        elementIndex: index,
        opacity: { from: 0, to: 1, animationRange: 0.1 },
        scale: { from: [0.1, 0.1, 0.1], to: ONE_VECTOR, animationRange: 1 },
        position: {
          from: startPositions[index].position,
          to: finalPositions[index],
          animationRange: 1,
        },
        rotation: {
          from: startPositions[index].rotation,
          to: ZERO_VECTOR,
          animationRange: 1,
        },
        duration: 0.3 + Math.random() * 0.8,
        ease: "power4.inOut",
      })),
    },
    {
      scrollRange: 0.4,
      elements: dataBoards.map((_, index) => ({
        elementIndex: index,
        opacity: { from: 1, to: 1 },
        duration: 0.1,
        ease: "linear",
      })),
    },
    {
      scrollRange: 0.3,
      elements: dataBoards.map((_, index) => ({
        elementIndex: index,
        position: {
          from: finalPositions[index],
          to: startPositions[index].position,
          animationRange: 0.7,
        },
        rotation: {
          from: ZERO_VECTOR,
          to: startPositions[index].rotation,
          animationRange: 1,
        },
        scale: { from: ONE_VECTOR, to: [0.1, 0.1, 0.1], animationRange: 1 },
        opacity: { from: 1, to: 0, animationRange: 0.7 },
        duration: 0.3 + Math.random() * 0.6,
        ease: "power4.inOut",
      })),
    },
  ];

  // Кроки для dataBoardsAll (1 крок) - вся група займає 100% скролу
  const dataBoardsAllSteps: AnimationStep[] = [
    {
      scrollRange: 1.0, // 100% скролу групи dataBoardsAll
      elements: dataBoardsAll.map((_, index) => ({
        elementIndex: index,
        opacity: { from: 0, to: 1, animationRange: 0.3 }, // Прозорість змінюється за 40% кроку
        position: {
          from: boardsAllPositions[index].start,
          to: boardsAllPositions[index].end,
          animationRange: 1, // Позиція змінюється за 70% кроку
        },
        rotation: { from: ZERO_VECTOR, to: ZERO_VECTOR },
        duration: 0.3 + Math.random() * 0.8, // рандомний duration від 0.3 до 1.1
        ease: "linear",
      })),
    },
  ];

  // Кроки для dataMixed (змішана група з person і board компонентами)
  const dataMixedSteps: AnimationStep[] = [
    {
      scrollRange: 1.0, // 100% скролу групи dataMixed
      elements: dataMixed.map((item, index) => ({
        elementIndex: index,
        opacity: { from: 0, to: 1, animationRange: 0.3 }, // Прозорість змінюється за 30% кроку
        position: {
          from: mixedPositions1[index].from,
          to: mixedPositions1[index].to,
          animationRange: 1, // Позиція змінюється за 80% кроку
        },
        duration: 0.8,
        ease: "linear",
      })),
    },
  ];

  const dataMixed2Steps: AnimationStep[] = [
    {
      scrollRange: 1.0,
      elements: dataMixed.map((item, index) => ({
        elementIndex: index,
        opacity: { from: 0, to: 1, animationRange: 0.3 },
        position: {
          from: mixedPositions2[index].from,
          to: mixedPositions2[index].to,
          animationRange: 1,
        },
        duration: 0.8,
        ease: "linear",
      })),
    },
  ];

  // Кроки для dataAwards (1 крок) - Awards вилітають і вистраюються в сітку
  const dataAwardsSteps: AnimationStep[] = [
    {
      scrollRange: 1.0, // 100% скролу групи dataAwards
      elements: dataAwards.map((_, index) => ({
        elementIndex: index,
        opacity: { from: 0, to: 1, animationRange: 0.3 }, // Прозорість змінюється за 30% кроку
        scale: { from: [0.1, 0.1, 0.1], to: ONE_VECTOR, animationRange: 1 }, // Масштаб за весь крок
        position: {
          from: startAwardPositions[index].position,
          to: finalAwardPositions[index],
          animationRange: 1, // Позиція змінюється за весь крок
        },
        rotation: {
          from: startAwardPositions[index].rotation,
          to: ZERO_VECTOR,
          animationRange: 1, // Ротація за весь крок
        },
        duration: 0.5 + Math.random() * 0.8, // рандомний duration від 0.5 до 1.3
        ease: "linear",
      })),
    },
  ];

  // Динамічний реєстр груп
  const animationGroups: AnimationGroup[] = [
    { name: "dataBoards", data: dataBoards, steps: dataBoardsSteps },
    { name: "dataBoardsAll", data: dataBoardsAll, steps: dataBoardsAllSteps },
    { name: "dataMixed", data: dataMixed, steps: dataMixedSteps },
    { name: "dataMixed2", data: dataMixed, steps: dataMixed2Steps },
    { name: "dataAwards", data: dataAwards, steps: dataAwardsSteps },
  ];

  // Динамічно додаємо кроки до загального масиву
  animationGroups.forEach((group) => {
    group.steps.forEach((step) => {
      groupMap.push({ stepIndex: steps.length, group: group.name });
      steps.push(step);
    });
  });

  return { steps, groupMap, animationGroups };
};

export const {
  steps: allSteps,
  groupMap: stepToGroupMap,
  animationGroups,
} = createAnimationSteps();

// Функція для визначення діапазонів кроків для кожної групи
export const getGroupStepRanges = () => {
  const ranges: Record<string, { start: number; end: number }> = {};

  stepToGroupMap.forEach(({ stepIndex, group }) => {
    if (!ranges[group]) {
      ranges[group] = { start: stepIndex, end: stepIndex };
    } else {
      ranges[group].end = Math.max(ranges[group].end, stepIndex);
    }
  });

  return ranges;
};

export const groupStepRanges = getGroupStepRanges();

// Динамічний тип для груп (отримуємо з реєстру)
export type GroupName = string;

// Динамічна функція для отримання всіх можливих назв груп
export const getAvailableGroups = (): string[] => {
  return animationGroups.map((group) => group.name);
};

// Функція для отримання поточної групи по індексу кроку
export const getCurrentGroup = (stepIndex: number): string => {
  // Перевіряємо до якого діапазону належить поточний крок
  for (const [groupName, range] of Object.entries(groupStepRanges)) {
    if (stepIndex >= range.start && stepIndex <= range.end) {
      return groupName;
    }
  }
  return animationGroups[0]?.name || "default"; // Повертаємо першу доступну групу
};

// Функція для отримання початкових значень з кроків анімації
export const getInitialValuesFromSteps = (
  groupName: string | number,
  direction: "up" | "down",
  elementIndex: number = 0,
) => {
  // Знаходимо діапазон кроків для групи
  const range = groupStepRanges[groupName as string];
  if (!range) {
    console.warn(`🚨 Діапазон для групи ${groupName} не знайдено`);
    return {
      position: [0, 0, 0] as Vector3,
      rotation: [0, 0, 0] as Vector3,
      scale: [1, 1, 1] as Vector3,
      opacity: 1,
    };
  }

  let targetStepIndex;
  let useFromValues;

  if (direction === "down") {
    // Для прямого скролу - беремо перший крок групи і його from значення
    targetStepIndex = range.start;
    useFromValues = true;
  } else {
    // Для зворотного скролу - беремо останній крок групи і його to значення
    targetStepIndex = range.end;
    useFromValues = false;
  }

  const targetStep = allSteps[targetStepIndex];
  if (!targetStep?.elements) {
    console.warn(
      `🚨 Крок ${targetStepIndex} для групи ${groupName} не має елементів`,
    );
    return {
      position: [0, 0, 0] as Vector3,
      rotation: [0, 0, 0] as Vector3,
      scale: [1, 1, 1] as Vector3,
      opacity: 1,
    };
  }

  // Знаходимо елемент з потрібним індексом
  const elementAnimation = targetStep.elements.find(
    (el) => el.elementIndex === elementIndex,
  );
  if (!elementAnimation) {
    console.warn(
      `🚨 Елемент з індексом ${elementIndex} не знайдено в кроці ${targetStepIndex}`,
    );
    return {
      position: [0, 0, 0] as Vector3,
      rotation: [0, 0, 0] as Vector3,
      scale: [1, 1, 1] as Vector3,
      opacity: 1,
    };
  }

  // Функція для отримання значення з властивості
  const getValue = (
    property: unknown,
    defaultValue: Vector3 | number,
  ): Vector3 | number => {
    if (!property) return defaultValue;

    if (
      typeof property === "object" &&
      property !== null &&
      "from" in property &&
      "to" in property
    ) {
      const animProp = property as {
        from: Vector3 | number;
        to: Vector3 | number;
      };
      return useFromValues ? animProp.from : animProp.to;
    }

    return property as Vector3 | number;
  };

  const result = {
    position: getValue(elementAnimation.position, [
      0, 0, 0,
    ] as Vector3) as Vector3,
    rotation: getValue(elementAnimation.rotation, [
      0, 0, 0,
    ] as Vector3) as Vector3,
    scale: getValue(elementAnimation.scale, [1, 1, 1] as Vector3) as Vector3,
    opacity: getValue(elementAnimation.opacity, 1) as number,
  };

  return result;
};

export { dataBoardsAll as dataBoardsAll };
