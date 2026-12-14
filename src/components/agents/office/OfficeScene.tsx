"use client";

import React, { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { cn } from "@/lib/utils";
import { Counter, Desk, Person, Plant, Room, type Look, type Mood } from "./parts";
import { activity, snapshot, type Live, type Spot } from "./schedule";

// The agent office in 3D: people at desks, work cards moving between them.
// Loaded only in the browser, only when the office is near the screen.

type V3 = [number, number, number];
type AgentSpot = "coord" | "care" | "desk" | "content" | "reports";

const SEATS: Record<AgentSpot, { x: number; z: number; look: Look; name: string; short: string; mug: string }> = {
  coord: { x: -3.2, z: -0.4, name: "Coordinator", short: "Coordinator", mug: "#D9AE4F", look: { skin: "#C68E5F", hair: "#1E1A17", shirt: "#33405A", style: "short" } },
  care: { x: -0.85, z: -1.5, name: "Prayer and care", short: "Care", mug: "#9A6B5B", look: { skin: "#B97E55", hair: "#241C16", shirt: "#9A6B5B", style: "long" } },
  desk: { x: 1.65, z: -1.5, name: "Front desk", short: "Front desk", mug: "#4F6B5A", look: { skin: "#D2A27A", hair: "#2B211B", shirt: "#4F6B5A", style: "short" } },
  content: { x: -0.85, z: 1.0, name: "Discipleship", short: "Content", mug: "#5B5F8A", look: { skin: "#A8714C", hair: "#1B1714", shirt: "#5B5F8A", style: "bun" } },
  reports: { x: 1.65, z: 1.0, name: "Missions reports", short: "Reports", mug: "#6B6F76", look: { skin: "#8D5B3C", hair: "#16120F", shirt: "#6B6F76", style: "curly" } },
};
const TEAM = { x: 4.2, z: -0.35 };
const TEAM_PEOPLE: { dx: number; look: Look }[] = [
  { dx: -0.48, look: { skin: "#B07850", hair: "#8A8580", shirt: "#EDEAE2", style: "short" } },
  { dx: 0.48, look: { skin: "#C99470", hair: "#1F1A16", shirt: "#3E4A5C", style: "long" } },
];
const INBOX = { x: -5.1, z: 0.75 };
const DONE = { x: 5.95, z: 0.95 };

// What the camera keeps in frame: the counters, desks, chairs, and the tops of the labels.
const FRAME: THREE.Vector3[] = (
  [
    [INBOX.x - 0.6, 0, INBOX.z + 0.35],
    [INBOX.x - 0.6, 1.7, INBOX.z],
    [-3.8, 0, 0.5],
    [-3.2, 2.25, -0.4],
    [-1.45, 0, 1.85],
    [2.25, 0, 1.85],
    [-1.2, 0, -1.85],
    [2.0, 0, -1.85],
    [-0.85, 2.25, -1.5],
    [1.65, 2.25, -1.5],
    [4.2, 2.25, -0.35],
    [5.3, 0, 0.5],
    [DONE.x + 0.6, 0, DONE.z + 0.35],
    [DONE.x + 0.6, 1.7, DONE.z],
  ] as V3[]
).map((p) => new THREE.Vector3(...p));
const CENTER = new THREE.Vector3(0.4, 0.9, 0);

function view(aspect: number) {
  const portrait = aspect < 1.25;
  return { azimuth: portrait ? 1.0 : 0.3, elevation: portrait ? 0.9 : 0.6 };
}

// Points the camera so every desk and label fits, centred.
function Rig() {
  const get = useThree((s) => s.get);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  // Runs again once the orbit controls exist, so they aim where the camera does.
  const ready = useThree((s) => s.controls !== null);
  useEffect(() => {
    const { camera, controls } = get();
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = width / height;
    const { azimuth, elevation } = view(aspect);
    const dir = new THREE.Vector3(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), Math.cos(azimuth) * Math.cos(elevation));
    const right = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
    const up = dir.clone().cross(right).normalize();
    const tanV = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const tanH = tanV * aspect;
    const target = CENTER.clone();
    const fit = () =>
      FRAME.reduce((most, point) => {
        const r = point.clone().sub(target);
        const depth = r.dot(dir);
        return Math.max(most, depth + Math.abs(r.dot(right)) / tanH, depth + Math.abs(r.dot(up)) / tanV);
      }, 0);
    let distance = 0;
    for (let pass = 0; pass < 4; pass++) {
      distance = fit();
      // Shift the target toward the middle of what is on screen.
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const point of FRAME) {
        const r = point.clone().sub(target);
        const depth = distance - r.dot(dir);
        const x = r.dot(right) / (depth * tanH);
        const y = r.dot(up) / (depth * tanV);
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
      target.addScaledVector(right, ((minX + maxX) / 2) * tanH * distance).addScaledVector(up, ((minY + maxY) / 2) * tanV * distance);
    }
    distance = fit() * 1.04;
    cam.position.copy(target).addScaledVector(dir, distance);
    cam.lookAt(target);
    const orbit = controls as unknown as { target: THREE.Vector3; minDistance: number; maxDistance: number; update: () => void } | null;
    if (orbit) {
      orbit.target.copy(target);
      orbit.minDistance = distance * 0.45;
      orbit.maxDistance = distance;
      orbit.update();
    }
  }, [get, width, height, ready]);
  return null;
}

