"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { img } from "../data/products";

const vert = `uniform float t; uniform float seed; varying vec2 v; varying float w;
void main(){ v=uv; vec3 p=position; float hang=1.0-uv.y;
 w=sin(uv.x*5.0+t*1.1+seed)*0.10*(0.25+hang)+sin(uv.y*7.0-t*0.8+seed*2.0)*0.05;
 p.z+=w; p.x+=sin(t*0.7+uv.y*3.0+seed)*0.035*hang;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }`;
const frag = `uniform sampler2D map; uniform float fade; uniform float light; varying vec2 v; varying float w;
void main(){ vec4 c=texture2D(map,v); if(c.a<0.04) discard;
 float rim=smoothstep(0.15,0.0,abs(c.a-0.55));
 vec3 col=c.rgb*(light+w*1.6) + vec3(0.86,0.72,0.46)*rim*0.35;
 gl_FragColor=vec4(col,c.a*fade); }`;

// [product, colour, x, y, z]
const RACK = [
  ["sovereign-sateen-shirt","white",-4.1,0.5,-1], ["foundry-baggy-denim","sky",4.0,-0.4,-1.2],
  ["monolith-heavy-tee","maroon",-2.6,-1.9,-3], ["weekender-check","olive",2.7,1.8,-2.6],
  ["expedition-cargo","beige",-5.6,-1.2,-4], ["atrium-overshirt","beige",5.8,1.0,-4.2],
  ["harbour-henley","navy",-2.4,2.4,-5], ["boulevard-wide-leg","white",2.2,-2.3,-5],
  ["studio-block-tee","olive",-7.5,1.9,-7], ["original-straight-01","navy",7.6,-1.6,-7],
  ["riviera-oxford","sky",0.2,3.4,-9], ["regent-creased-pant","grey",-0.4,-3.4,-9],
];

function Garment({ item, i, leaving }) {
  const [id, color, x, y, z] = item;
  const ref = useRef();
  const [map, setMap] = useState(null);
  useEffect(() => {
    let live = true;
    new THREE.TextureLoader().load(img(id, color), (t) => { t.anisotropy = 4; live && setMap(t); }, undefined, () => {});
    return () => { live = false; };
  }, [id, color]);
  const uniforms = useMemo(() => ({ t: { value: 0 }, seed: { value: i * 1.7 }, map: { value: null }, fade: { value: 0 }, light: { value: 1 } }), [i]);
  const go = useRef(0);
  const narrow = useThree((s) => s.size.width / s.size.height < 0.9);
  useFrame(({ clock }, dt) => {
    if (!ref.current || !map) return;
    const t = clock.elapsedTime;
    const u = ref.current.material.uniforms; // R3F keeps its own copy, so write to the material
    u.map.value = map; u.t.value = t;
    u.fade.value = Math.min(1, u.fade.value + dt * 0.9);
    u.light.value = Math.max(0.4, 1.15 + z * 0.075);
    if (leaving) go.current = Math.min(1, go.current + dt * 0.75);
    const g = go.current * go.current;
    const sx = narrow ? 0.45 : 1, sy = narrow ? 1.45 : 1;
    ref.current.position.set(x * sx + Math.sin(t * 0.23 + i) * 0.28 + Math.sign(x || 1) * g * 7, y * sy + Math.sin(t * 0.31 + i * 2) * 0.25, z + g * 4);
    ref.current.rotation.set(Math.sin(t * 0.2 + i) * 0.06, Math.sin(t * 0.27 + i * 3) * 0.34, Math.sin(t * 0.17 + i) * 0.07);
  });
  return (
    <mesh ref={ref} visible={!!map}>
      <planeGeometry args={[2.3, 2.875, 24, 30]} />
      <shaderMaterial uniforms={uniforms} vertexShader={vert} fragmentShader={frag} transparent depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Dust({ count = 650 }) {
  const ref = useRef();
  const pos = useMemo(() => Float32Array.from({ length: count * 3 }, (_, i) => (Math.random() - 0.5) * [20, 12, 12][i % 3]), [count]);
  useFrame(({ clock }) => { ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.05) * 0.25; ref.current.position.y = Math.sin(clock.elapsedTime * 0.12) * 0.3; });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial size={0.028} color="#d8bd85" transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function Silk() { // a long ribbon of fabric drifting behind the rail
  const u = useMemo(() => ({ t: { value: 0 } }), []);
  const mat = useRef();
  useFrame(({ clock }) => { mat.current.uniforms.t.value = clock.elapsedTime; });
  return (
    <mesh position={[0, -0.4, -6]} rotation={[0, 0, 0.18]}>
      <planeGeometry args={[26, 3.2, 180, 24]} />
      <shaderMaterial ref={mat} uniforms={u} transparent depthWrite={false} side={THREE.DoubleSide}
        vertexShader={`uniform float t; varying float h; varying vec2 v; void main(){ v=uv; vec3 p=position;
          h=sin(p.x*0.55+t*0.5)+0.5*sin(p.x*1.3-t*0.7+p.y*1.4); p.z+=h; p.y+=sin(p.x*0.35+t*0.3)*0.9; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`}
        fragmentShader={`varying float h; varying vec2 v; void main(){ float edge=sin(v.y*3.14159); float s=pow(clamp(h*0.5+0.5,0.0,1.0),3.0);
          gl_FragColor=vec4(mix(vec3(0.10,0.09,0.09),vec3(0.55,0.44,0.27),s), edge*(0.10+s*0.32)*sin(v.x*3.14159));}`} />
    </mesh>
  );
}

function Rig({ leaving }) {
  const { camera, pointer } = useThree();
  useFrame((_, dt) => {
    const k = Math.min(1, dt * (leaving ? 2.2 : 1.4));
    camera.position.x += (pointer.x * 0.7 - camera.position.x) * k;
    camera.position.y += (pointer.y * 0.4 - camera.position.y) * k;
    camera.position.z += ((leaving ? 1.2 : 7.5) - camera.position.z) * k;
  });
  return null;
}

function Magnetic({ children, onClick }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 14 }), sy = useSpring(y, { stiffness: 180, damping: 14 });
  return (
    <div className="p-8 -m-8"
      onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.35); y.set((e.clientY - r.top - r.height / 2) * 0.45); }}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      <motion.button style={{ x: sx, y: sy }} whileTap={{ scale: 0.96 }} onClick={onClick} className="enter-btn">{children}</motion.button>
    </div>
  );
}

