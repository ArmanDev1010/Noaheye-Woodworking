// The cabinet in 3D (12-25, the cabinet shop; Tigran: "look real"). three.js,
// loaded only on a cabinet's page. One cabinet on a studio floor: ¾″ boards
// with rounded edges, the picked panel photographed onto the doors and the
// drawer front in true inches (a 12″ door and a 21″ door show the grain at
// the same scale), concealed hinges, a drawer on its slides, a shelf on its
// pins, plastic legs, soft light from a studio environment and one lamp that
// casts the shadows. Doors and the drawer open on a click.
//
// `createCabinet(canvas, options)` returns the controller the page drives:
//   setConfig({ layout, w, h, d, panel, grain, matched, interior })
//   setOpen(0..1) open or shut everything; pose(name) moves the camera
//   dispose()

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BACK, EDGE, FRONT_T, LEG, T, cabinetParts } from "@/lib/cabinets/geometry";

const DOOR_OPEN = THREE.MathUtils.degToRad(104);
const DRAWER_OPEN = 0.62; // of the drawer's own length

const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
};

// a board with softly rounded edges
function board(w, h, d, x, y, z, radius = 0.01) {
  const r = Math.min(radius, w / 2.2, h / 2.2, d / 2.2);
  const g = new RoundedBoxGeometry(w, h, d, 2, r);
  g.translate(x, y, z);
  return g;
}

