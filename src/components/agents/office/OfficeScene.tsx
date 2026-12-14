"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { cn } from "@/lib/utils";
import { Body, Chair, CoffeeBar, Counter, Desk, Person, Plant, Room, Shelf, restingPose, type Look, type Mood, type Pose } from "./parts";
import { SPOT_NAMES, activity, snapshot, type Live, type Spot } from "./schedule";
import type { OfficeSpot } from "./selection";
import { BACK, BOUNDS, COFFEE, DONE, DROP, INBOX, SEAT, SHELF, TEAM, WANDER, free, plan, planHome, type AgentSpot, type P, type Target } from "./walk";

// The agent office in 3D. The AI agents walk finished work over to whoever
// needs it next, take breaks when idle, and can be tapped or picked up.
// Loaded only in the browser, only when the office is near the screen.

type V3 = [number, number, number];

const AGENTS: Record<AgentSpot, { look: Look; short: string; mug: string }> = {
  coord: { short: "Coordinator", mug: "#D9AE4F", look: { skin: "#C68E5F", hair: "#1E1A17", shirt: "#33405A", style: "short" } },
  care: { short: "Care", mug: "#9A6B5B", look: { skin: "#B97E55", hair: "#241C16", shirt: "#9A6B5B", style: "long" } },
  desk: { short: "Front desk", mug: "#4F6B5A", look: { skin: "#D2A27A", hair: "#2B211B", shirt: "#4F6B5A", style: "short" } },
  content: { short: "Content", mug: "#5B5F8A", look: { skin: "#A8714C", hair: "#1B1714", shirt: "#5B5F8A", style: "bun" } },
  reports: { short: "Reports", mug: "#6B6F76", look: { skin: "#8D5B3C", hair: "#16120F", shirt: "#6B6F76", style: "curly" } },
};
const SPOTS = Object.keys(AGENTS) as AgentSpot[];
const TEAM_PEOPLE: { dx: number; look: Look }[] = [
  { dx: -0.48, look: { skin: "#B07850", hair: "#8A8580", shirt: "#EDEAE2", style: "short" } },
  { dx: 0.48, look: { skin: "#C99470", hair: "#1F1A16", shirt: "#3E4A5C", style: "long" } },
];
const GOLD = "#D9AE4F";
const SIGN = { x: 4.4, y: 1.4, w: 3.0, h: 0.84 };
const WINDOWS = [-6.2, -2.7, 0.9, 7.0];

// What the camera keeps in frame: counters, desks, the sign, and anyone standing at the back.
const FRAME: THREE.Vector3[] = (
  [
    [INBOX.x - 0.6, 0, INBOX.z + 0.35],
    [INBOX.x - 0.6, 1.7, INBOX.z],
    [-3.8, 0, 0.5],
    [-3.2, 2.25, -0.4],
    [-1.45, 0, 1.85],
    [2.25, 0, 1.85],
    [-0.85, 2.25, -1.5],
    [1.65, 2.25, -1.5],
    [4.2, 2.25, -0.35],
    [5.3, 0, 0.5],
    [DONE.x + 0.6, 0, DONE.z + 0.35],
    [DONE.x + 0.6, 1.7, DONE.z],
    [SIGN.x - SIGN.w / 2, SIGN.y + SIGN.h / 2, BACK],
    [SIGN.x + SIGN.w / 2, SIGN.y + SIGN.h / 2, BACK],
    [COFFEE.x, 1.9, -2.35],
    [SHELF.x + 0.2, 1.9, -2.35],
  ] as V3[]
).map((p) => new THREE.Vector3(...p));
const CENTER = new THREE.Vector3(0.4, 0.9, -0.3);

function view(aspect: number) {
  const portrait = aspect < 1.25;
  return { azimuth: portrait ? 1.0 : 0.3, elevation: portrait ? 0.9 : 0.62 };
}

