// The room model's renderer (Start/RoomModel): WebGL2, boxes, cylinders and
// spheres with flat light from one sun, soft shadows from a shadow map, and a
// few materials worked out in the shader (wood grain, floor boards, tiles,
// window glass, mirror, a glowing bulb). An orthographic camera, as an
// isometric drawing is. Units are inches: x along the back wall, y up, z out
// from it.

const VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
uniform mat4 uModel;
uniform mat3 uNorm;
uniform mat4 uView;
uniform mat4 uLight;
out vec3 vNor;
out vec3 vWorld;
out vec4 vSun;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vWorld = w.xyz;
  vNor = uNorm * aNor;
  // looked up a little off the surface, so it doesn't shade itself
  vSun = uLight * vec4(w.xyz + normalize(vNor) * 0.7, 1.0);
  gl_Position = uView * w;
}`;

const FS = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vNor;
in vec3 vWorld;
in vec4 vSun;
uniform vec3 uColor;
uniform int uMat;
uniform vec3 uSun;
uniform sampler2DShadow uShadow;
uniform vec2 uTexel;
uniform vec4 uRoom; // the room's width, depth, height, the shadows' strength
out vec4 outColor;

float hash(float n) { return fract(sin(n) * 43758.5453); }

float sunlight(float ndl) {
  vec3 p = vSun.xyz / vSun.w * 0.5 + 0.5;
  if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return 1.0;
  float bias = mix(0.0009, 0.0003, ndl);
  float s = 0.0;
  for (int x = -2; x <= 2; x++)
    for (int y = -2; y <= 2; y++)
      s += texture(uShadow, vec3(p.xy + vec2(float(x), float(y)) * uTexel * 1.25, p.z - bias));
  return s / 25.0;
}

void main() {
  vec3 n = normalize(vNor);
  vec3 base = uColor;
  vec3 P = vWorld;

  if (uMat == 1) {
    // wood: long grain up the doors and panels, wavering
    float a = abs(n.y) > 0.5 ? P.x * 0.9 + P.z * 0.35 : (abs(n.z) > 0.5 ? P.x : P.z);
    float g = sin(a * 0.9 + sin(P.y * 0.06 + a * 0.13) * 2.2) * 0.5 + 0.5;
    float g2 = sin(a * 3.1 + P.y * 0.04) * 0.5 + 0.5;
    base *= 0.972 + g * 0.04 + g2 * 0.012;
  } else if (uMat == 2) {
    // floor boards along the back wall, each its own shade, thin seams
    float row = floor(P.z / 5.5);
    float off = hash(row * 7.1) * 48.0;
    float col = floor((P.x + off) / 48.0);
    base *= 0.95 + hash(row * 3.7 + col * 11.3) * 0.08;
    float seam = min(fract(P.z / 5.5), 1.0 - fract(P.z / 5.5)) * 5.5;
    float butt = min(fract((P.x + off) / 48.0), 1.0 - fract((P.x + off) / 48.0)) * 48.0;
    if (n.y > 0.5) base *= mix(0.93, 1.0, smoothstep(0.0, 0.3, min(seam, butt)));
  } else if (uMat == 3) {
    // window glass: sky, the green of a garden low down, a sheen across
    float t = clamp((P.y - 30.0) / 60.0, 0.0, 1.0);
    vec3 sky = mix(vec3(0.80, 0.88, 0.90), vec3(0.62, 0.77, 0.86), t);
    float hedge = smoothstep(0.0, 6.0, 52.0 + sin((P.x + P.z) * 0.28) * 6.0 + sin((P.x + P.z) * 0.71) * 3.0 - P.y);
    base = mix(sky, vec3(0.53, 0.66, 0.48), hedge * 0.85);
    float sheen = smoothstep(0.0, 1.0, 1.0 - abs(fract((P.x + P.z + P.y * 0.9) / 40.0) - 0.5) * 6.0);
    base = mix(base, vec3(1.0), sheen * 0.18);
    outColor = vec4(base, 1.0);
    return;
  } else if (uMat == 4) {
    // tiles, square, with light grout
    vec2 q = abs(n.y) > 0.5 ? P.xz : (abs(n.z) > 0.5 ? P.xy : P.zy);
    vec2 f = abs(fract(q / 12.0) - 0.5) * 12.0;
    float grout = smoothstep(5.75, 5.9, max(f.x, f.y));
    base *= 0.985 + hash(floor(q.x / 12.0) * 5.3 + floor(q.y / 12.0) * 17.9) * 0.03;
    base = mix(base, base * 0.86, grout);
  } else if (uMat == 5) {
    // mirror: the room's light in it, softly
    float t = clamp((P.y - 40.0) / 40.0, 0.0, 1.0);
    base = mix(vec3(0.78, 0.81, 0.82), vec3(0.9, 0.92, 0.93), t);
    float sheen = smoothstep(0.0, 1.0, 1.0 - abs(fract((P.x + P.z + P.y) / 30.0) - 0.5) * 5.0);
    base = mix(base, vec3(1.0), sheen * 0.25);
    outColor = vec4(base, 1.0);
    return;
  } else if (uMat == 6) {
    // a bulb, lit
    float rim = clamp(dot(n, normalize(vec3(0.3, 0.2, 1.0))), 0.0, 1.0);
    outColor = vec4(mix(base * 0.92, vec3(1.0, 0.97, 0.86), 0.35 + rim * 0.45), 1.0);
    return;
  }

  float ndl = max(dot(n, uSun), 0.0);
  float sun = ndl > 0.0 ? sunlight(ndl) : 0.0;
  float sky = 0.5 + 0.5 * n.y;
  vec3 ambient = mix(vec3(0.60, 0.585, 0.57), vec3(0.73, 0.73, 0.75), sky);
  vec3 lit = base * (ambient + vec3(1.0, 0.965, 0.9) * ndl * mix(1.0, sun, uRoom.w) * 0.52);

  // the room's corners in a little shade: low on the walls, the floor by them
  if (uMat == 7 || uMat == 2 || uMat == 4) {
    float wallFoot = smoothstep(0.0, 26.0, P.y);
    float nearBack = smoothstep(0.0, 22.0, P.z);
    float nearLeft = smoothstep(0.0, 22.0, P.x);
    float occ = n.y > 0.5 ? mix(0.9, 1.0, nearBack) * mix(0.9, 1.0, nearLeft) : mix(0.9, 1.0, wallFoot);
    lit *= occ;
  }
  outColor = vec4(lit, 1.0);
}`;

