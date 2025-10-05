import { Text } from "@react-three/drei";
import Experience from "@/shared/components/ThreeScene/Experience";

export function Person({
  assetPath,
  name,
  role,
  description,
  opacity = 1,
}: {
  assetPath: string;
  name: string;
  role?: string;
  description?: string;
  opacity?: number;
}) {
  const photoW = 6;
  const photoH = 4;
  const infoW = 7;
  const gap = 1.2;

  return (
    <group>
      {/* Фото з градієнтом і блюром */}
      <group position={[-(photoW + gap) / 2 + photoW / 2, 0, 0]}>
        <Experience assetPath={assetPath} opacity={opacity} />
      </group>

      {/* Інфо блок */}
      <group position={[(photoW + infoW) / 2 - infoW / 2, photoH / 2, 0]}>
        <Text
          font="/fonts/Poppins-Bold.ttf"
          fontSize={0.8}
          color="#FFF"
          anchorX="left"
          anchorY="top"
          maxWidth={infoW}
          fillOpacity={opacity}
        >
          {name}
        </Text>
        {role && (
          <Text
            font="/fonts/Poppins-Medium.ttf"
            fontSize={0.32}
            color="#66D6FF"
            anchorX="left"
            anchorY="top"
            position={[0, -1, 0]}
            maxWidth={infoW}
            fillOpacity={opacity}
          >
            {role}
          </Text>
        )}
        {description && (
          <Text
            font="/fonts/Poppins-Medium.ttf"
            fontSize={0.32}
            color="#FFF"
            anchorX="left"
            anchorY="top"
            position={[0, -1.7, 0]}
            maxWidth={infoW}
            fillOpacity={opacity}
          >
            {description}
          </Text>
        )}
      </group>
    </group>
  );
}
