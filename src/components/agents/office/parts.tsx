"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

// Building blocks for the 3D agent office: seated people, their desks, and the room.
// Everything is made from simple shapes so nothing has to be downloaded.

export type Look = {
  skin: string;
  hair: string;
  shirt: string;
  style: "short" | "long" | "bun" | "curly" | "bald";
};
export type Mood = "idle" | "working" | "alert";

const PANTS = "#2E3238";
const CHAIR = "#3A3F47";
const METAL = "#3A3F47";
const DESK = "#FAFAF7";
const LAPTOP = "#C9CDD3";
const GOLD = "#D9AE4F";

type V3 = [number, number, number];

function Mat({ color, emissive, intensity = 0 }: { color: string; emissive?: string; intensity?: number }) {
  return <meshStandardMaterial color={color} roughness={0.75} metalness={0.02} emissive={emissive ?? "#000000"} emissiveIntensity={intensity} />;
}

function Hair({ look }: { look: Look }) {
  if (look.style === "bald") return null;
  if (look.style === "curly") {
    return (
      <mesh castShadow position={[0, 0.05, -0.02]} scale={[1, 0.88, 1]}>
        <sphereGeometry args={[0.235, 20, 16]} />
        <Mat color={look.hair} />
      </mesh>
    );
  }
  return (
    <group>
      {/* A cap of hair over the top and back of the head */}
      <mesh castShadow position={[0, 0.015, -0.005]} rotation={[-0.45, 0, 0]}>
        <sphereGeometry args={[0.202, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <Mat color={look.hair} />
      </mesh>
      {look.style === "long" && (
        <mesh castShadow position={[0, -0.13, -0.1]}>
          <boxGeometry args={[0.36, 0.34, 0.14]} />
          <Mat color={look.hair} />
        </mesh>
      )}
      {look.style === "bun" && (
        <mesh castShadow position={[0, 0.17, -0.12]}>
          <sphereGeometry args={[0.085, 16, 12]} />
          <Mat color={look.hair} />
        </mesh>
      )}
    </group>
  );
}

// A person sitting on an office chair, facing +z. Arms type when working,
// the head looks around when idle, one arm lifts to pass work on, and on an
// urgent call a phone goes to the ear.
export function Person({
  look,
  mood,
  gesture,
  reduce,
  phase = 0,
  badge,
}: {
  look: Look;
  mood: Mood;
  gesture: number;
  reduce: boolean;
  phase?: number;
  badge?: boolean;
}) {
  const head = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Mesh>(null);
  const lift = useRef<{ key: number; at: number }>({ key: gesture, at: -10 });

  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    const t = now + phase;
    if (lift.current.key !== gesture) lift.current = { key: gesture, at: now };

    let left = -1.2;
    let right = -1.2;
    let rightZ = 0;
    let nod = 0;
    let turn = 0;
    if (mood === "working") {
      nod = 0.16;
      if (!reduce) {
        left += Math.sin(t * 13) * 0.07;
        right += Math.sin(t * 13 + Math.PI) * 0.07;
        nod += Math.sin(t * 1.7) * 0.03;
      }
    } else if (mood === "idle" && !reduce) {
      turn = Math.sin(t * 0.45) * 0.35;
      nod = -0.04 + Math.sin(t * 0.3) * 0.03;
    }
    if (mood === "alert") {
      right = -2.9;
      rightZ = 0;
      nod = 0.05;
      turn = -0.15;
    }
    const since = now - lift.current.at;
    if (!reduce && since < 0.9) {
      const k = Math.sin((since / 0.9) * Math.PI);
      left += (-2.5 - left) * k;
    }

    if (armL.current) armL.current.rotation.x = left;
    if (armR.current) {
      armR.current.rotation.x = right;
      armR.current.rotation.z = rightZ;
    }
    if (head.current) {
      head.current.rotation.x = nod;
      head.current.rotation.y = turn;
    }
    if (torso.current && !reduce) torso.current.scale.y = 1 + Math.sin(t * 1.6) * 0.012;
  });

  return (
    <group>
      {/* Chair */}
      <mesh castShadow position={[0, 0.46, 0]}>
        <boxGeometry args={[0.52, 0.07, 0.5]} />
        <Mat color={CHAIR} />
      </mesh>
      <mesh castShadow position={[0, 0.82, -0.25]}>
        <boxGeometry args={[0.52, 0.62, 0.07]} />
        <Mat color={CHAIR} />
      </mesh>
      <mesh position={[0, 0.23, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.42, 10]} />
        <Mat color={METAL} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.04, 20]} />
        <Mat color={METAL} />
      </mesh>

      {/* Legs */}
      {[-0.11, 0.11].map((x) => (
        <group key={x}>
          <mesh castShadow position={[x, 0.55, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.085, 0.3, 6, 12]} />
            <Mat color={PANTS} />
          </mesh>
          <mesh castShadow position={[x, 0.3, 0.34]}>
            <capsuleGeometry args={[0.075, 0.3, 6, 12]} />
            <Mat color={PANTS} />
          </mesh>
          <mesh castShadow position={[x, 0.06, 0.4]}>
            <boxGeometry args={[0.13, 0.08, 0.22]} />
            <Mat color="#1F2226" />
          </mesh>
        </group>
      ))}

      {/* Body */}
      <mesh ref={torso} castShadow position={[0, 0.86, 0]} scale={[1.08, 1, 0.82]}>
        <capsuleGeometry args={[0.2, 0.26, 8, 16]} />
        <Mat color={look.shirt} />
      </mesh>
      {/* A gold badge marks an AI agent */}
      {badge && (
        <mesh position={[0.1, 0.98, 0.17]} rotation={[-0.15, 0, 0]}>
          <boxGeometry args={[0.08, 0.1, 0.012]} />
          <Mat color={GOLD} emissive={GOLD} intensity={0.6} />
        </mesh>
      )}
      <mesh position={[0, 1.14, 0]}>
        <cylinderGeometry args={[0.065, 0.07, 0.1, 12]} />
        <Mat color={look.skin} />
      </mesh>

      {/* Arms, pivoting at the shoulders */}
      {[
        { side: -1, ref: armL },
        { side: 1, ref: armR },
      ].map(({ side, ref }) => (
        <group key={side} ref={ref} position={[side * 0.25, 1.03, 0]} rotation={[-1.2, 0, 0]}>
          <mesh castShadow position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.068, 0.22, 6, 12]} />
            <Mat color={look.shirt} />
          </mesh>
          <mesh castShadow position={[0, -0.33, 0]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <Mat color={look.skin} />
          </mesh>
          {side === 1 && mood === "alert" && (
            <mesh position={[0, -0.36, 0.05]}>
              <boxGeometry args={[0.06, 0.13, 0.02]} />
              <Mat color="#1F2226" />
            </mesh>
          )}
        </group>
      ))}

      {/* Head */}
      <group ref={head} position={[0, 1.31, 0.01]}>
        <mesh castShadow>
          <sphereGeometry args={[0.19, 24, 18]} />
          <Mat color={look.skin} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.185, -0.01, 0]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <Mat color={look.skin} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.068, 0.02, 0.172]}>
            <sphereGeometry args={[0.024, 10, 8]} />
            <Mat color="#1B1D21" />
          </mesh>
        ))}
        <mesh position={[0, -0.07, 0.178]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.06, 0.012, 0.01]} />
          <Mat color="#7A4A3A" />
        </mesh>
        <Hair look={look} />
      </group>
    </group>
  );
}