// On phones a vertical swipe scrolls the page, a sideways drag turns the view,
// and a pinch zooms. The mouse wheel keeps scrolling the page.
function TouchScroll() {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { events, gl } = get();
    const element = (events.connected as HTMLElement | undefined) ?? gl.domElement;
    element.style.touchAction = "pan-y";
    const parent = element.parentElement;
    const keepScrolling = (event: WheelEvent) => event.stopPropagation();
    parent?.addEventListener("wheel", keepScrolling, { capture: true });
    return () => parent?.removeEventListener("wheel", keepScrolling, { capture: true });
  }, [get]);
  return null;
}

function Controls() {
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const { azimuth, elevation } = view(width / height);
  const polar = Math.PI / 2 - elevation;
  return (
    <>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom
        enableDamping
        dampingFactor={0.12}
        rotateSpeed={0.55}
        minAzimuthAngle={azimuth - 0.6}
        maxAzimuthAngle={azimuth + 0.6}
        minPolarAngle={polar - 0.25}
        maxPolarAngle={Math.min(polar + 0.2, 1.2)}
      />
      <TouchScroll />
    </>
  );
}

const FLIGHT = 1.0;
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

// A sheet of work. It arcs to wherever its task is now.
function Card({ to, urgent, spin, reduce }: { to: V3; urgent?: boolean; spin: number; reduce: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const flight = useRef<{ from: THREE.Vector3; to: THREE.Vector3; at: number } | null>(null);
  const [tx, ty, tz] = to;

  useFrame(({ clock }) => {
    const card = ref.current;
    if (!card) return;
    const now = clock.elapsedTime;
    let f = flight.current;
    if (!f || f.to.x !== tx || f.to.y !== ty || f.to.z !== tz) {
      const from = f ? card.position.clone() : new THREE.Vector3(tx, ty + 2.4, tz);
      f = flight.current = { from, to: new THREE.Vector3(tx, ty, tz), at: now };
    }
    const k = reduce ? 1 : Math.min(1, (now - f.at) / FLIGHT);
    const e = ease(k);
    card.position.lerpVectors(f.from, f.to, e);
    card.position.y += Math.sin(Math.PI * k) * Math.min(1.3, 0.35 + f.from.distanceTo(f.to) * 0.2);
    card.rotation.y = spin + (1 - e) * 0.9;
    const scale = 1 + Math.sin(Math.PI * k) * 0.35;
    card.scale.setScalar(scale);
  });

  const band = urgent ? "#C0392B" : "#D9AE4F";
  return (
    <group ref={ref} position={[tx, ty + 2.4, tz]}>
      <mesh castShadow>
        <boxGeometry args={[0.34, 0.016, 0.25]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.0095, -0.085]}>
        <boxGeometry args={[0.34, 0.003, 0.07]} />
        <meshStandardMaterial color={band} emissive={band} emissiveIntensity={0.35} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-0.03 + (i === 2 ? -0.04 : 0), 0.0095, -0.01 + i * 0.045]}>
          <boxGeometry args={[i === 2 ? 0.16 : 0.24, 0.002, 0.014]} />
          <meshStandardMaterial color="#C9CDD3" />
        </mesh>
      ))}
    </group>
  );
}

type Tone = "idle" | "busy" | "urgent";
type Label = { id: string; at: V3; name: string; short: string; kind?: string; status: string; tone: Tone };

