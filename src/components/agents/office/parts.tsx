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

// How a person is posed this frame. Whoever moves the person writes it;
// Body reads it every frame.
export type Pose = {
  sit: number; // 1 seated, 0 standing
  walk: number; // walk cycle, in radians
  stride: number; // 0 still, 1 walking
  carry: number; // arms out front, holding a sheet
  held: number; // picked up, legs dangling
  wave: number; // right hand up, waving
  lift: number; // left arm up, passing work on
  mood: Mood;
};
export const restingPose = (mood: Mood = "idle"): Pose => ({ sit: 1, walk: 0, stride: 0, carry: 0, held: 0, wave: 0, lift: 0, mood });

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// A person facing +z. Seated, the arms type when working and the head looks
// around when idle; on an urgent call a phone goes to the ear. Standing, they
// walk, carry a sheet, wave, or dangle when picked up.
export function Body({
  look,
  poseRef,
  reduce,
  phase = 0,
  badge,
}: {
  look: Look;
  poseRef: React.RefObject<Pose>;
  reduce: boolean;
  phase?: number;
  badge?: boolean;
}) {
  const hips = useRef<THREE.Group>(null);
  const thighs = useRef<(THREE.Group | null)[]>([]);
  const knees = useRef<(THREE.Group | null)[]>([]);
  const arms = useRef<(THREE.Group | null)[]>([]);
  const head = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Mesh>(null);
  const phone = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const p = poseRef.current;
    if (!p) return;
    const t = clock.elapsedTime + phase;
    const { sit, stride, held } = p;
    const s = Math.sin(p.walk);

    // Seated arms and head
    let seatL = -1.2;
    let seatR = -1.2;
    let nod = 0;
    let turn = 0;
    const alert = p.mood === "alert" && sit > 0.5;
    if (p.mood === "working") {
      nod = 0.16;
      if (!reduce) {
        seatL += Math.sin(t * 13) * 0.07;
        seatR += Math.sin(t * 13 + Math.PI) * 0.07;
        nod += Math.sin(t * 1.7) * 0.03;
      }
    } else if (p.mood === "idle" && !reduce) {
      turn = Math.sin(t * 0.45) * 0.35;
      nod = -0.04 + Math.sin(t * 0.3) * 0.03;
    }
    if (alert) {
      seatR = -2.9;
      nod = 0.05;
      turn = -0.15;
    }
    // Standing arms swing against the legs
    const standL = s * 0.5 * stride;
    const standR = -s * 0.5 * stride;
    let armL = mix(standL, seatL, sit);
    let armR = mix(standR, seatR, sit);
    armL = mix(armL, -1.05, p.carry);
    armR = mix(armR, -1.05, p.carry);
    armL = mix(armL, -2.5, p.lift);
    let armRz = 0;
    let armLz = 0;
    if (held > 0) {
      const flap = reduce ? 0 : Math.sin(t * 9) * 0.25;
      armL = mix(armL, -0.35, held);
      armR = mix(armR, -0.35, held);
      armLz = -(1.1 + flap) * held;
      armRz = (1.1 - flap) * held;
    }
    if (p.wave > 0) {
      armR = mix(armR, -2.85, p.wave);
      armRz = mix(armRz, reduce ? 0.2 : 0.2 + Math.sin(t * 11) * 0.35, p.wave);
    }

    if (hips.current) hips.current.position.y = mix(0.88, 0.55, sit) + Math.abs(s) * 0.035 * stride;
    const dangle = reduce ? 0 : Math.sin(t * 6) * 0.3 * held;
    [0, 1].forEach((i) => {
      const side = i === 0 ? 1 : -1;
      const thigh = thighs.current[i];
      const knee = knees.current[i];
      const swing = -side * s * 0.55 * stride + side * dangle;
      const bend = Math.max(0, side * s) * 0.75 * stride + held * 0.4;
      if (thigh) thigh.rotation.x = mix(swing, -Math.PI / 2, sit);
      if (knee) knee.rotation.x = mix(bend, Math.PI / 2, sit);
    });
    const [left, right] = arms.current;
    if (left) {
      left.rotation.x = armL;
      left.rotation.z = armLz;
    }
    if (right) {
      right.rotation.x = armR;
      right.rotation.z = armRz;
    }
    if (phone.current) phone.current.visible = alert;
    if (head.current) {
      head.current.rotation.x = mix(mix(0.04, nod, sit), 0.32, held);
      head.current.rotation.y = mix(0, turn, sit);
    }
    if (torso.current && !reduce) torso.current.scale.y = 1 + Math.sin(t * 1.6) * 0.012;
  });

  return (
    <group ref={hips} position={[0, 0.55, 0]}>
      {/* Legs, pivoting at the hips and knees */}
      {[-0.11, 0.11].map((x, i) => (
        <group
          key={x}
          ref={(el) => {
            thighs.current[i] = el;
          }}
          position={[x, 0, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <mesh castShadow position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.085, 0.26, 6, 12]} />
            <Mat color={PANTS} />
          </mesh>
          <group
            ref={(el) => {
              knees.current[i] = el;
            }}
            position={[0, -0.4, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <mesh castShadow position={[0, -0.19, 0]}>
              <capsuleGeometry args={[0.075, 0.26, 6, 12]} />
              <Mat color={PANTS} />
            </mesh>
            <mesh castShadow position={[0, -0.42, 0.05]}>
              <boxGeometry args={[0.13, 0.08, 0.22]} />
              <Mat color="#1F2226" />
            </mesh>
          </group>
        </group>
      ))}

      {/* Body */}
      <mesh ref={torso} castShadow position={[0, 0.31, 0]} scale={[1.08, 1, 0.82]}>
        <capsuleGeometry args={[0.2, 0.26, 8, 16]} />
        <Mat color={look.shirt} />
      </mesh>
      {/* A gold badge marks an AI agent */}
      {badge && (
        <mesh position={[0.1, 0.43, 0.17]} rotation={[-0.15, 0, 0]}>
          <boxGeometry args={[0.08, 0.1, 0.012]} />
          <Mat color={GOLD} emissive={GOLD} intensity={0.6} />
        </mesh>
      )}
      <mesh position={[0, 0.59, 0]}>
        <cylinderGeometry args={[0.065, 0.07, 0.1, 12]} />
        <Mat color={look.skin} />
      </mesh>

      {/* Arms, pivoting at the shoulders */}
      {[-1, 1].map((side, i) => (
        <group
          key={side}
          ref={(el) => {
            arms.current[i] = el;
          }}
          position={[side * 0.25, 0.48, 0]}
          rotation={[-1.2, 0, 0]}
        >
          <mesh castShadow position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.068, 0.22, 6, 12]} />
            <Mat color={look.shirt} />
          </mesh>
          <mesh castShadow position={[0, -0.33, 0]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <Mat color={look.skin} />
          </mesh>
          {side === 1 && (
            <mesh ref={phone} visible={false} position={[0, -0.36, 0.05]}>
              <boxGeometry args={[0.06, 0.13, 0.02]} />
              <Mat color="#1F2226" />
            </mesh>
          )}
        </group>
      ))}

      {/* Head */}
      <group ref={head} position={[0, 0.76, 0.01]}>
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
        <mesh position={[0, -0.07, 0.178]}>
          <boxGeometry args={[0.06, 0.012, 0.01]} />
          <Mat color="#7A4A3A" />
        </mesh>
        <Hair look={look} />
      </group>
    </group>
  );
}