// Shared, per-frame state: where each agent's head and hands are, who carries
// which sheet, and whether a person is being pressed (so touch must not scroll).
type Crew = {
  head: Partial<Record<AgentSpot, THREE.Vector3>>;
  hand: Partial<Record<AgentSpot, THREE.Vector3>>;
  face: Partial<Record<AgentSpot, number>>;
  carry: Map<string, AgentSpot>;
  grab: boolean;
};
type CrewRef = React.RefObject<Crew>;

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
// and a pinch zooms; a drag that starts on a person moves the person instead.
// The mouse wheel keeps scrolling the page.
function TouchScroll({ crewRef }: { crewRef: CrewRef }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { events, gl } = get();
    const element = (events.connected as HTMLElement | undefined) ?? gl.domElement;
    element.style.touchAction = "pan-y";
    const parent = element.parentElement;
    const keepScrolling = (event: WheelEvent) => event.stopPropagation();
    // Pointer events come before touch events, so a press on a person is already known here.
    const holdStill = (event: TouchEvent) => {
      if (crewRef.current?.grab) event.preventDefault();
    };
    parent?.addEventListener("wheel", keepScrolling, { capture: true });
    element.addEventListener("touchstart", holdStill, { passive: false });
    element.addEventListener("touchmove", holdStill, { passive: false });
    return () => {
      parent?.removeEventListener("wheel", keepScrolling, { capture: true });
      element.removeEventListener("touchstart", holdStill);
      element.removeEventListener("touchmove", holdStill);
    };
  }, [get, crewRef]);
  return null;
}

function Controls({ crewRef }: { crewRef: CrewRef }) {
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
      <TouchScroll crewRef={crewRef} />
    </>
  );
}

const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

// A sheet of work. It rides in an agent's hands, or arcs to wherever its task is now.
function Card({ id, to, urgent, spin, reduce, crewRef }: { id: string; to: V3; urgent?: boolean; spin: number; reduce: boolean; crewRef: CrewRef }) {
  const ref = useRef<THREE.Group>(null);
  const flight = useRef<{ from: THREE.Vector3; to: THREE.Vector3; at: number; time: number } | null>(null);
  const [tx, ty, tz] = to;

  useFrame(({ clock }) => {
    const card = ref.current;
    const crew = crewRef.current;
    if (!card || !crew) return;
    const now = clock.elapsedTime;
    const carrier = crew.carry.get(id);
    const hand = carrier ? crew.hand[carrier] : undefined;
    if (carrier && hand) {
      card.position.copy(hand);
      card.rotation.y = (crew.face[carrier] ?? 0) + spin * 0.3;
      card.scale.setScalar(1);
      flight.current = { from: hand.clone(), to: hand.clone(), at: now, time: 0 };
      return;
    }
    let f = flight.current;
    if (!f || f.to.x !== tx || f.to.y !== ty || f.to.z !== tz) {
      const from = f ? card.position.clone() : new THREE.Vector3(tx, ty + 2.4, tz);
      const target = new THREE.Vector3(tx, ty, tz);
      f = flight.current = { from, to: target, at: now, time: Math.min(1, 0.45 + from.distanceTo(target) * 0.12) };
    }
    const k = reduce ? 1 : Math.min(1, (now - f.at) / f.time);
    const e = ease(k);
    card.position.lerpVectors(f.from, f.to, e);
    card.position.y += Math.sin(Math.PI * k) * Math.min(1.3, 0.25 + f.from.distanceTo(f.to) * 0.2);
    card.rotation.y = spin + (1 - e) * 0.9;
    card.scale.setScalar(1 + Math.sin(Math.PI * k) * 0.3);
  });

  const band = urgent ? "#C0392B" : GOLD;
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

// Press handling shared by people you can tap: a short press is a tap, a
// press that moves more than a few pixels is a drag. While pressed, the
// view doesn't turn and touch doesn't scroll.
type Press = { id: number; x: number; y: number; moved: boolean };
type Capture = { setPointerCapture(id: number): void; releasePointerCapture(id: number): void };
function usePress({ onTap, onDrag, onDrop, onHold }: { onTap: () => void; onDrag?: (e: ThreeEvent<PointerEvent>, first: boolean) => void; onDrop?: () => void; onHold: (on: boolean) => void }) {
  const get = useThree((s) => s.get);
  const press = useRef<Press | null>(null);
  const cursor = (value: string) => {
    get().gl.domElement.style.cursor = value;
  };
  const end = (e: ThreeEvent<PointerEvent>, tap: boolean) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    e.stopPropagation();
    press.current = null;
    (e.target as unknown as Capture).releasePointerCapture(e.pointerId);
    onHold(false);
    cursor("");
    if (p.moved) onDrop?.();
    else if (tap) onTap();
  };
  return {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (press.current || e.button > 0) return;
      press.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      (e.target as unknown as Capture).setPointerCapture(e.pointerId);
      onHold(true);
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      const p = press.current;
      if (!p || p.id !== e.pointerId || !onDrag) return;
      e.stopPropagation();
      const first = !p.moved;
      if (first && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 6) return;
      p.moved = true;
      if (first) cursor("grabbing");
      onDrag(e, first);
    },
    onPointerUp: (e: ThreeEvent<PointerEvent>) => end(e, true),
    onPointerCancel: (e: ThreeEvent<PointerEvent>) => end(e, false),
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (!press.current) cursor(onDrag ? "grab" : "pointer");
    },
    onPointerOut: () => {
      if (!press.current) cursor("");
    },
  };
}

