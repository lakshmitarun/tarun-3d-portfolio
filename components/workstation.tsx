"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox, ContactShadows } from "@react-three/drei";
import { useRef } from "react";
import type { Group } from "three";
function Laptop() {
  const ref = useRef<Group>(null);
  useFrame(({ pointer, clock }, delta) => {
    if (!ref.current) return;
    const t = 1 - Math.exp(-3 * delta);
    ref.current.rotation.y +=
      (pointer.x * 0.17 - 0.24 - ref.current.rotation.y) * t;
    ref.current.rotation.x +=
      (-pointer.y * 0.07 + 0.12 - ref.current.rotation.x) * t;
    ref.current.position.y = Math.sin(clock.elapsedTime * 0.6) * 0.06;
  });
  return (
    <group ref={ref} rotation={[0.12, -0.24, 0]}>
      <Float speed={1} rotationIntensity={0.02} floatIntensity={0.1}>
        <group rotation={[-0.12, 0, 0]}>
          <RoundedBox
            args={[3.65, 2.35, 0.13]}
            radius={0.09}
            position={[0, 0.55, 0]}
          >
            <meshStandardMaterial
              color="#26283c"
              metalness={0.75}
              roughness={0.3}
            />
          </RoundedBox>
          <mesh position={[0, 0.55, 0.074]}>
            <planeGeometry args={[3.38, 2.08]} />
            <meshStandardMaterial
              color="#080c1b"
              emissive="#080e28"
              emissiveIntensity={0.8}
            />
          </mesh>
          {Array.from({ length: 11 }, (_, i) => (
            <group key={i} position={[-1.35, 1.27 - i * 0.14, 0.086]}>
              {Array.from({ length: 3 }, (_, j) => (
                <mesh key={j} position={[j * 0.69 + (i % 3) * 0.1, 0, 0]}>
                  <planeGeometry
                    args={[0.24 + ((i * 3 + j) % 4) * 0.11, 0.026]}
                  />
                  <meshBasicMaterial
                    color={["#8b7cf6", "#62c4dd", "#77c8a3"][(i + j) % 3]}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>
        <group position={[0, -0.76, 0.84]}>
          <RoundedBox args={[3.9, 0.13, 2.55]} radius={0.07}>
            <meshStandardMaterial
              color="#33364c"
              metalness={0.8}
              roughness={0.32}
            />
          </RoundedBox>
          {Array.from({ length: 5 }, (_, r) =>
            Array.from({ length: 13 }, (_, c) => (
              <mesh
                key={`${r}-${c}`}
                position={[-1.58 + c * 0.26, 0.08, -0.83 + r * 0.23]}
              >
                <boxGeometry args={[0.21, 0.024, 0.17]} />
                <meshStandardMaterial
                  color="#151725"
                  emissive="#38335e"
                  emissiveIntensity={0.23}
                />
              </mesh>
            )),
          )}
          <mesh position={[0, 0.075, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.1, 0.55]} />
            <meshStandardMaterial
              color="#292d42"
              metalness={0.7}
              roughness={0.4}
            />
          </mesh>
        </group>
      </Float>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          rotation={[1.1 + i * 0.3, 0.25, 0.2 + i * 0.35]}
          position={[0, -0.2, 0]}
        >
          <torusGeometry args={[2.8 + i * 0.38, 0.008, 8, 128]} />
          <meshBasicMaterial
            color={i ? "#324b65" : "#53467d"}
            transparent
            opacity={0.45}
          />
        </mesh>
      ))}
    </group>
  );
}
export default function Workstation({
  active,
  onReady,
  onFailure,
}: {
  active: boolean;
  onReady: () => void;
  onFailure: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 2.5, 7], fov: 42 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      onCreated={({ gl }) => {
        gl.setClearColor("#08090d", 0);
        gl.domElement.addEventListener("webglcontextlost", onFailure, {
          once: true,
        });
        onReady();
      }}
    >
      <ambientLight intensity={1.2} />
      <directionalLight position={[2, 5, 4]} intensity={3} color="#b5b0ff" />
      <pointLight position={[-4, 0, 2]} intensity={18} color="#6366f1" />
      <pointLight position={[4, 1, 1]} intensity={12} color="#22d3ee" />
      <Laptop />
      {Array.from({ length: 12 }, (_, i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 3.1) * 3.2, Math.cos(i * 1.7) * 1.8, -1.5]}
        >
          <sphereGeometry args={[0.012, 6, 6]} />
          <meshBasicMaterial color="#8b88b3" transparent opacity={0.5} />
        </mesh>
      ))}
      <ContactShadows
        position={[0, -1.35, 0]}
        opacity={0.35}
        scale={10}
        blur={3}
        far={4}
        frames={1}
      />
    </Canvas>
  );
}
