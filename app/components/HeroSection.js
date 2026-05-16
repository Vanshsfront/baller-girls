'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* ============================================================
   Ballergirls hero.
   Particles fly in and assemble into the textured football, it
   solidifies, then scrolling makes a boot swing through and strike
   it into the goal while the camera orbits. The headline reveals
   only once the goal is scored. Every value is a continuous
   function of the (gated) scroll progress, so there is no jump.
   ============================================================ */

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
const easeIn = (t) => t * t * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const isMobile = () =>
  typeof navigator !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent);

// ---- Scene tunables (model exports differ; adjust here only) ----
const GOAL_POS = new THREE.Vector3(3.7, -1.25, 0);
const GOAL_ROT_Y = -Math.PI / 2;
const BALL_START = new THREE.Vector3(-3.2, -1.3, 0);
const BALL_REST_IN_NET = new THREE.Vector3(3.5, -0.55, 0);
const FOCUS = new THREE.Vector3(0.4, -0.5, 0);

function makeGrainNormal(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const id = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    id.data[i * 4] = 128 + (Math.random() - 0.5) * 70;
    id.data[i * 4 + 1] = 128 + (Math.random() - 0.5) * 70;
    id.data[i * 4 + 2] = 235 + Math.random() * 20;
    id.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 5);
  return t;
}
function makeRoughTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const v = 150 + Math.random() * 80;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 1, 1);
    }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  return t;
}
function makeNetTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  const step = 26;
  ctx.beginPath();
  for (let i = -size; i < size * 2; i += step) {
    ctx.moveTo(i, 0); ctx.lineTo(i + size, size);
    ctx.moveTo(i + size, 0); ctx.lineTo(i, size);
  }
  ctx.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 8);
  return t;
}