type Mode = "seated" | "rising" | "walking" | "standing" | "sitting" | "held" | "landing";
type Errand = { kind: "home" } | { kind: "deliver"; node: string; face: number } | { kind: "wander"; face: number; stay: number };
type Brain = {
  x: number;
  y: number;
  z: number;
  heading: number;
  mode: Mode;
  path: P[];
  errand: Errand;
  wait: number;
  idle: number;
  patience: number;
  carry: string | null;
  sendKey: string;
  focusN: number;
  wave: number;
  hurry: boolean;
  hold: P | null;
  liftAt: number;
};
type Send = { key: string; to: Spot; task: string } | null;

const HOLD_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.9);
const hash = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 997;
const approach = (value: number, target: number, step: number) => (value < target ? Math.min(target, value + step) : Math.max(target, value - step));
const turn = (from: number, to: number, k: number) => {
  const d = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + d * Math.min(1, k);
};

// One AI agent: their desk and chair, and the person, who sits, walks, carries work, waves, and can be picked up.
function Walker({
  spot,
  phase,
  items,
  send,
  reduce,
  playing,
  selected,
  focusN,
  crewRef,
  onTap,
  onHold,
}: {
  spot: AgentSpot;
  phase: number;
  items: Live[];
  send: Send;
  reduce: boolean;
  playing: boolean;
  selected: boolean;
  focusN: number;
  crewRef: CrewRef;
  onTap: (spot: OfficeSpot) => void;
  onHold: (on: boolean) => void;
}) {
  const { look, mug } = AGENTS[spot];
  const seat = SEAT[spot];
  const courier = spot !== "coord";
  const root = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const pose = useRef<Pose>(restingPose());
  const away = useRef(0);
  const brain = useRef<Brain>({
    x: seat.x,
    y: 0,
    z: seat.z,
    heading: 0,
    mode: "seated",
    path: [],
    errand: { kind: "home" },
    wait: 0,
    idle: 0,
    patience: 5 + hash(spot) * 6 + (courier ? 0 : 8),
    carry: null,
    sendKey: "",
    focusN,
    wave: 0,
    hurry: false,
    hold: null,
    liftAt: -10,
  });
  const hasWork = items.length > 0;
  const mood: Mood = items.some((l) => l.task.urgent) ? "alert" : hasWork ? "working" : "idle";

  const go = (b: Brain, path: P[], errand: Errand, hurry = false) => {
    b.path = path;
    b.errand = errand;
    b.hurry = hurry;
    b.mode = b.mode === "seated" || b.mode === "sitting" || b.mode === "rising" ? "rising" : "walking";
  };
  const seatedHere = (b: Brain) => (b.mode === "seated" || b.mode === "sitting" || b.mode === "rising" ? spot : null);
  const goHome = (b: Brain, hurry = false) => {
    const path = planHome({ x: b.x, z: b.z }, seatedHere(b), spot);
    if (path.length === 0) b.mode = "sitting";
    else go(b, path, { kind: "home" }, hurry);
  };

  const press = usePress({
    onTap: () => onTap(spot),
    onHold,
    onDrag: (e, first) => {
      const b = brain.current;
      if (first) {
        b.mode = "held";
        b.path = [];
        if (b.errand.kind === "wander") b.errand = { kind: "home" };
      }
      const hit = new THREE.Vector3();
      if (e.ray.intersectPlane(HOLD_PLANE, hit)) {
        b.hold = { x: Math.min(Math.max(hit.x, BOUNDS.x0), BOUNDS.x1), z: Math.min(Math.max(hit.z, BOUNDS.z0), BOUNDS.z1) };
      }
    },
    onDrop: () => {
      const b = brain.current;
      const spotOnFloor = free({ x: b.hold?.x ?? b.x, z: b.hold?.z ?? b.z });
      b.x = spotOnFloor.x;
      b.z = spotOnFloor.z;
      b.hold = null;
      b.mode = "landing";
    },
  });

  useFrame((state, delta) => {
    const b = brain.current;
    const p = pose.current;
    const crew = crewRef.current;
    if (!crew) return;
    const dt = Math.min(delta, 0.05);
    const now = state.clock.elapsedTime;

    // Work handed on from this desk: carry it over, or (the coordinator) pass it with a wave of the arm.
    if (send && send.key !== b.sendKey) {
      b.sendKey = send.key;
      const drop = DROP[send.to as Target];
      if (!courier) b.liftAt = now;
      else if (drop && !reduce && b.carry === null && b.mode !== "held" && b.mode !== "landing") {
        b.carry = send.task;
        crew.carry.set(send.task, spot);
        go(b, plan({ x: b.x, z: b.z }, seatedHere(b), drop.node), { kind: "deliver", node: drop.node, face: drop.face });
      }
    }
    // New work while on a break: head back.
    if (hasWork && b.errand.kind === "wander" && (b.mode === "walking" || b.mode === "standing")) goHome(b, true);
    // Selected from the page: wave.
    if (focusN !== b.focusN) {
      b.focusN = focusN;
      if (selected) b.wave = 1.8;
    }
    b.wave = Math.max(0, b.wave - dt);
    const waving = b.wave > 0;

    switch (b.mode) {
      case "held": {
        if (b.hold) {
          const k = Math.min(1, dt * 18);
          b.x += (b.hold.x - b.x) * k;
          b.z += (b.hold.z - b.z) * k;
        }
        b.y += (0.5 - b.y) * Math.min(1, dt * 12);
        break;
      }
      case "landing": {
        b.y = reduce ? 0 : Math.max(0, b.y - dt * 3.2);
        if (b.y === 0) {
          b.mode = "standing";
          b.wait = 0.5;
        }
        break;
      }
      case "seated": {
        b.idle = hasWork || !playing ? 0 : b.idle + dt;
        if (!reduce && playing && !hasWork && !waving && b.idle > b.patience) {
          b.idle = 0;
          b.patience = 6 + Math.random() * 8 + (courier ? 0 : 10);
          const own = spot === "care" || spot === "desk" ? "vb" : spot === "content" || spot === "reports" ? "vf" : "";
          const places = WANDER.filter((w) => w.node !== own && (courier || ["coffee", "shelf", "window"].includes(w.node)));
          const w = places[Math.floor(Math.random() * places.length)];
          go(b, plan({ x: b.x, z: b.z }, spot, w.node), { kind: "wander", face: w.face, stay: 2 + Math.random() * 2.5 });
        }
        break;
      }
      case "rising": {
        if (p.sit <= 0.001) b.mode = "walking";
        break;
      }
      case "walking": {
        if (waving || !playing) break;
        const target = b.path[0];
        if (!target) {
          if (b.errand.kind === "home") {
            b.x = seat.x;
            b.z = seat.z;
            b.mode = "sitting";
          } else if (b.errand.kind === "deliver") {
            if (b.carry) crew.carry.delete(b.carry);
            b.carry = null;
            b.mode = "standing";
            b.wait = 0.7;
          } else {
            b.mode = "standing";
            b.wait = b.errand.stay;
          }
          break;
        }
        const dx = target.x - b.x;
        const dz = target.z - b.z;
        const d = Math.hypot(dx, dz);
        const step = (b.hurry ? 2.0 : 1.4) * dt;
        if (d > 0.001) b.heading = turn(b.heading, Math.atan2(dx, dz), dt * 9);
        if (d <= step) {
          b.x = target.x;
          b.z = target.z;
          b.path.shift();
        } else {
          b.x += (dx / d) * step;
          b.z += (dz / d) * step;
        }
        p.walk += step * 5.4;
        break;
      }
      case "standing": {
        if (!waving && b.errand.kind !== "home") b.heading = turn(b.heading, b.errand.face, dt * 6);
        if (!playing) break;
        b.wait -= dt;
        if (b.wait > 0) break;
        if (reduce) {
          b.x = seat.x;
          b.z = seat.z;
          b.heading = 0;
          b.mode = "seated";
          p.sit = 1;
        } else if (b.errand.kind === "deliver" && b.carry) {
          go(b, plan({ x: b.x, z: b.z }, null, b.errand.node), b.errand);
        } else goHome(b);
        break;
      }
      case "sitting": {
        b.heading = turn(b.heading, 0, dt * 9);
        if (p.sit >= 0.999) {
          b.mode = "seated";
          b.idle = 0;
        }
        break;
      }
    }

    // Face the camera to wave when standing.
    if (waving && b.mode !== "seated" && b.mode !== "held") {
      b.heading = turn(b.heading, Math.atan2(state.camera.position.x - b.x, state.camera.position.z - b.z), dt * 8);
    }

    // Pose
    const sitting = b.mode === "seated" || b.mode === "sitting";
    p.sit = reduce ? (sitting ? 1 : 0) : approach(p.sit, sitting ? 1 : 0, dt / 0.35);
    p.stride = approach(p.stride, b.mode === "walking" && !waving && playing ? 1 : 0, dt * 6);
    p.carry = approach(p.carry, b.carry ? 1 : 0, dt * 5);
    p.held = approach(p.held, b.mode === "held" ? 1 : 0, dt * 7);
    p.wave = approach(p.wave, waving ? 1 : 0, dt * 7);
    const since = now - b.liftAt;
    p.lift = !reduce && since < 0.9 ? Math.sin((since / 0.9) * Math.PI) : 0;
    p.mood = mood;
    away.current = approach(away.current, b.mode === "seated" ? 0 : 1, dt * 3);

    const g = root.current;
    if (g) {
      g.position.set(b.x, b.y, b.z);
      g.rotation.y = b.heading;
    }
    if (ring.current) ring.current.position.y = 0.012 - b.y;
    const head = (crew.head[spot] ??= new THREE.Vector3());
    head.set(b.x, b.y + 2.42 - p.sit * 0.42, b.z);
    const hand = (crew.hand[spot] ??= new THREE.Vector3());
    hand.set(b.x + Math.sin(b.heading) * 0.34, b.y + 1.22, b.z + Math.cos(b.heading) * 0.34);
    crew.face[spot] = b.heading;
  });

  return (
    <>
      <group position={[seat.x, 0, seat.z]}>
        <Chair awayRef={away} />
        <Desk working={hasWork} mug={mug} />
      </group>
      <group ref={root} position={[seat.x, 0, seat.z]}>
        <Body look={look} poseRef={pose} reduce={reduce} phase={phase} badge />
        <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} visible={selected}>
          <ringGeometry args={[0.38, 0.47, 40]} />
          <meshBasicMaterial color={GOLD} />
        </mesh>
        <mesh position={[0, 0.95, 0]} visible={false} {...press}>
          <cylinderGeometry args={[0.34, 0.34, 1.9, 10]} />
          <meshBasicMaterial />
        </mesh>
      </group>
    </>
  );
}