// Keeps each label over its desk as the camera moves.
type Move = (id: string, x: number, y: number, show: boolean) => void;

function Anchors({ labels, move }: { labels: Label[]; move: Move }) {
  const point = useRef(new THREE.Vector3());
  useFrame(({ camera, size }) => {
    for (const label of labels) {
      const v = point.current.set(...label.at).project(camera);
      move(label.id, ((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height, v.z < 1);
    }
  });
  return null;
}

function Tag({ label, ref }: { label: Label; ref: (element: HTMLDivElement | null) => void }) {
  const { name, short, kind, status, tone } = label;
  return (
    <div ref={ref} className="absolute left-0 top-0 invisible will-change-transform">
      <div
        className={cn(
          "rounded-md bg-sheet ring-1 shadow-[0_1px_2px_rgba(15,17,20,0.08)] whitespace-nowrap select-none px-1.5 py-0.5 lg:px-2 lg:py-1",
          tone === "urgent" ? "ring-danger/60" : tone === "busy" ? "ring-gold" : "ring-rule",
        )}
      >
        <p className="font-semibold leading-tight text-ink text-[10px] sm:text-[11.5px]">
          <span className="sm:hidden">{short}</span>
          <span className="hidden sm:inline">{name}</span>
          {kind && <span className="hidden lg:inline ml-1.5 font-normal text-mist">{kind}</span>}
        </p>
        <p className={cn("hidden lg:block mt-0.5 max-w-[12.5rem] truncate text-[11px] leading-tight", tone === "urgent" ? "text-danger" : "text-graphite")}>{status}</p>
      </div>
    </div>
  );
}

const hash = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 997;

function describe(items: Live[], idle: string) {
  if (items.length === 0) return idle;
  const [first] = items;
  const more = items.length > 1 ? ` +${items.length - 1}` : "";
  return `${first.task.label} · ${first.step.note}${more}`;
}

// The name tags and what each desk is doing at tick t.
function labelsFor(tick: number): Label[] {
  const live = snapshot(tick);
  const at = (spot: Spot) => live.filter((l) => l.step.at === spot);
  const tone = (items: Live[]): Tone => (items.some((l) => l.task.urgent) ? "urgent" : items.length > 0 ? "busy" : "idle");
  const inbox = at("inbox");
  const team = at("people");
  const done = at("out").sort((a, b) => b.since - a.since);
  return [
    { id: "inbox", at: [INBOX.x, 1.6, INBOX.z], name: "Inbox", short: "Inbox", status: inbox.length ? `${inbox[0].task.label}, ${inbox[0].task.who}` : "Empty", tone: inbox.length ? "busy" : "idle" },
    ...(Object.keys(SEATS) as AgentSpot[]).map((spot) => {
      const seat = SEATS[spot];
      const items = at(spot);
      return {
        id: spot,
        at: [seat.x, 2.0, seat.z] as V3,
        name: seat.name,
        short: seat.short,
        kind: "AI agent",
        status: describe(items, spot === "coord" ? "Waiting for work" : "Idle"),
        tone: tone(items),
      };
    }),
    { id: "people", at: [TEAM.x, 2.0, TEAM.z], name: "Your team", short: "Team", kind: "People", status: describe(team, "Nothing to approve"), tone: tone(team) },
    { id: "out", at: [DONE.x, 1.6, DONE.z], name: "Done", short: "Done", status: done.length ? `${done[0].task.label} · ${done[0].step.note}` : "Nothing yet", tone: "idle" },
  ];
}

function World({ tick, reduce, labels, move }: { tick: number; reduce: boolean; labels: Label[]; move: Move }) {
  const live = snapshot(tick);
  const at = (spot: Spot) => live.filter((l) => l.step.at === spot);
  const events = activity(tick, 40);
  const handedOff = (spot: Spot) => events.find((e) => e.from === spot)?.at ?? -1;
  const mood = (items: Live[]): Mood => (items.some((l) => l.task.urgent) ? "alert" : items.length > 0 ? "working" : "idle");

  // Where each card rests: on a counter, or on the desk of whoever has it.
  const cards: { id: string; to: V3; urgent?: boolean }[] = [];
  const place = (spot: Spot, items: Live[]) =>
    items.forEach((l, i) => {
      let to: V3;
      if (spot === "inbox") to = [INBOX.x + i * 0.08, 1.0 + i * 0.02, INBOX.z];
      else if (spot === "out") to = [DONE.x - 0.1 + i * 0.1, 1.0 + i * 0.022, DONE.z + i * 0.02];
      else if (spot === "people") to = [TEAM.x - 0.12 + i * 0.3, 0.79, TEAM.z + 0.66];
      else {
        const seat = SEATS[spot as AgentSpot];
        to = [seat.x - 0.42 + i * 0.05, 0.79 + i * 0.018, seat.z + 0.66];
      }
      cards.push({ id: l.task.id, to, urgent: l.task.urgent });
    });
  for (const spot of ["inbox", "coord", "care", "desk", "content", "reports", "people"] as Spot[]) place(spot, at(spot));
  place(
    "out",
    at("out")
      .sort((a, b) => b.since - a.since)
      .slice(0, 3)
      .reverse(),
  );

  const team = at("people");

  return (
    <>
      <color attach="background" args={["#EFEDE7"]} />
      <hemisphereLight args={["#FFFFFF", "#D8D2C4", 1.35]} />
      <directionalLight
        castShadow
        position={[5, 10, 7]}
        intensity={1.9}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      <Room width={16} depth={8} rug={{ x: 0.4, z: -0.25, w: 5.1, d: 4.9 }} />
      <Plant position={[-6.6, 0, -3.3]} scale={1.1} />
      <Plant position={[6.9, 0, -3.3]} scale={1.2} />
      <Plant position={[-2.0, 0, -3.35]} scale={0.8} />

      <group position={[INBOX.x, 0, INBOX.z]}>
        <Counter tint="#E9DDBD" />
      </group>
      <group position={[DONE.x, 0, DONE.z]}>
        <Counter tint="#D6E4D3" />
      </group>

      {(Object.keys(SEATS) as AgentSpot[]).map((spot, i) => {
        const seat = SEATS[spot];
        const items = at(spot);
        return (
          <group key={spot} position={[seat.x, 0, seat.z]}>
            <Person look={seat.look} mood={mood(items)} gesture={handedOff(spot)} reduce={reduce} phase={i * 1.3} badge />
            <Desk working={items.length > 0} mug={seat.mug} />
          </group>
        );
      })}

      <group position={[TEAM.x, 0, TEAM.z]}>
        {TEAM_PEOPLE.map((p, i) => {
          const urgent = team.some((l) => l.task.urgent);
          // The first person takes urgent calls; both work through approvals.
          const m: Mood = urgent && i === 0 ? "alert" : team.length > 0 ? "working" : "idle";
          return (
            <group key={i} position={[p.dx, 0, 0]}>
              <Person look={p.look} mood={m} gesture={handedOff("people")} reduce={reduce} phase={4 + i * 2.1} />
            </group>
          );
        })}
        <Desk width={2.1} working={team.length > 0} laptops={[-0.48, 0.48]} mug="#D9AE4F" />
      </group>

      {cards.map((c) => (
        <Card key={c.id} to={c.to} urgent={c.urgent} spin={(hash(c.id) - 0.5) * 0.5} reduce={reduce} />
      ))}

      <Anchors labels={labels} move={move} />
    </>
  );
}

export default function OfficeScene({ tick, playing, active, reduce }: { tick: number; playing: boolean; active: boolean; reduce: boolean }) {
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  const labels = labelsFor(tick);
  const move: Move = (id, x, y, show) => {
    const element = refs.current[id];
    const box = element?.parentElement;
    if (!element || !box) return;
    const half = element.offsetWidth / 2 + 6;
    const left = Math.min(Math.max(x, half), box.clientWidth - half);
    element.style.transform = `translate3d(${left.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    element.style.visibility = show ? "visible" : "hidden";
  };
  return (
    <div className="absolute inset-0">
      <Canvas
        shadows="percentage"
        flat
        dpr={[1, 1.75]}
        frameloop={active && playing ? "always" : "demand"}
        camera={{ fov: 30, near: 0.5, far: 120, position: [4, 9, 16] }}
        gl={{ antialias: true, powerPreference: "low-power" }}
      >
        <Controls />
        <Rig />
        <World tick={tick} reduce={reduce} labels={labels} move={move} />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {labels.map((label) => (
          <Tag
            key={label.id}
            label={label}
            ref={(element) => {
              refs.current[label.id] = element;
            }}
          />
        ))}
      </div>
    </div>
  );
}