const SHADOW_VS = `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uModel;
uniform mat4 uLight;
void main() { gl_Position = uLight * uModel * vec4(aPos, 1.0); }`;

const SHADOW_FS = `#version 300 es
precision mediump float;
void main() {}`;

// the soft shadow the whole model throws on the page under it
const GROUND_VS = `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uModel;
uniform mat4 uView;
out vec2 vUv;
void main() {
  vUv = aPos.xz;
  gl_Position = uView * uModel * vec4(aPos, 1.0);
}`;

const GROUND_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uHalf; // the slab's half size over the quad's, as a share
uniform float uAlpha;
out vec4 outColor;
void main() {
  vec2 d = abs(vUv) - uHalf;
  float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
  float a = uAlpha * (1.0 - smoothstep(-0.06, 0.16, sd));
  outColor = vec4(vec3(0.16, 0.12, 0.09) * a, a);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
  return s;
}

function program(gl, vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(p, i).name;
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

// ── meshes: unit size, centred ─────────────────────────────────────────────

function boxMesh() {
  const v = [];
  const face = (n, a, b) => {
    // a, b: the face's two directions
    const c = n.map((x) => x * 0.5);
    const q = [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ];
    for (const [s, t] of q) {
      const p = [0, 1, 2].map((i) => c[i] + a[i] * s + b[i] * t);
      v.push(...p, ...n);
    }
  };
  face([0, 0, 1], [1, 0, 0], [0, 1, 0]);
  face([0, 0, -1], [0, 1, 0], [1, 0, 0]);
  face([1, 0, 0], [0, 1, 0], [0, 0, 1]);
  face([-1, 0, 0], [0, 0, 1], [0, 1, 0]);
  face([0, 1, 0], [0, 0, 1], [1, 0, 0]);
  face([0, -1, 0], [1, 0, 0], [0, 0, 1]);
  return new Float32Array(v);
}

// a cylinder along `axis` (0 x, 1 y, 2 z)
function cylMesh(axis, seg = 22) {
  const v = [];
  const put = (p, n) => {
    // p, n given along y: turn them to the axis
    const turn = (a) => (axis === 1 ? a : axis === 0 ? [a[1], a[0], a[2]] : [a[0], a[2], a[1]]);
    const P = turn(p);
    const N = turn(n);
    // keep the winding counter-clockwise when the turn mirrors
    v.push(...P, ...N);
  };
  const ring = (i) => {
    const a = (i / seg) * Math.PI * 2;
    return [Math.cos(a), Math.sin(a)];
  };
  const tris = [];
  for (let i = 0; i < seg; i++) {
    const [c0, s0] = ring(i);
    const [c1, s1] = ring(i + 1);
    const b0 = [c0 * 0.5, -0.5, s0 * 0.5];
    const b1 = [c1 * 0.5, -0.5, s1 * 0.5];
    const t0 = [c0 * 0.5, 0.5, s0 * 0.5];
    const t1 = [c1 * 0.5, 0.5, s1 * 0.5];
    const n0 = [c0, 0, s0];
    const n1 = [c1, 0, s1];
    tris.push([b0, n0], [t1, n1], [b1, n1], [b0, n0], [t0, n0], [t1, n1]);
    tris.push([[0, 0.5, 0], [0, 1, 0]], [t1, [0, 1, 0]], [t0, [0, 1, 0]]);
    tris.push([[0, -0.5, 0], [0, -1, 0]], [b0, [0, -1, 0]], [b1, [0, -1, 0]]);
  }
  // a turn about x or z swaps two axes, which mirrors: reverse the winding
  const mirror = axis !== 1;
  for (let i = 0; i < tris.length; i += 3) {
    const t = mirror ? [tris[i], tris[i + 2], tris[i + 1]] : [tris[i], tris[i + 1], tris[i + 2]];
    for (const [p, n] of t) put(p, n);
  }
  return new Float32Array(v);
}

function sphereMesh(lat = 12, lon = 18) {
  const v = [];
  const pt = (i, j) => {
    const th = (i / lat) * Math.PI;
    const ph = (j / lon) * Math.PI * 2;
    const n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
    return [n.map((x) => x * 0.5), n];
  };
  for (let i = 0; i < lat; i++)
    for (let j = 0; j < lon; j++) {
      const a = pt(i, j);
      const b = pt(i + 1, j);
      const c = pt(i + 1, j + 1);
      const d = pt(i, j + 1);
      for (const [p, n] of [a, c, b, a, d, c]) v.push(...p, ...n);
    }
  return new Float32Array(v);
}

function quadMesh() {
  // the ground's quad, x and z from -1 to 1
  const v = [-1, 0, -1, 0, 1, 0, -1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, -1, 0, -1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, -1, 0, 1, 0];
  return new Float32Array(v);
}

// ── matrices (column-major) ────────────────────────────────────────────────

export function mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => {
  const l = Math.hypot(...a) || 1;
  return a.map((x) => x / l);
};

// a camera's basis looking from `eye` at `at`
export function basis(eye, at) {
  const f = norm(sub(at, eye));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  return { r, u, f };
}

export function lookAt(eye, at) {
  const { r, u, f } = basis(eye, at);
  return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1]);
}