// The team's desk: two people who approve what goes out. Tap to see what they do.
function TeamDesk({ team, gesture, reduce, selected, onTap, onHold }: { team: Live[]; gesture: number; reduce: boolean; selected: boolean; onTap: (spot: OfficeSpot) => void; onHold: (on: boolean) => void }) {
  const press = usePress({ onTap: () => onTap("people"), onHold });
  const urgent = team.some((l) => l.task.urgent);
  return (
    <group position={[TEAM.x, 0, TEAM.z]}>
      {TEAM_PEOPLE.map((p, i) => {
        // The first person takes urgent calls; both work through approvals.
        const mood: Mood = urgent && i === 0 ? "alert" : team.length > 0 ? "working" : "idle";
        return (
          <group key={i} position={[p.dx, 0, 0]}>
            <Person look={p.look} mood={mood} gesture={gesture} reduce={reduce} phase={4 + i * 2.1} />
          </group>
        );
      })}
      <Desk width={2.1} working={team.length > 0} laptops={[-0.48, 0.48]} mug="#D9AE4F" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.25]} visible={selected}>
        <ringGeometry args={[1.25, 1.33, 56]} />
        <meshBasicMaterial color={GOLD} />
      </mesh>
      <mesh position={[0, 0.8, 0.2]} visible={false} {...press}>
        <boxGeometry args={[2.2, 1.6, 1.4]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}