// A desk with a laptop and a mug, in front of a seated person.
export function Desk({ width = 1.2, working, laptops = [0], mug }: { width?: number; working: boolean; laptops?: number[]; mug?: string }) {
  return (
    <group position={[0, 0, 0.52]}>
      <mesh castShadow receiveShadow position={[0, 0.74, 0]}>
        <boxGeometry args={[width, 0.05, 0.64]} />
        <Mat color={DESK} />
      </mesh>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} castShadow position={[(sx * (width - 0.08)) / 2, 0.36, (sz * 0.56) / 2]}>
            <boxGeometry args={[0.04, 0.72, 0.04]} />
            <Mat color={METAL} />
          </mesh>
        )),
      )}
      {laptops.map((x) => (
        <group key={x} position={[x, 0.77, -0.06]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.02, 0.28]} />
            <Mat color={LAPTOP} />
          </mesh>
          {/* The lid, tipped back so its glowing badge faces the room */}
          <group position={[0, 0.01, 0.14]} rotation={[0.32, 0, 0]}>
            <mesh castShadow position={[0, 0.135, 0]}>
              <boxGeometry args={[0.42, 0.27, 0.014]} />
              <Mat color={LAPTOP} />
            </mesh>
            <mesh position={[0, 0.135, 0.009]}>
              <circleGeometry args={[0.035, 20]} />
              <Mat color={working ? GOLD : "#AEB3BA"} emissive={GOLD} intensity={working ? 1.4 : 0} />
            </mesh>
            <mesh position={[0, 0.135, -0.009]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.38, 0.23]} />
              <Mat color={working ? "#FFF4D6" : "#2A2E35"} emissive={working ? "#FFE7A8" : "#000000"} intensity={working ? 0.9 : 0} />
            </mesh>
          </group>
        </group>
      ))}
      {mug && (
        <mesh castShadow position={[width / 2 - 0.16, 0.81, -0.12]}>
          <cylinderGeometry args={[0.04, 0.036, 0.09, 14]} />
          <Mat color={mug} />
        </mesh>
      )}
    </group>
  );
}