export default function Intro({ onDone }) {
  const [leaving, setLeaving] = useState(false);
  const reduce = useReducedMotion();
  const enter = () => { if (leaving) return; if (reduce) return onDone(); setLeaving(true); setTimeout(onDone, 2300); };
  return (
    <motion.div className="fixed inset-0 z-[90] overflow-hidden" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
      {/* two doors that slide apart to reveal the showroom */}
      {[0, 1].map((side) => (
        <motion.div key={side} className={`absolute inset-y-0 w-[50.5%] ${side ? "right-0 door-r" : "left-0 door-l"}`}
          animate={leaving ? { x: side ? "101%" : "-101%" } : { x: 0 }} transition={{ delay: 1.1, duration: 1.15, ease: [0.76, 0, 0.24, 1] }} />
      ))}
      <motion.div className="absolute inset-0" animate={{ opacity: leaving ? 0 : 1 }} transition={{ delay: leaving ? 1 : 0, duration: 0.6 }}>
        <div className="beam" style={{ left: "18%" }} /><div className="beam beam-2" style={{ left: "62%" }} />
        <Canvas camera={{ position: [0, 0, 11], fov: 45 }} dpr={[1, 1.6]} gl={{ antialias: true, alpha: true }}>
          <Silk />
          {RACK.map((item, i) => <Garment key={i} item={item} i={i} leaving={leaving} />)}
          <Dust />
          <Rig leaving={leaving} />
        </Canvas>
        <div className="pointer-events-none absolute inset-0 intro-vignette" />
      </motion.div>
      <motion.div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
        animate={leaving ? { opacity: 0, scale: 1.35, filter: "blur(10px)" } : {}} transition={{ duration: 0.9, ease: "easeIn" }}>
        <h1 aria-label="OUR CLOTHES COLLECTION" onClick={enter} className="pointer-events-auto cursor-pointer font-display leading-[0.95] text-bone">
          {["OUR CLOTHES", "COLLECTION"].map((line, li) => (
            <span key={line} aria-hidden className={`block ${li ? "intro-l2" : "intro-l1"}`}>
              {line.split("").map((ch, i) => (
                <motion.span key={i} className="inline-block whitespace-pre"
                  initial={{ opacity: 0, y: 40, rotateX: -90, filter: "blur(12px)" }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.5 + li * 0.45 + i * 0.055, duration: 1, ease: [0.2, 0.7, 0.2, 1] }}>{ch}</motion.span>
              ))}
            </span>
          ))}
        </h1>
        <motion.div className="mt-6 h-px w-56 bg-gradient-to-r from-transparent via-gold to-transparent" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.7, duration: 1.2 }} />
        <motion.div className="pointer-events-auto mt-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2, duration: 0.8 }}>
          <Magnetic onClick={enter}>ENTER COLLECTION</Magnetic>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