// An office chair. It turns a little and rolls back when its person is away.
export function Chair({ awayRef }: { awayRef?: React.RefObject<number> }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const away = awayRef?.current ?? 0;
    if (ref.current) {
      ref.current.position.z = -0.14 * away;
      ref.current.rotation.y = 0.45 * away;
    }
  });
  return (
    <group ref={ref}>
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
    </group>
  );
}

// Someone who stays at their desk: the people on your team.
export function Person({ look, mood, gesture, reduce, phase = 0 }: { look: Look; mood: Mood; gesture: number; reduce: boolean; phase?: number }) {
  const pose = useRef<Pose>(restingPose(mood));
  const lift = useRef<{ key: number; at: number }>({ key: gesture, at: -10 });
  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    if (lift.current.key !== gesture) lift.current = { key: gesture, at: now };
    const since = now - lift.current.at;
    pose.current.mood = mood;
    pose.current.lift = !reduce && since < 0.9 ? Math.sin((since / 0.9) * Math.PI) : 0;
  });
  return (
    <group>
      <Chair />
      <Body look={look} poseRef={pose} reduce={reduce} phase={phase} />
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
export function Room({
  width,
  back,
  front,
  windows,
  rug,
}: {
  width: number;
  back: number;
  front: number;
  windows: number[];
  rug: { x: number; z: number; w: number; d: number };
}) {
  const left = -width / 2;
  const depth = front - back;
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (back + front) / 2]}>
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
      <mesh receiveShadow position={[left - 0.06, 1.35, (back + front) / 2]}>
        <boxGeometry args={[0.12, 2.7, depth + 0.12]} />
        <Mat color="#F1EFEA" />
      </mesh>
      {windows.map((x) => (
        <group key={x} position={[x, 1.6, back + 0.01]}>
          <mesh>
            <boxGeometry args={[1.5, 1.1, 0.03]} />
            <Mat color="#CFD5DB" />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[1.38, 0.98]} />
            <Mat color="#E8F0F6" emissive="#E8F0F6" intensity={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// A coffee counter against the back wall.
export function CoffeeBar() {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
        <boxGeometry args={[1.2, 0.9, 0.5]} />
        <Mat color="#E4E1D9" />
      </mesh>
      <mesh castShadow position={[0.38, 1.04, -0.05]}>
        <boxGeometry args={[0.3, 0.28, 0.28]} />
        <Mat color="#2E3238" />
      </mesh>
      <mesh position={[0.38, 0.99, 0.095]}>
        <boxGeometry args={[0.12, 0.05, 0.02]} />
        <Mat color={GOLD} emissive={GOLD} intensity={0.5} />
      </mesh>
      {[-0.35, -0.18].map((x, i) => (
        <mesh key={x} castShadow position={[x, 0.95, 0.05]}>
          <cylinderGeometry args={[0.045, 0.04, 0.1, 14]} />
          <Mat color={i ? "#9A6B5B" : "#FFFFFF"} />
        </mesh>
      ))}
    </group>
  );
}

// A low bookshelf against the back wall.
export function Shelf() {
  const books = ["#5B5F8A", "#9A6B5B", "#4F6B5A", "#D9AE4F", "#6B6F76", "#33405A", "#B97E55"];
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.6, 0]}>
        <boxGeometry args={[1.2, 1.2, 0.36]} />
        <Mat color="#E4E1D9" />
      </mesh>
      {[0.35, 0.85].map((y, row) =>
        books.map((color, i) => (
          <mesh key={`${row}${i}`} castShadow position={[-0.45 + i * 0.13 + row * 0.03, y + 0.13, 0.08]}>
            <boxGeometry args={[0.09, 0.26 - ((i + row) % 3) * 0.04, 0.24]} />
            <Mat color={color} />
          </mesh>
        )),
      )}
    </group>
  );
}