export function ortho(l, r, b, t, n, f) {
  return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]);
}

// a part's matrix and its normals' (size `s`, centre `c`, turned `ry` about y)
function modelOf(c, s, ry = 0) {
  const cs = Math.cos(ry);
  const sn = Math.sin(ry);
  const m = new Float32Array([cs * s[0], 0, -sn * s[0], 0, 0, s[1], 0, 0, sn * s[2], 0, cs * s[2], 0, c[0], c[1], c[2], 1]);
  const ix = 1 / (s[0] || 1e-4);
  const iy = 1 / (s[1] || 1e-4);
  const iz = 1 / (s[2] || 1e-4);
  const n = new Float32Array([cs * ix, 0, -sn * ix, 0, iy, 0, sn * iz, 0, cs * iz]);
  return { m, n };
}

export const MATS = { plain: 0, wood: 1, floor: 2, glass: 3, tile: 4, mirror: 5, bulb: 6, wall: 7 };

// ── the renderer ───────────────────────────────────────────────────────────

export function createRenderer(canvas, { shadowSize = 2048 } = {}) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) return null;

  let main, shadow, ground;
  try {
    main = program(gl, VS, FS);
    shadow = program(gl, SHADOW_VS, SHADOW_FS);
    ground = program(gl, GROUND_VS, GROUND_FS);
  } catch (e) {
    console.warn("RoomModel:", e.message);
    return null;
  }

  const meshes = {};
  const upload = (name, data) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    meshes[name] = { vao, buf, count: data.length / 6 };
  };
  upload("box", boxMesh());
  upload("cyl", cylMesh(1));
  upload("cylx", cylMesh(0));
  upload("cylz", cylMesh(2));
  upload("sph", sphereMesh());
  upload("quad", quadMesh());
  gl.bindVertexArray(null);

  // the shadow map
  const depth = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, shadowSize, shadowSize);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const SUN = norm([0.42, 1, 0.62]);

  // the sun's view over the room's box
  function lightOf(bounds) {
    const [x0, y0, z0, x1, y1, z1] = bounds;
    const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
    const R = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + 4;
    const eye = c.map((v, i) => v + SUN[i] * R * 2);
    return mul(ortho(-R, R, -R, R, 0.1, R * 4), lookAt(eye, c));
  }

  function drawParts(list, prog, isShadow) {
    for (const p of list) {
      if (isShadow && p.noShadow) continue;
      if (p.s[0] < 0.01 || p.s[1] < 0.01 || p.s[2] < 0.01) continue;
      const mesh = meshes[p.shape || "box"];
      const { m, n } = modelOf(p.c, p.s, p.ry);
      gl.uniformMatrix4fv(prog.u.uModel, false, m);
      if (!isShadow) {
        gl.uniformMatrix3fv(prog.u.uNorm, false, n);
        gl.uniform3fv(prog.u.uColor, p.rgb);
        gl.uniform1i(prog.u.uMat, p.mat || 0);
      }
      gl.bindVertexArray(mesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    }
  }

  let light = null;

  return {
    gl,
    // parts: [{ c, s, ry, shape, rgb, mat, noShadow }]; view: the camera's
    // matrix; bounds: the room's box; slab: [x0, z0, x1, z1, y] for the
    // ground shadow; reshadow: the parts moved since the last frame
    render({ parts, view, bounds, slab, reshadow, shadowStrength = 1 }) {
      const w = canvas.width;
      const h = canvas.height;
      if (!light || reshadow) {
        light = lightOf(bounds);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, shadowSize, shadowSize);
        gl.enable(gl.DEPTH_TEST);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(2, 3);
        gl.useProgram(shadow.p);
        gl.uniformMatrix4fv(shadow.u.uLight, false, light);
        drawParts(parts, shadow, true);
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }

      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);

      gl.useProgram(main.p);
      gl.uniformMatrix4fv(main.u.uView, false, view);
      gl.uniformMatrix4fv(main.u.uLight, false, light);
      gl.uniform3fv(main.u.uSun, SUN);
      gl.uniform2f(main.u.uTexel, 1 / shadowSize, 1 / shadowSize);
      gl.uniform4f(main.u.uRoom, bounds[3], bounds[5], bounds[4], shadowStrength);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, depth);
      gl.uniform1i(main.u.uShadow, 0);
      drawParts(parts, main, false);

      // the soft shadow under the slab, last, blended over the page
      if (slab) {
        const [x0, z0, x1, z1, y] = slab;
        const hx = (x1 - x0) / 2;
        const hz = (z1 - z0) / 2;
        const grow = 1.35;
        gl.disable(gl.CULL_FACE);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.useProgram(ground.p);
        const { m } = modelOf([(x0 + x1) / 2 + 10, y, (z0 + z1) / 2 + 10], [hx * grow, 1, hz * grow]);
        gl.uniformMatrix4fv(ground.u.uModel, false, m);
        gl.uniformMatrix4fv(ground.u.uView, false, view);
        gl.uniform2f(ground.u.uHalf, 1 / grow, 1 / grow);
        gl.uniform1f(ground.u.uAlpha, 0.2);
        gl.bindVertexArray(meshes.quad.vao);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      gl.bindVertexArray(null);
    },
    dispose() {
      for (const k in meshes) {
        gl.deleteBuffer(meshes[k].buf);
        gl.deleteVertexArray(meshes[k].vao);
      }
      gl.deleteTexture(depth);
      gl.deleteFramebuffer(fbo);
      // (not losing the context: React's second mount in development draws
      // on the same canvas again)
      for (const p of [main, shadow, ground]) gl.deleteProgram(p.p);
    },
  };
}