// UVs that put the photo down in inches: `fn(p, n)` gives the inches across and
// up the sheet for a point and its face's direction
function setUV(geo, sheetW, sheetH, grain, local) {
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ax = Math.abs(nor.getX(i));
    const ay = Math.abs(nor.getY(i));
    const az = Math.abs(nor.getZ(i));
    // across, up
    let a;
    let b;
    if (az >= ax && az >= ay) {
      a = x;
      b = y;
    } else if (ax >= ay) {
      a = z;
      b = y;
    } else {
      a = x;
      b = z;
    }
    const [la, lb] = local(a, b, az >= ax && az >= ay);
    if (grain === "horizontal") {
      uv[i * 2] = lb / sheetW;
      uv[i * 2 + 1] = la / sheetH;
    } else {
      uv[i * 2] = la / sheetW;
      uv[i * 2 + 1] = lb / sheetH;
    }
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

export function createCabinet(canvas, { still = false, onChange } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: still, powerPreference: "high-performance" });
  // The picture's sharpness: all the screen has (up to 2 for a mouse, 3 for a
  // phone: an iPhone's is 3). On a touch screen (12-25, the user: turning it
  // on a phone "moves a bit weird… snaps place to place") it's drawn at half
  // that while a finger is turning it, a frame costing a quarter as much, and
  // sharp again a moment after the finger lets go: a phone's fill rate, not
  // its geometry, is what a frame costs here. A tap on a door turns nothing,
  // so it changes nothing. (It was capped at 1.75 for a few hours that day and
  // the user's iPhone showed it soft: "the quality of the model is lacking".)
  const coarse = !still && typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
  const SHARP = Math.min(window.devicePixelRatio || 1, coarse ? 3 : 2);
  const QUICK = Math.max(1, SHARP / 2);
  let ratio = SHARP;
  renderer.setPixelRatio(SHARP);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // its radius blurs the edge
  // The lamp and the cabinet don't move while a finger turns the view, so the
  // shadow isn't drawn again for each frame of it (12-25, the user: turning it
  // on a phone "snaps place to place"; the depth pass of every part at 2048²
  // was half of each frame). It's drawn when something moves or is built:
  // `shadowsAgain()`.
  renderer.shadowMap.autoUpdate = false;
  const shadowsAgain = () => {
    renderer.shadowMap.needsUpdate = true;
  };
  shadowsAgain();

  const scene = new THREE.Scene();
  let pmrem = new THREE.PMREMGenerator(renderer);
  let env = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(24, 1, 5, 600);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.enablePan = false;
  controls.minPolarAngle = THREE.MathUtils.degToRad(18);
  controls.maxPolarAngle = THREE.MathUtils.degToRad(88);
  controls.rotateSpeed = 0.7;
  controls.zoomSpeed = 0.7;
  // one finger up and down still scrolls the page
  canvas.style.touchAction = "pan-y";

  // the lamp: up on the left, a little in front
  const sun = new THREE.DirectionalLight(0xfff6ea, 1.7);
  sun.position.set(-42, 92, 64);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 10, far: 260 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.14;
  sun.shadow.radius = 7;
  scene.add(sun);
  scene.add(sun.target);
  // a little from the other side so the shadowed side isn't black
  const fill = new THREE.DirectionalLight(0xe9f0ff, 0.3);
  fill.position.set(60, 40, 50);
  scene.add(fill);

  // the floor: only the shadows show
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.17 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  // and a soft dark pool right under it, where the legs meet the floor
  const pool = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    grd.addColorStop(0, "rgba(0,0,0,0.55)");
    grd.addColorStop(0.5, "rgba(0,0,0,0.22)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.01;
    m.renderOrder = -1;
    return m;
  })();
  scene.add(pool);

  // ── materials ──────────────────────────────────────────────────────────────
  const loader = new THREE.TextureLoader();
  const textures = new Map();
  const loadTexture = (panel) =>
    textures.get(panel.id) ??
    (() => {
      const t = loader.load(`/images/panels/${panel.id}.jpg`, () => {
        t.needsUpdate = true;
        invalidate();
        onChange?.("texture");
      });
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      textures.set(panel.id, t);
      return t;
    })();

  // Ambient occlusion for the two hollows inside the box (the drawer's and the
  // doors'), worked out where each point is: close to a wall, the floor or the
  // ceiling of the hollow it is darker, less so toward the opening. The
  // environment's light is what it dims; the lamp's shadows are the shadow map's.
  const cav = { uCavMin: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uCavMax: { value: [new THREE.Vector3(), new THREE.Vector3()] } };
  const withAO = (mat) => {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uCavMin = cav.uCavMin;
      shader.uniforms.uCavMax = cav.uCavMax;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vCavP;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCavP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vCavP;
uniform vec3 uCavMin[2];
uniform vec3 uCavMax[2];
float cavityAO(vec3 p) {
  float best = 1.0;
  for (int i = 0; i < 2; i++) {
    vec3 lo = uCavMin[i];
    vec3 hi = uCavMax[i];
    if (p.x < lo.x - 0.05 || p.x > hi.x + 0.05 || p.y < lo.y - 0.05 || p.y > hi.y + 0.05 || p.z < lo.z - 0.05 || p.z > hi.z + 0.6) continue;
    float L = 6.0;
    float occ = exp(-max(p.x - lo.x, 0.0) / L) * 0.7 + exp(-max(hi.x - p.x, 0.0) / L) * 0.7
              + exp(-max(p.y - lo.y, 0.0) / L) * 0.8 + exp(-max(hi.y - p.y, 0.0) / L) * 0.8
              + exp(-max(p.z - lo.z, 0.0) / (L * 1.3)) * 0.9;
    float open = smoothstep(hi.z - 12.0, hi.z + 0.5, p.z);
    occ *= mix(1.0, 0.35, open);
    best = min(best, clamp(1.0 - occ * 0.6, 0.12, 1.0));
  }
  return best;
}`,
        )
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n{ float cao = cavityAO(vCavP); reflectedLight.indirectDiffuse *= cao; reflectedLight.indirectSpecular *= mix(1.0, cao, 0.7); }");
    };
    mat.customProgramCacheKey = () => "cabinetAO";
    return mat;
  };

  const metal = withAO(new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.85, roughness: 0.32 }));
  const drawerMetal = withAO(new THREE.MeshStandardMaterial({ color: 0xe6e6e3, metalness: 0.3, roughness: 0.38 }));
  const slideMetal = withAO(new THREE.MeshStandardMaterial({ color: 0x9a9da1, metalness: 0.8, roughness: 0.4 }));
  const STEEL = new THREE.Color(0x9a9da1);
  const plastic = new THREE.MeshStandardMaterial({ color: 0x1b1b1c, metalness: 0, roughness: 0.55 });
  const rod = new THREE.MeshStandardMaterial({ color: 0xb8bbbf, metalness: 0.9, roughness: 0.3 });
  const interiorMat = withAO(new THREE.MeshStandardMaterial({ color: 0xf2f2ef, roughness: 0.62, metalness: 0 }));
  const frontMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, clearcoat: 0.08, clearcoatRoughness: 0.5 });

  // ── the cabinet ────────────────────────────────────────────────────────────
  const root = new THREE.Group();
  scene.add(root);
  let cfg = null;
  let parts = null;
  const states = new Map(); // front id → { now, to }
  const movers = []; // { id, type, group, pivot }
  const hits = []; // meshes a click can land on, each with .userData.front

  function clear() {
    root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    root.clear();
    movers.length = 0;
    hits.length = 0;
  }

  function build() {
    clear();
    const { layout, w, h, d, panel, grain, matched, interior } = cfg;
    parts = cabinetParts(layout, { w, h, d });
    const P = parts;

    // the panel on the fronts
    const sheetW = panel.sheetW;
    const sheetH = (sheetW * panel.h) / panel.w;
    if (panel.tex !== false) {
      frontMat.map = loadTexture(panel);
      frontMat.color.set(0xffffff);
    } else {
      frontMat.map = null;
      frontMat.color.set(panel.tone);
    }
    frontMat.roughness = panel.facing === "SM" ? 0.8 : 0.48;
    frontMat.clearcoat = panel.facing === "SM" ? 0 : 0.1;
    frontMat.needsUpdate = true;
    // the photo of a white sheet reads brighter than white paint would: bring it to a real white's reflectance
    interiorMat.color.set(interior.hex).multiplyScalar(0.8);
    // the drawer box's sides and back are the same color as the inside, in sheet steel (the user, 12-25: an
    // anthracite inside showed a white drawer box). The slides stay bare steel.
    drawerMetal.color.set(interior.hex).multiplyScalar(0.9);
    // the slides under it take the same tone, a little toward steel, so a dark box isn't left with a bright rail
    slideMetal.color.set(interior.hex).lerp(STEEL, 0.4);

    const add = (geo, mat, parent = root, front = null) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      if (front) {
        m.userData.front = front;
        hits.push(m);
      }
      parent.add(m);
      return m;
    };

    const { zBack, zFront, y0, y1, depth: Db } = P;
    const midZ = (zBack + zFront) / 2;
    const innerW = w - 2 * T;

    // the hollows, for the occlusion
    const hollowTop = P.dividerTop != null ? P.dividerTop - T : y1 - T;
    cav.uCavMin.value[0].set(-w / 2 + T, y0 + T, zBack + BACK);
    cav.uCavMax.value[0].set(w / 2 - T, hollowTop, zFront);
    if (P.dividerTop != null) {
      cav.uCavMin.value[1].set(-w / 2 + T, P.dividerTop, zBack + BACK);
      cav.uCavMax.value[1].set(w / 2 - T, y1 - T, zFront);
    } else {
      cav.uCavMin.value[1].set(0, 0, 0);
      cav.uCavMax.value[1].set(-1, -1, -1);
    }

    // the box
    add(board(T, h, Db, -w / 2 + T / 2, y0 + h / 2, midZ), interiorMat);
    add(board(T, h, Db, w / 2 - T / 2, y0 + h / 2, midZ), interiorMat);
    add(board(innerW, T, Db - BACK - 0.03, 0, y0 + T / 2, midZ + BACK / 2 - 0.015), interiorMat); // the floor
    add(board(innerW, h - 0.2, BACK, 0, y0 + h / 2 - 0.05, zBack + BACK / 2, 0.01), interiorMat); // the back
    for (const z of [zFront - 1.5, zBack + BACK + 1.5]) add(board(innerW, T - 0.01, 3, 0, y1 - T / 2 - 0.006, z), interiorMat); // the strips across the top
    if (P.dividerTop != null) add(board(innerW, T, Db - BACK - 0.03, 0, P.dividerTop - T / 2, midZ + BACK / 2 - 0.015), interiorMat);
    for (const y of P.shelves) {
      add(board(innerW - 0.06, T, Db - BACK - 0.75, 0, y, midZ + BACK / 2 - 0.375), interiorMat);
      // its pins
      for (const sx of [-1, 1])
        for (const z of [zBack + BACK + 2.2, zFront - 2.2]) {
          const pin = new THREE.CylinderGeometry(0.11, 0.11, 0.32, 10);
          pin.rotateZ(Math.PI / 2);
          pin.translate(sx * (innerW / 2 - 0.1), y - T / 2 - 0.12, z);
          add(pin, metal);
        }
    }

    // legs
    for (const l of P.legs) {
      const plate = new THREE.CylinderGeometry(1.0, 1.1, 0.28, 24);
      plate.translate(l.x, 0.14, l.z);
      add(plate, plastic);
      const stem = new THREE.CylinderGeometry(0.2, 0.2, LEG - 0.9, 12);
      stem.translate(l.x, 0.28 + (LEG - 0.9) / 2, l.z);
      add(stem, rod);
      const sleeve = new THREE.CylinderGeometry(0.62, 0.7, 1.1, 20);
      sleeve.translate(l.x, LEG - 0.9 + 0.55, l.z);
      add(sleeve, plastic);
      const top = new THREE.BoxGeometry(2.1, 0.12, 2.1);
      top.translate(l.x, LEG - 0.06, l.z);
      add(top, plastic);
    }

    // the plates the hinges hang on, one on each side panel
    for (const hg of P.hinges) {
      const sx = hg.side === "left" ? -1 : 1;
      add(board(0.12, 1.5, 1.7, sx * (w / 2 - T - 0.06), hg.y, zFront - 1.1, 0.02), metal);
    }

    // the fronts, each on its hinge or its slides
    P.fronts.forEach((f) => {
      const fz = d / 2 - FRONT_T / 2;
      // where its photo starts on the sheet: one sheet's worth across all the fronts when the grain is matched,
      // else each front from somewhere else on it
      const fx0 = f.x - f.w / 2;
      const fy0 = f.bottom;
      const spanA = grain === "horizontal" ? sheetH : sheetW;
      const spanB = grain === "horizontal" ? sheetW : sheetH;
      let oa;
      let ob;
      if (matched) {
        oa = 1.5 - -w / 2;
        ob = 2 - y0;
      } else {
        oa = 1 + hash(`${panel.id}${f.id}a`) * Math.max(0, spanA - f.w - 2) - fx0;
        ob = 1 + hash(`${panel.id}${f.id}b`) * Math.max(0, spanB - f.h - 2) - fy0;
      }
      const geo = board(f.w, f.h, FRONT_T, f.x, f.y, fz, 0.03);
      setUV(geo, sheetW, sheetH, grain, (a, b, face) => (face ? [a + oa, b + ob] : [a + oa, b + ob]));
      const group = new THREE.Group();
      const mover = { id: f.id, type: f.type, group, front: f };
      if (f.type === "door") {
        const px = f.hinge === "left" ? -w / 2 + EDGE : w / 2 - EDGE;
        const pz = d / 2 - FRONT_T;
        group.position.set(px, 0, pz);
        const m = add(geo, frontMat, group, f.id);
        m.position.set(-px, 0, -pz);
        // the hinge arms and cups, riding with the door
        P.hinges
          .filter((hg) => hg.front === f.id)
          .forEach((hg) => {
            const dir = f.hinge === "left" ? 1 : -1;
            const cup = new THREE.CylinderGeometry(0.69, 0.69, 0.1, 28);
            cup.rotateX(Math.PI / 2);
            cup.translate(dir * 1.55, hg.y, 0.0);
            add(cup, metal, group);
            const arm = new THREE.BoxGeometry(1.7, 0.62, 0.16);
            arm.translate(dir * 0.9, hg.y, -0.09);
            add(arm, metal, group);
            const knuckle = new THREE.CylinderGeometry(0.2, 0.2, 0.62, 14);
            knuckle.translate(0, hg.y, -0.12);
            add(knuckle, metal, group);
          });
        mover.px = px;
        mover.dir = f.hinge === "left" ? -1 : 1;
      } else {
        // a drawer: front, box and slides ride out together
        const m = add(geo, frontMat, group, f.id);
        const bay = P.drawerRows[f.row] ?? P.drawerRows[0];
        const boxTop = bay.bottom + 4.3;
        const sideH = 3.7;
        const bw = innerW - 1.1;
        const bl = Math.min(Db - BACK - 1.6, 21);
        const zf = zFront - 0.2; // the drawer box's front, behind its front panel
        const yb = P.dividerTop + 0.18;
        for (const sx of [-1, 1]) {
          add(board(0.55, sideH, bl, sx * (bw / 2 - 0.27), yb + sideH / 2 + 0.2, zf - bl / 2, 0.04), drawerMetal, group);
          // the slide under it
          add(board(0.55, 0.28, bl - 0.6, sx * (innerW / 2 - 0.3), yb + 0.13, zf - bl / 2 - 0.3, 0.02), slideMetal, group);
          add(board(0.2, 0.9, bl - 0.6, sx * (innerW / 2 - 0.12), yb + 0.65, zf - bl / 2 - 0.3, 0.02), slideMetal, group);
        }
        add(board(bw, 0.55, bl, 0, yb + 0.42, zf - bl / 2, 0.02), interiorMat, group); // its bottom
        add(board(bw, sideH - 0.4, 0.5, 0, yb + 0.2 + sideH / 2, zf - bl + 0.25, 0.03), drawerMetal, group); // its back
        add(board(bw, 3.0, 0.6, 0, yb + 0.2 + sideH / 2 - 0.1, zf - 0.3, 0.03), interiorMat, group); // its front board
        mover.len = bl;
        void m;
        void boxTop;
      }
      root.add(group);
      movers.push(mover);
      if (!states.has(f.id)) states.set(f.id, { now: 0, to: 0 });
    });

    // the shadow
    pool.scale.set(w + 14, d + 14, 1);
    pool.position.set(0, 0.01, 0);
    sun.target.position.set(0, h / 2, 0);

    applyPose();
    invalidate();
    onChange?.("built");
  }

  function applyPose() {
    shadowsAgain();
    for (const m of movers) {
      const s = states.get(m.id);
      const e = ease(s.now);
      if (m.type === "door") m.group.rotation.y = m.dir * e * DOOR_OPEN;
      else m.group.position.z = e * DRAWER_OPEN * m.len;
    }
  }
  const ease = (t) => t * t * (3 - 2 * t);

  // ── the view ───────────────────────────────────────────────────────────────
  let dirty = true;
  let running = false;
  let raf = 0;
  let disposed = false;
  let lost = false;

  function invalidate() {
    dirty = true;
    if (!running && !disposed) {
      running = true;
      raf = requestAnimationFrame(frame);
    }
  }

  // Centring (12-25, the user: "the model should be centered but there is more
  // space from the right side", on a phone and a desktop). A fixed nudge of the
  // camera's target can't do it: shut, the cabinet sits left of the middle,
  // with the doors open it sits right of it, and each angle differs. So the
  // picture is measured: where every part lands on screen now, the middle of
  // all of it, and the view is shifted (the camera's view offset, a pure
  // sideways move of the picture, so turning is untouched) until that middle
  // is the frame's middle. It's redone on every frame the picture changes: the
  // doors opening, a pose, a size, a resize, and (12-26) turning and zooming it,
  // so the cabinet is in the middle at every angle, not only after the doors move.
  const shift = { x: 0, y: 0 }; // of the picture, in the frame's own units (-1..1)
  let viewW = 0;
  let viewH = 0;
  let settle = true;
  const corner = new THREE.Vector3();
  function middle() {
    camera.updateMatrixWorld();
    root.updateMatrixWorld(true);
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    root.traverse((o) => {
      if (!o.isMesh) return;
      const g = o.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      const b = g.boundingBox;
      for (let i = 0; i < 8; i++) {
        corner.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
        // zoomed right in, an opened door's corner can be at or behind the
        // camera: it has no place on the screen, and projecting it throws the
        // sum off, so it's left out
        if (corner.z > -camera.near) continue;
        corner.applyMatrix4(camera.projectionMatrix);
        if (corner.x < x0) x0 = corner.x;
        if (corner.x > x1) x1 = corner.x;
        if (corner.y < y0) y0 = corner.y;
        if (corner.y > y1) y1 = corner.y;
      }
    });
    if (!Number.isFinite(x0 + x1 + y0 + y1)) return null;
    // a part far out of the frame (zoomed in) counts only as far as 1.5 frames
    // out, so the picture eases rather than flings; when it overflows both
    // sides the two cancel and it stays where it is
    const clamp = (v) => Math.max(-1.5, Math.min(1.5, v));
    return { x: (clamp(x0) + clamp(x1)) / 2, y: (clamp(y0) + clamp(y1)) / 2 };
  }
  function applyShift() {
    if (!viewW) return camera.updateProjectionMatrix();
    camera.setViewOffset(viewW, viewH, (-shift.x * viewW) / 2, (shift.y * viewH) / 2, viewW, viewH);
  }
  // at once: a first picture, a still, a pose set without moving
  function centreNow() {
    for (let i = 0; i < 2; i++) {
      const c = middle();
      if (!c) return;
      shift.x -= c.x;
      shift.y -= c.y;
      applyShift();
    }
  }

  let last = 0;
  function frame(now) {
    if (disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    let moving = false;
    for (const s of states.values()) {
      if (s.now !== s.to) {
        const step = dt / 0.85;
        s.now = s.to > s.now ? Math.min(s.to, s.now + step) : Math.max(s.to, s.now - step);
        moving = true;
      }
    }
    if (moving) applyPose();
    const cam = camMove;
    if (cam) {
      cam.t = Math.min(1, cam.t + dt / 0.9);
      const e = ease(cam.t);
      camera.position.lerpVectors(cam.from.pos, cam.to.pos, e);
      controls.target.lerpVectors(cam.from.target, cam.to.target, e);
      if (cam.t >= 1) camMove = null;
      moving = true;
    }
    const changed = controls.update();
    // centred all the time (12-26, the user: "it need to be all the time not just
    // when I open and close the doors"): any frame the picture changes, turning,
    // its glide after a swipe, a zoom, the doors, a pose, is measured again. While
    // the camera moves the correction is exact, so the cabinet stays pinned to
    // the middle and never trails the finger; otherwise it eases. A
    // finger resting without moving changes nothing, so it costs no frames.
    if (moving || changed) settle = true;
    if (settle && cfg) {
      const c = middle();
      if (c) {
        const k = changed ? 1 : 1 - Math.exp(-dt * 14);
        if (Math.abs(c.x) + Math.abs(c.y) > 1e-4) {
          shift.x -= c.x * k;
          shift.y -= c.y * k;
          applyShift();
          dirty = true;
        }
        if (!moving && !changed && Math.hypot(c.x, c.y) < 0.002) settle = false;
      } else settle = false;
    }
    // sharp again once it has been still for a moment. The glide after a swipe
    // (damping) takes a second or more to die away, so a move under 0.05° a
    // frame counts as still: nobody sees it
    const gone = camPrev.distanceTo(camera.position);
    camPrev.copy(camera.position);
    const drifting = changed && gone < camera.position.distanceTo(controls.target) * 0.0008;
    let sharpening = false;
    if (ratio !== SHARP && !turning && (!changed || drifting) && !moving) {
      calm += dt;
      if (calm > 0.18) {
        ratio = SHARP;
        renderer.setPixelRatio(SHARP);
        dirty = true;
      } else sharpening = true;
    } else calm = 0;
    if (dirty || moving || changed) {
      if (!lost) renderer.render(scene, camera);
      dirty = false;
    }
    if (moving || changed || camMove || sharpening || settle) raf = requestAnimationFrame(frame);
    else running = false;
  }
  const camPrev = new THREE.Vector3().copy(camera.position);
  let turning = false; // a finger or the mouse is down on it
  let calm = 0;
  controls.addEventListener("start", () => (turning = true));
  controls.addEventListener("end", () => {
    // the loop may have stopped while a finger rested: lifting it starts the way back to sharp
    turning = false;
    invalidate();
  });
  controls.addEventListener("change", () => {
    if (coarse && turning && ratio !== QUICK) {
      ratio = QUICK;
      renderer.setPixelRatio(QUICK);
    }
    invalidate();
  });

  let camMove = null;
  const POSES = {
    // the angle of Panellis' own picture, a little lower
    three: { az: -38, el: 24, dist: 1 },
    front: { az: 0, el: 7, dist: 0.64 },
    left: { az: -72, el: 14, dist: 0.8 },
    top: { az: -20, el: 62, dist: 0.82 },
  };
  function poseVectors(name) {
    const p = POSES[name] ?? POSES.three;
    const { w, h, d } = cfg;
    const target = new THREE.Vector3(0, LEG + h * 0.3, 2);
    const size = Math.hypot(w, h + LEG, d);
    // far enough that the opened doors stay in
    const dist = (size * 1.75 * p.dist) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / 2.6 + 12;
    const az = THREE.MathUtils.degToRad(p.az);
    const el = THREE.MathUtils.degToRad(p.el);
    const pos = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(target);
    return { pos, target };
  }

  function resize() {
    const rect = canvas.parentElement?.getBoundingClientRect() ?? canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    renderer.setSize(w, h, false);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    camera.aspect = w / h;
    // a narrow frame needs more distance
    camera.fov = w / h < 0.9 ? 30 : 24;
    viewW = w;
    viewH = h;
    applyShift();
    settle = true;
    invalidate();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement ?? canvas);

  // a click on a door or the drawer opens or shuts it
  let down = null;
  const ray = new THREE.Raycaster();
  const onDown = (e) => {
    // a finger covers more of it and moves further than a mouse: turn it less per inch
    controls.rotateSpeed = e.pointerType === "touch" ? 0.5 : 0.7;
    down = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onUp = (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5 || performance.now() - down.t > 500) return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    const hit = ray.intersectObjects(hits, false)[0];
    if (hit) {
      const s = states.get(hit.object.userData.front);
      s.to = s.to > 0.5 ? 0 : 1;
      settle = true;
      invalidate();
      onChange?.("pose");
    }
  };
  const onMove = (e) => {
    if (e.buttons) return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    canvas.style.cursor = ray.intersectObjects(hits, false).length ? "pointer" : "grab";
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointermove", onMove);
  const onLost = (e) => {
    e.preventDefault();
    lost = true;
  };
  const onRestored = () => {
    lost = false;
    // the room's light was drawn into a texture the browser took with the
    // context: make it again, or the cabinet comes back dark (found 12-25 by
    // losing the context on purpose)
    try {
      env.dispose();
      pmrem.dispose();
    } catch {
      // already gone with the context
    }
    pmrem = new THREE.PMREMGenerator(renderer);
    env = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
    scene.environment = env;
    shadowsAgain();
    invalidate();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  // back to the page (a tab shown again, Back and Forward): draw again, the
  // browser may have taken the context meanwhile
  const onShow = () => {
    if (document.visibilityState === "hidden") return;
    lost = renderer.getContext().isContextLost();
    invalidate();
  };
  document.addEventListener("visibilitychange", onShow);
  window.addEventListener("pageshow", onShow);

  return {
    setConfig(next) {
      const first = !cfg;
      const sizeChanged = !cfg || cfg.w !== next.w || cfg.h !== next.h || cfg.d !== next.d;
      cfg = next;
      build();
      if (first) {
        resize();
        const v = poseVectors("three");
        camera.position.copy(v.pos);
        controls.target.copy(v.target);
        controls.update();
        centreNow();
      } else if (sizeChanged) {
        controls.minDistance = 40;
        controls.maxDistance = 220;
        settle = true;
      }
      if (first) {
        controls.minDistance = 40;
        controls.maxDistance = 220;
      }
    },
    setOpen(v) {
      for (const s of states.values()) s.to = v;
      settle = true;
      invalidate();
    },
    // how open it is: "open", "shut" or "mixed"
    openness() {
      const v = [...states.values()].map((s) => s.to);
      return v.every((x) => x > 0.5) ? "open" : v.every((x) => x < 0.5) ? "shut" : "mixed";
    },
    // for still pictures: put everything at once, no animation
    snap(v) {
      for (const s of states.values()) s.now = s.to = v;
      applyPose();
      invalidate();
    },
    pose(name, instant = false) {
      const to = poseVectors(name);
      if (instant) {
        camera.position.copy(to.pos);
        controls.target.copy(to.target);
        controls.update();
        centreNow();
        invalidate();
        return;
      }
      settle = true;
      camMove = { t: 0, from: { pos: camera.position.clone(), target: controls.target.clone() }, to };
      invalidate();
    },
    render() {
      centreNow();
      shadowsAgain();
      renderer.render(scene, camera);
    },
    ready() {
      return [...textures.values()].every((t) => t.image && t.image.complete !== false && t.source?.data);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("pageshow", onShow);
      clear();
      for (const t of textures.values()) t.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