// Subtle mowed-pitch grass texture, with a soft radial alpha so it
// fades into the blush background instead of being a hard disc.
function makeGrassTexture(size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3f7d3a';
  ctx.fillRect(0, 0, size, size);
  // mow stripes
  for (let i = 0; i < size; i += size / 12) {
    ctx.fillStyle = (i / (size / 12)) % 2 ? '#458a3f' : '#3a7235';
    ctx.fillRect(0, i, size, size / 12);
  }
  // blade noise
  const img = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 26;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
}
function makeGrassAlpha(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(
    size / 2, size / 2, size * 0.1,
    size / 2, size / 2, size * 0.5
  );
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.6, '#888888');
  g.addColorStop(1, '#000000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

export default function HeroSection() {
  const containerRef = useRef(null);
  const heroRef = useRef(null);
  const flashRef = useRef(null);
  const copyRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mobile = isMobile();
    const ASSEMBLE = mobile ? 2600 : 5200;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xf8efea, 15, 32);

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    scene.add(new THREE.AmbientLight(0xfff4ee, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(5, 9, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 30;
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -8;
    key.shadow.bias = -0.0008;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 0.65); // neutral, keeps the ball B/W
    rim.position.set(-7, 3, -6);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.4);
    fill.position.set(0, -3, 7);
    scene.add(fill);

    // Faint grass pitch (low opacity, radial fade into the blush bg)
    const grassTex = makeGrassTexture();
    const grassAlpha = makeGrassAlpha();
    const grass = new THREE.Mesh(
      new THREE.CircleGeometry(15, 64),
      new THREE.MeshStandardMaterial({
        map: grassTex,
        alphaMap: grassAlpha,
        transparent: true,
        opacity: 0.22,
        roughness: 1,
        depthWrite: false,
      })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = -1.63;
    scene.add(grass);

    // Shadow catcher just above the grass for a crisp contact shadow
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(15, 64),
      new THREE.ShadowMaterial({ opacity: 0.14 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.62;
    ground.receiveShadow = true;
    scene.add(ground);

    const grainNormal = makeGrainNormal();
    const roughTex = makeRoughTexture();
    const netTex = makeNetTexture();

    const ballGroup = new THREE.Group();
    const goalGroup = new THREE.Group();
    scene.add(ballGroup, goalGroup);

    let frameId = 0;
    let scrollProgress = 0;
    let isVisible = true;
    let netMesh = null;
    let netBase = null;
    let first = true;
    const t0 = performance.now();

    let introPhase = 'pending';
    let introStart = 0;
    let points = null;
    let pData = null;
    let ballMeshes = [];

    new OBJLoader().load(
      '/models/goal.obj',
      (obj) => {
        obj.traverse((c) => {
          if (!c.isMesh) return;
          c.geometry.computeVertexNormals();
          const mn = (c.material?.name || '').toLowerCase();
          if (mn.includes('net')) {
            c.material = new THREE.MeshStandardMaterial({
              color: 0xffffff, map: netTex, alphaMap: netTex,
              transparent: true, alphaTest: 0.18, roughness: 0.85,
              side: THREE.DoubleSide, depthWrite: false,
            });
            netMesh = c;
          } else {
            c.material = new THREE.MeshPhysicalMaterial({
              color: 0xf2f2f0, roughness: 0.32, metalness: 0.7,
              clearcoat: 0.5, normalMap: grainNormal,
              normalScale: new THREE.Vector2(0.25, 0.25),
              envMapIntensity: 0.9,
            });
            c.castShadow = true;
          }
        });
        const box = new THREE.Box3().setFromObject(obj);
        const ctr = box.getCenter(new THREE.Vector3());
        const sz = box.getSize(new THREE.Vector3());
        obj.position.sub(ctr);
        obj.scale.setScalar(3.6 / Math.max(sz.x, sz.y, sz.z));
        goalGroup.add(obj);
        goalGroup.position.copy(GOAL_POS);
        goalGroup.rotation.y = GOAL_ROT_Y;
        if (netMesh) {
          const pp = netMesh.geometry.attributes.position;
          netBase = new Float32Array(pp.array.length);
          netBase.set(pp.array);
        }
      },
      undefined,
      (e) => console.error('goal load error', e)
    );

    new OBJLoader().load(
      '/models/ball.obj',
      (obj) => {
        obj.traverse((c) => {
          if (!c.isMesh) return;
          c.geometry.computeVertexNormals();
          const isBlack = (c.material?.name || '').toLowerCase().includes('nero');
          // Pure black & white classic football — no colour tint.
          c.material = new THREE.MeshStandardMaterial({
            color: isBlack ? 0x0a0a0a : 0xffffff,
            roughness: isBlack ? 0.5 : 0.45,
            metalness: 0.0,
            normalMap: grainNormal,
            normalScale: new THREE.Vector2(0.3, 0.3),
            roughnessMap: roughTex,
            envMapIntensity: 0.3,
            transparent: true,
            opacity: 0,
          });
          c.castShadow = true;
          ballMeshes.push(c);
        });
        const box = new THREE.Box3().setFromObject(obj);
        const ctr = box.getCenter(new THREE.Vector3());
        const sz = box.getSize(new THREE.Vector3());
        obj.position.sub(ctr);
        obj.scale.setScalar(0.92 / Math.max(sz.x, sz.y, sz.z));
        ballGroup.add(obj);
        ballGroup.position.copy(BALL_START);
        buildParticles();
        introPhase = 'assemble';
        introStart = performance.now();
      },
      undefined,
      (e) => console.error('ball load error', e)
    );

    const buildParticles = () => {
      ballGroup.updateMatrixWorld(true);
      const geos = ballMeshes.map((m) => {
        let src = m.geometry;
        if (src.index) src = src.toNonIndexed();
        const arr = new Float32Array(src.attributes.position.array.length);
        arr.set(src.attributes.position.array);
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        g.applyMatrix4(m.matrixWorld);
        return g;
      });
      let merged =
        geos.length === 1 ? geos[0] : BufferGeometryUtils.mergeGeometries(geos, false);
      if (!merged) merged = geos[0];
      geos.forEach((g) => { if (g !== merged) g.dispose(); });

      const sampler = new MeshSurfaceSampler(new THREE.Mesh(merged)).build();
      const tmp = new THREE.Vector3();
      const starts = new Float32Array(ASSEMBLE * 3);
      const targets = new Float32Array(ASSEMBLE * 3);
      const delays = new Float32Array(ASSEMBLE);
      const positions = new Float32Array(ASSEMBLE * 3);
      for (let i = 0; i < ASSEMBLE; i++) {
        sampler.sample(tmp);
        if (!Number.isFinite(tmp.x)) tmp.set(0, 0, 0);
        targets[i * 3] = tmp.x; targets[i * 3 + 1] = tmp.y; targets[i * 3 + 2] = tmp.z;
        const phi = Math.random() * Math.PI * 2;
        const ct = Math.random() * 2 - 1;
        const st = Math.sqrt(1 - ct * ct);
        const r = 14 + Math.random() * 10;
        const sx = BALL_START.x + r * st * Math.cos(phi);
        const sy = BALL_START.y + r * ct;
        const sz = BALL_START.z + r * st * Math.sin(phi);
        starts[i * 3] = sx; starts[i * 3 + 1] = sy; starts[i * 3 + 2] = sz;
        positions[i * 3] = sx; positions[i * 3 + 1] = sy; positions[i * 3 + 2] = sz;
        delays[i] = Math.random() * 0.7;
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xef6a92, size: 0.04, transparent: true, opacity: 0,
        depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
      });
      points = new THREE.Points(geom, mat);
      points.frustumCulled = false;
      scene.add(points);
      pData = { starts, targets, delays, positions };
    };

    const onScroll = () => {
      const hero = heroRef.current;
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const range = hero.offsetHeight - window.innerHeight;
      if (range <= 0) return;
      scrollProgress = clamp01(-rect.top / range);
    };
    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const ballPos = new THREE.Vector3();
    const camPos = new THREE.Vector3();
    const look = new THREE.Vector3();

    // Continuous ball spin (no reset between phases).
    const rollAt = (q) => {
      if (q < 0.30) return -q * 2;
      if (q < 0.66) return -0.6 - smooth((q - 0.30) / 0.36) * 36;
      return -36.6;
    };

    const render = () => {
      const now = performance.now();
      const el = (now - t0) / 1000;

      // ----- intro assembly -----
      let introDone = introPhase === 'done';
      let introT = 1;
      if (introPhase === 'assemble' && pData) {
        const it = (now - introStart) / 1000;
        introT = clamp01(it / 2.4);
        const { positions, starts, targets, delays } = pData;
        let allDone = true;
        for (let i = 0; i < ASSEMBLE; i++) {
          const lt = clamp01((it - delays[i]) / 1.5);
          const e = easeOutCubic(lt);
          positions[i * 3] = lerp(starts[i * 3], targets[i * 3], e);
          positions[i * 3 + 1] = lerp(starts[i * 3 + 1], targets[i * 3 + 1], e);
          positions[i * 3 + 2] = lerp(starts[i * 3 + 2], targets[i * 3 + 2], e);
          if (e < 1) allDone = false;
        }
        points.geometry.attributes.position.needsUpdate = true;
        points.material.opacity = clamp01(it / 0.4);
        if (allDone && it > 1.9) {
          const k = clamp01((it - 1.9) / 0.5);
          points.material.opacity = 1 - k;
          for (const m of ballMeshes) m.material.opacity = k;
          if (k >= 1) {
            introPhase = 'done';
            introDone = true;
            scene.remove(points);
            points.geometry.dispose();
            points.material.dispose();
            points = null;
          }
        }
      } else if (!introDone) {
        introT = 0;
      }

      // Scroll is ignored until the ball has formed → seamless handoff
      // (the post-intro idle state is exactly p = 0).
      const p = introDone ? scrollProgress : 0;

      // ----- ball: continuous position + spin -----
      if (p < 0.30) {
        const w = smooth(clamp01((p - 0.14) / 0.16));
        ballPos.set(
          BALL_START.x - w * 0.5,
          BALL_START.y + Math.sin(el * 1.8) * 0.05 * (1 - w) * (introDone ? 1 : 0),
          BALL_START.z
        );
      } else if (p < 0.66) {
        const f = (p - 0.30) / 0.36;
        const e = easeIn(f);
        ballPos.set(
          lerp(BALL_START.x - 0.5, BALL_REST_IN_NET.x, e),
          lerp(BALL_START.y, BALL_REST_IN_NET.y, e) + Math.sin(Math.PI * clamp01(f)) * 2.0,
          lerp(BALL_START.z, BALL_REST_IN_NET.z, e)
        );
      } else {
        const s = clamp01((p - 0.66) / 0.34);
        ballPos.set(
          BALL_REST_IN_NET.x,
          BALL_REST_IN_NET.y - s * 0.7 + Math.sin(el * 3) * 0.04 * (1 - s),
          BALL_REST_IN_NET.z
        );
      }
      ballGroup.position.copy(ballPos);
      const roll = rollAt(p);
      ballGroup.rotation.set(roll * 0.5, 0, roll);

      // ----- net ripple + flash -----
      let flash = 0;
      let shake = 0;
      if (netMesh && netBase && introDone) {
        const hit = clamp01((p - 0.62) / 0.06);
        const fade = 1 - clamp01((p - 0.7) / 0.2);
        const amp = hit * fade;
        const arr = netMesh.geometry.attributes.position.array;
        if (amp > 0.001) {
          for (let i = 0; i < arr.length; i += 3) {
            const bx = netBase[i], by = netBase[i + 1], bz = netBase[i + 2];
            const wob =
              Math.sin(bx * 5 + el * 10) * 0.5 + Math.cos(by * 6 - el * 8) * 0.5;
            arr[i] = bx; arr[i + 1] = by; arr[i + 2] = bz + wob * 0.18 * amp;
          }
          netMesh.geometry.attributes.position.needsUpdate = true;
        } else if (arr[2] !== netBase[2]) {
          arr.set(netBase);
          netMesh.geometry.attributes.position.needsUpdate = true;
        }
        flash = Math.max(0, 1 - Math.abs(p - 0.64) * 30) * 0.5;
        shake = amp * 0.12;
      }

      // ----- orbiting camera (continuous everywhere) -----
      const orbit = -Math.PI * 0.32 + p * Math.PI * 3.2 + el * 0.05;
      const dip = smooth(clamp01((p - 0.2) / 0.46));
      const rise = smooth(clamp01((p - 0.66) / 0.34));
      const radius = lerp(lerp(9.4, 6.6, dip), 9.6, rise);
      const height = lerp(lerp(2.0, 0.7, dip), 2.3, rise);
      camPos.set(
        FOCUS.x + Math.sin(orbit) * radius,
        FOCUS.y + height,
        FOCUS.z + Math.cos(orbit) * radius
      );
      if (first) { camera.position.copy(camPos); first = false; }
      camera.position.lerp(camPos, 0.12);

      // look target: FOCUS → tracks ball through flight → goal
      if (p <= 0.30) {
        look.copy(FOCUS);
      } else if (p < 0.74) {
        look.lerpVectors(ballPos, GOAL_POS, smooth((p - 0.30) / 0.44));
      } else {
        look.copy(GOAL_POS);
      }
      look.x += (Math.random() - 0.5) * shake;
      look.y += (Math.random() - 0.5) * shake;
      camera.lookAt(look);

      // ----- headline reveal: only after the goal -----
      const reveal = introDone ? smooth((p - 0.80) / 0.16) : 0;
      if (copyRef.current) {
        copyRef.current.style.opacity = String(reveal);
        copyRef.current.style.transform = `translateY(${(1 - reveal) * 26}px)`;
      }
      if (flashRef.current) flashRef.current.style.opacity = String(flash);

      renderer.render(scene, camera);
    };

    const loop = () => {
      if (isVisible) render();
      frameId = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { isVisible = e.isIntersecting; }),
      { threshold: 0.01 }
    );
    io.observe(container);

    onScroll();
    onResize();
    render();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      pmrem.dispose();
      grainNormal.dispose();
      roughTex.dispose();
      netTex.dispose();
      grassTex.dispose();
      grassAlpha.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container)
        container.removeChild(renderer.domElement);
      scene.traverse((o) => {
        if (o.isMesh || o.isPoints) {
          o.geometry?.dispose?.();
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose?.());
          else o.material?.dispose?.();
        }
      });
    };
  }, []);

  return (
    <section className="hero" id="hero" ref={heroRef}>
      <div className="hero__sticky">
        <div className="hero__palms" aria-hidden="true" />
        <div className="hero__canvas" ref={containerRef} />
        <div className="hero__flash" ref={flashRef} aria-hidden="true" />

        <div className="hero__corner hero__corner--tr">
          <span>Goa Cup · 18 May 2026</span>
        </div>
        <div className="hero__corner hero__corner--br">
          <span>Scroll to take the shot ↓</span>
        </div>

        <div className="hero__copy" ref={copyRef} style={{ opacity: 0 }}>
          <span className="hero__kicker">WeBall · Women-led sports festival</span>
          <h1 className="hero__title">Ballergirls</h1>
          <p className="hero__sub">Where sport becomes lifestyle</p>
        </div>
      </div>
    </section>
  );
}