// The Zion Systems & Build sign on the back wall: the logo and the name, drawn once into a texture.
function BrandSign() {
  const [map, setMap] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let live = true;
    let texture: THREE.CanvasTexture | null = null;
    const image = new Image();
    image.src = "/logo.png";
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-cormorant").trim() || "serif";
    Promise.all([image.decode(), document.fonts.load(`700 120px ${family}`)])
      .then(() => {
        if (!live) return;
        const canvas = document.createElement("canvas");
        canvas.width = 1600;
        canvas.height = 450;
        const g = canvas.getContext("2d");
        if (!g) return;
        g.fillStyle = "#FFFFFF";
        g.fillRect(0, 0, canvas.width, canvas.height);
        g.drawImage(image, 60, 45, 360, 360);
        const left = 450;
        const room = canvas.width - left - 60;
        g.font = `700 150px ${family}`;
        const size = Math.min(150, (150 * room) / g.measureText("Zion Systems & Build").width);
        g.font = `700 ${size}px ${family}`;
        g.textBaseline = "middle";
        g.fillStyle = "#0E1013";
        g.fillText("Zion", left, 232);
        g.fillStyle = "#85651C";
        g.fillText("Systems & Build", left + g.measureText("Zion ").width, 232);
        texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        setMap(texture);
      })
      .catch(() => {});
    return () => {
      live = false;
      texture?.dispose();
    };
  }, []);
  return (
    <group position={[SIGN.x, SIGN.y, BACK + 0.02]}>
      <mesh position={[0, 0, -0.005]}>
        <boxGeometry args={[SIGN.w + 0.08, SIGN.h + 0.08, 0.02]} />
        <meshStandardMaterial color="#E4E1D9" />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[SIGN.w, SIGN.h]} />
        {/* Keyed so the material rebuilds once the texture is ready */}
        <meshBasicMaterial key={map ? "sign" : "blank"} color="#FFFFFF" map={map} toneMapped={false} />
      </mesh>
    </group>
  );
}