// A counter with a tray, for the inbox and for finished work.
export function Counter({ tint }: { tint: string }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
        <boxGeometry args={[1.1, 0.9, 0.6]} />
        <Mat color="#E4E1D9" />
      </mesh>
      <mesh castShadow position={[0, 0.93, 0]}>
        <boxGeometry args={[0.7, 0.06, 0.42]} />
        <Mat color={tint} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} castShadow position={[0.02 * i, 0.975 + i * 0.012, 0]} rotation={[0, 0.08 * i, 0]}>
          <boxGeometry args={[0.44, 0.01, 0.31]} />
          <Mat color="#FFFFFF" />
        </mesh>
      ))}
    </group>
  );
}

export function Plant({ position, scale = 1 }: { position: V3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.2, 0.16, 0.44, 16]} />
        <Mat color="#D8D2C6" />
      </mesh>
      <mesh castShadow position={[0, 0.72, 0]}>
        <icosahedronGeometry args={[0.36, 1]} />
        <Mat color="#5F7F5B" />
      </mesh>
      <mesh castShadow position={[0.12, 1.0, 0.05]}>
        <icosahedronGeometry args={[0.22, 1]} />
        <Mat color="#6E8F69" />
      </mesh>
    </group>
  );
}

// Floor, two walls with windows, and a rug under the agents.
export function Room({ width, depth, rug }: { width: number; depth: number; rug: { x: number; z: number; w: number; d: number } }) {
  const back = -depth / 2;
  const left = -width / 2;
  const windows = Math.max(2, Math.floor(width / 4));
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <Mat color="#ECEAE4" />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[rug.x, 0.005, rug.z]}>
        <planeGeometry args={[rug.w, rug.d]} />
        <Mat color="#F3E6C3" />
      </mesh>
      <mesh receiveShadow position={[0, 1.35, back - 0.06]}>
        <boxGeometry args={[width, 2.7, 0.12]} />
        <Mat color="#F7F6F2" />
      </mesh>
      <mesh receiveShadow position={[left - 0.06, 1.35, 0]}>
        <boxGeometry args={[0.12, 2.7, depth + 0.12]} />
        <Mat color="#F1EFEA" />
      </mesh>
      {Array.from({ length: windows }, (_, i) => {
        const x = left + (width / windows) * (i + 0.5);
        return (
          <group key={i} position={[x, 1.6, back + 0.01]}>
            <mesh>
              <boxGeometry args={[1.5, 1.1, 0.03]} />
              <Mat color="#CFD5DB" />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[1.38, 0.98]} />
              <Mat color="#E8F0F6" emissive="#E8F0F6" intensity={0.35} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