type Tone = "idle" | "busy" | "urgent";
type Label = { id: string; at: V3; name: string; short: string; kind?: string; status: string; tone: Tone };

// Keeps each label over its desk, or over its agent's head, as things move.
type Move = (id: string, x: number, y: number, show: boolean) => void;

function Anchors({ labels, move, crewRef }: { labels: Label[]; move: Move; crewRef: CrewRef }) {
  const point = useRef(new THREE.Vector3());
  useFrame(({ camera, size }) => {
    const heads = crewRef.current?.head ?? {};
    for (const label of labels) {
      const head = heads[label.id as AgentSpot];
      const v = head ? point.current.copy(head) : point.current.set(...label.at);
      v.project(camera);
      move(label.id, ((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height, v.z < 1);
    }
  });
  return null;
}

function Tag({ label, selected, ref }: { label: Label; selected: boolean; ref: (element: HTMLDivElement | null) => void }) {
  const { name, short, kind, status, tone } = label;
  return (
    <div ref={ref} className="absolute left-0 top-0 invisible will-change-transform">
      <div
        className={cn(
          "rounded-md bg-sheet shadow-[0_1px_2px_rgba(15,17,20,0.08)] whitespace-nowrap select-none px-1.5 py-0.5 lg:px-2 lg:py-1",
          selected ? "ring-2 ring-gold" : tone === "urgent" ? "ring-1 ring-danger/60" : tone === "busy" ? "ring-1 ring-gold" : "ring-1 ring-rule",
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

function describe(items: Live[], idle: string) {
  if (items.length === 0) return idle;
  const [first] = items;
  const more = items.length > 1 ? ` +${items.length - 1}` : "";
  return `${first.task.label} · ${first.step.note}${more}`;
}

// The name tags and what each desk is doing at tick t.
function labelsFor(tick: number): Label[] {
  const live = snapshot(tick);
  const events = activity(tick, 12);
  const at = (spot: Spot) => live.filter((l) => l.step.at === spot);
  const tone = (items: Live[]): Tone => (items.some((l) => l.task.urgent) ? "urgent" : items.length > 0 ? "busy" : "idle");
  const inbox = at("inbox");
  const team = at("people");
  const done = at("out").sort((a, b) => b.since - a.since);
  return [
    { id: "inbox", at: [INBOX.x, 1.6, INBOX.z], name: "Inbox", short: "Inbox", status: inbox.length ? `${inbox[0].task.label}, ${inbox[0].task.who}` : "Empty", tone: inbox.length ? "busy" : "idle" },
    ...SPOTS.map((spot): Label => {
      const items = at(spot);
      // Just handed something on: they're walking it over.
      const sent = spot !== "coord" && items.length === 0 ? events.find((e) => e.from === spot && e.at >= tick - 1) : undefined;
      return {
        id: spot,
        at: [SEAT[spot].x, 2.0, SEAT[spot].z],
        name: SPOT_NAMES[spot],
        short: AGENTS[spot].short,
        kind: "AI agent",
        status: sent ? `Taking it to ${SPOT_NAMES[sent.to]}` : describe(items, spot === "coord" ? "Waiting for work" : "Idle"),
        tone: sent ? "busy" : tone(items),
      };
    }),
    { id: "people", at: [TEAM.x, 2.0, TEAM.z], name: "Your team", short: "Team", kind: "People", status: describe(team, "Nothing to approve"), tone: tone(team) },
    { id: "out", at: [DONE.x, 1.6, DONE.z], name: "Done", short: "Done", status: done.length ? `${done[0].task.label} · ${done[0].step.note}` : "Nothing yet", tone: "idle" },
  ];
}

function World({
  tick,
  reduce,
  playing,
  labels,
  move,
  selected,
  focusN,
  crewRef,
  onSelect,
  onBusy,
}: {
  tick: number;
  reduce: boolean;
  playing: boolean;
  labels: Label[];
  move: Move;
  selected: OfficeSpot | null;
  focusN: number;
  crewRef: CrewRef;
  onSelect: (spot: OfficeSpot) => void;
  onBusy: (on: boolean) => void;
}) {
  const get = useThree((s) => s.get);
  const live = snapshot(tick);
  const at = (spot: Spot) => live.filter((l) => l.step.at === spot);
  const events = activity(tick, 40);
  const handedOff = (spot: Spot) => events.find((e) => e.from === spot)?.at ?? -1;
  const sendFrom = (spot: Spot): Send => {
    const e = events.find((ev) => ev.from === spot && ev.at === tick);
    return e ? { key: e.key, to: e.to, task: e.task.id } : null;
  };

  // A press on a person: stop the view turning and touch scrolling, and keep frames coming.
  const hold = (on: boolean) => {
    const crew = crewRef.current;
    if (crew) crew.grab = on;
    const controls = get().controls as unknown as { enabled: boolean } | null;
    if (controls) controls.enabled = !on;
    onBusy(on);
  };

  // Where each card rests: on a counter, or on the desk of whoever has it.
  const cards: { id: string; to: V3; urgent?: boolean }[] = [];
  const place = (spot: Spot, items: Live[]) =>
    items.forEach((l, i) => {
      let to: V3;
      if (spot === "inbox") to = [INBOX.x + i * 0.08, 1.0 + i * 0.02, INBOX.z];
      else if (spot === "out") to = [DONE.x - 0.1 + i * 0.1, 1.0 + i * 0.022, DONE.z + i * 0.02];
      else if (spot === "people") to = [TEAM.x - 0.12 + i * 0.3, 0.79, TEAM.z + 0.66];
      else {
        const seat = SEAT[spot as AgentSpot];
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

      <Room width={16} back={BACK} front={4} windows={WINDOWS} rug={{ x: 0.4, z: -0.25, w: 5.1, d: 4.9 }} />
      <BrandSign />
      <group position={[COFFEE.x, 0, COFFEE.z]}>
        <CoffeeBar />
      </group>
      <group position={[SHELF.x, 0, SHELF.z]}>
        <Shelf />
      </group>
      <Plant position={[-6.6, 0, BACK + 0.45]} scale={1.1} />
      <Plant position={[7.0, 0, BACK + 0.45]} scale={1.2} />
      <Plant position={[-2.0, 0, BACK + 0.4]} scale={0.8} />

      <group position={[INBOX.x, 0, INBOX.z]}>
        <Counter tint="#E9DDBD" />
      </group>
      <group position={[DONE.x, 0, DONE.z]}>
        <Counter tint="#D6E4D3" />
      </group>

      {SPOTS.map((spot, i) => (
        <Walker
          key={spot}
          spot={spot}
          phase={i * 1.3}
          items={at(spot)}
          send={sendFrom(spot)}
          reduce={reduce}
          playing={playing}
          selected={selected === spot}
          focusN={focusN}
          crewRef={crewRef}
          onTap={onSelect}
          onHold={hold}
        />
      ))}

      <TeamDesk team={at("people")} gesture={handedOff("people")} reduce={reduce} selected={selected === "people"} onTap={onSelect} onHold={hold} />

      {cards.map((c) => (
        <Card key={c.id} id={c.id} to={c.to} urgent={c.urgent} spin={(hash(c.id) - 0.5) * 0.5} reduce={reduce} crewRef={crewRef} />
      ))}

      <Anchors labels={labels} move={move} crewRef={crewRef} />
    </>
  );
}

export default function OfficeScene({
  tick,
  playing,
  active,
  reduce,
  selected,
  focusN,
  onSelect,
}: {
  tick: number;
  playing: boolean;
  active: boolean;
  reduce: boolean;
  selected: OfficeSpot | null;
  focusN: number;
  onSelect: (spot: OfficeSpot) => void;
}) {
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  const crewRef = useRef<Crew>({ head: {}, hand: {}, face: {}, carry: new Map(), grab: false });
  // Keeps frames coming while someone is being moved, and for a moment after, even when paused.
  const [busy, setBusy] = useState(false);
  const settle = useRef<number | undefined>(undefined);
  const onBusy = (on: boolean) => {
    window.clearTimeout(settle.current);
    if (on) setBusy(true);
    else settle.current = window.setTimeout(() => setBusy(false), 1500);
  };
  useEffect(() => () => window.clearTimeout(settle.current), []);

  const labels = labelsFor(tick);
  const move: Move = (id, x, y, show) => {
    const element = refs.current[id];
    const box = element?.parentElement;
    if (!element || !box) return;
    const halfW = element.offsetWidth / 2 + 6;
    const halfH = element.offsetHeight / 2 + 4;
    const left = Math.min(Math.max(x, halfW), box.clientWidth - halfW);
    const top = Math.min(Math.max(y, halfH), box.clientHeight - halfH);
    element.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0) translate(-50%, -50%)`;
    element.style.visibility = show ? "visible" : "hidden";
  };
  return (
    <div className="absolute inset-0">
      <Canvas
        shadows="percentage"
        flat
        dpr={[1, 1.75]}
        frameloop={active && (playing || busy) ? "always" : "demand"}
        camera={{ fov: 30, near: 0.5, far: 120, position: [4, 9, 16] }}
        gl={{ antialias: true, powerPreference: "low-power" }}
      >
        <Controls crewRef={crewRef} />
        <Rig />
        <World
          tick={tick}
          reduce={reduce}
          playing={playing}
          labels={labels}
          move={move}
          selected={selected}
          focusN={focusN}
          crewRef={crewRef}
          onSelect={onSelect}
          onBusy={onBusy}
        />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {labels.map((label) => (
          <Tag
            key={label.id}
            label={label}
            selected={selected === label.id}
            ref={(element) => {
              refs.current[label.id] = element;
            }}
          />
        ))}
      </div>
    </div>
  );
}
