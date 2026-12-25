// Twikia Studios — Aurora Glow WebGL Star-Knot Background
// Zero external dependencies (no Three.js needed), 1 draw call, 0 per-frame buffer uploads.
// Features:
//   - Bigger centered (3,5) Twilight Knot in Emerald / Cyan / Indigo / Violet
//   - High-contrast diagonal corner shadow gradient + chasing light pulses
//   - Strictly monotonic time & pixel-based damped scroll (immune to lazy-load height shifts)
//   - Native VSync rAF pacing (smooth on 60Hz, 120Hz, 144Hz displays)
//   - Whisper-subtle GPU hover (r = 0.11, zero raycasting) + elastic click burst
//   - Zero-layout-thrash scroll handler + wheel fallback for short pages (e.g. products/)

const SECTION_ORDER = ['home', 'games', 'about', 'contact', 'projects', 'videos'];
const MAX_CLICKS = 4;
const BASE_BG = [0.008, 0.020, 0.039]; // #02050a — deep midnight for maximum contrast
const SCROLL_PIXELS_PER_RADIAN = 2600.0; // Fixed scale so scrollHeight changes never glitch rotation

function hexToRgb(h) {
	const s = h.replace('#', '');
	return [
		parseInt(s.substring(0, 2), 16) / 255,
		parseInt(s.substring(2, 4), 16) / 255,
		parseInt(s.substring(4, 6), 16) / 255
	];
}

function makeSection(cA, cB, cC, cD, speed, energy) {
	return {
		colorA: hexToRgb(cA),
		colorB: hexToRgb(cB),
		colorC: hexToRgb(cC),
		colorD: hexToRgb(cD),
		speed,
		energy
	};
}

const SECTIONS = {
	home:     makeSection('#10b981', '#22d3ee', '#6366f1', '#c084fc', 0.90, 1.08),
	games:    makeSection('#34d399', '#38bdf8', '#818cf8', '#e879f9', 1.05, 1.12),
	about:    makeSection('#2dd4bf', '#60a5fa', '#a5b4fc', '#d8b4fe', 0.70, 0.92),
	contact:  makeSection('#10b981', '#38bdf8', '#a855f7', '#f472b6', 0.90, 1.06),
	projects: makeSection('#22d3ee', '#10b981', '#6366f1', '#c084fc', 0.95, 1.08),
	videos:   makeSection('#5eead4', '#38bdf8', '#818cf8', '#c084fc', 0.82, 1.00)
};

const VERT_SRC = `
precision highp float;
attribute vec3 aPos;
attribute vec4 aSeed;
uniform float uTime;
uniform float uScroll;
uniform float uAspect;
uniform float uPixelRatio;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uColorD;
uniform float uEnergy;
uniform vec4 uPointer;
uniform vec4 uClicks[4];
varying vec3 vColor;
varying float vAlpha;
varying float vAngle;

mat2 rot2(float a) {
	float c = cos(a), s = sin(a);
	return mat2(c, -s, s, c);
}

vec3 palette4(float t) {
	float x = clamp(t, 0.0, 1.0) * 3.0;
	if (x < 1.0) return mix(uColorA, uColorB, x);
	if (x < 2.0) return mix(uColorB, uColorC, x - 1.0);
	return mix(uColorC, uColorD, x - 2.0);
}

vec3 spectrum(float t) {
	return 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
}

float dirShade(vec2 ndc, vec2 lightDir, float floorVal, float softness) {
	float proj = dot(ndc, normalize(lightDir));
	return mix(floorVal, 1.0, smoothstep(-softness, softness, proj));
}

float subtleHover(vec2 ndc, float radius, out vec2 dirOut) {
	vec2 d = ndc - uPointer.xy;
	vec2 scaled = vec2(d.x * uAspect, d.y);
	float dist = length(scaled) + 0.0001;
	dirOut = d / (length(d) + 0.0001);
	return uPointer.z * exp(-(dist * dist) / (radius * radius));
}

vec2 helixBurst(vec2 ndc, float ringSpeed, float ringWidth, out float waveOut, out float flashOut) {
	vec2 push = vec2(0.0);
	float wTotal = 0.0;
	float fTotal = 0.0;
	for (int i = 0; i < 4; i++) {
		vec4 ck = uClicks[i];
		if (ck.w > 0.001) {
			vec2 delta = ndc - ck.xy;
			vec2 scaled = vec2(delta.x * uAspect, delta.y);
			float dist = length(scaled) + 0.03;
			float age = ck.z;
			float burst = ck.w * exp(-dist * 2.55) * sin(min(age * 2.9, 3.14159)) * exp(-age * 0.88) * 0.22;
			push += (delta / (length(delta) + 0.03)) * burst;
			float r = age * ringSpeed;
			float dr = (dist - r) / ringWidth;
			float ring = exp(-(dr * dr));
			float fade = ck.w * max(0.0, 1.0 - age * 0.6);
			wTotal += ring * fade;
			fTotal += ring * fade * smoothstep(0.65, 0.0, age * 0.48);
		}
	}
	waveOut = min(wTotal, 2.0);
	flashOut = min(fTotal, 1.5);
	return push;
}

void main() {
	float t = uTime;
	float s = aPos.x * 6.28318;
	float strand = aPos.y * 6.28318;
	float jitter = aPos.z * 0.28;
	float angle = s + t * 0.18 + strand * 0.25 + uScroll * 0.95;
	float majorR = 0.68 + cos(5.0 * angle) * 0.28;
	float x = majorR * cos(3.0 * angle) + jitter * cos(5.0 * angle);
	float y = majorR * sin(3.0 * angle) + jitter * sin(5.0 * angle);
	float z = sin(5.0 * angle) * 0.46 + jitter;
	float ry = t * 0.15 + uScroll * 1.15;
	vec2 xz = rot2(ry) * vec2(x, z); x = xz.x; z = xz.y;
	vec2 yz = rot2(0.46) * vec2(y, z); y = yz.x; z = yz.y;
	float depth = 1.48 - z * 0.76;
	vec2 ndc = vec2(x / max(uAspect, 0.7) * 1.32, y) / max(0.58, depth * 0.74);

	vec2 hDir;
	float hv = subtleHover(ndc, 0.11, hDir);
	ndc += hDir * hv * 0.022;

	float ck = 0.0, flash = 0.0;
	ndc += helixBurst(ndc, 1.45, 0.19, ck, flash);

	// High-contrast diagonal gradient: deep shadow bottom-left -> bright aurora upper-right
	float shade = dirShade(ndc, vec2(0.82, 0.58), 0.06, 0.88);
	float chase = pow(max(0.0, sin(s * 8.0 - t * 2.2 + strand * 2.0)), 4.2);
	float twinkle = 0.40 + 0.60 * smoothstep(0.25, 1.0, sin(t * (1.8 + aSeed.x * 2.8) + aSeed.y * 20.0));
	float lum = clamp((shade * (0.48 + twinkle * 0.36) + chase * 0.96 * (0.24 + 0.76 * shade) + hv * 0.42 + ck * 1.28) * (1.32 - depth * 0.28), 0.0, 1.82);

	vec3 col = palette4(clamp(aPos.x + aPos.y * 0.35 + chase * 0.14, 0.0, 1.0));
	col = mix(col, spectrum(s * 0.318 + t * 0.06), clamp(hv * 0.22 + flash * 0.45, 0.0, 0.62));
	vColor = col * (0.62 + lum * 0.68);
	vAlpha = clamp(lum * uEnergy * 0.88, 0.0, 0.96);
	vAngle = t * 0.58 * (aSeed.z - 0.5) + aSeed.w * 3.14;

	gl_Position = vec4(ndc, 0.0, 1.0);
	gl_PointSize = clamp((5.4 + (1.5 - depth) * 9.2 + chase * 5.2 + hv * 3.0 + ck * 15.0) * uPixelRatio, 2.8, 32.0);
}
`;

const FRAG_SRC = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
varying float vAngle;

mat2 rot2(float a) {
	float c = cos(a), s = sin(a);
	return mat2(c, -s, s, c);
}

void main() {
	vec2 p = rot2(vAngle) * (gl_PointCoord - 0.5);
	float d = abs(p.x) + abs(p.y);
	float diam = 1.0 - smoothstep(0.14, 0.32, d);
	float crossRay = exp(-(abs(p.x) * abs(p.y) * 95.0 + (abs(p.x) + abs(p.y)) * 5.6));
	float core = exp(-dot(p, p) * 32.0);
	float a = (diam * 0.50 + crossRay * 0.86 + core * 0.78) * vAlpha;
	gl_FragColor = vec4(vColor * (0.90 + core * 1.05), a);
}
`;

function lerp(a, b, t) {
	return a + (b - a) * t;
}

function clamp01(v) {
	return v < 0 ? 0 : (v > 1 ? 1 : v);
}

function prand(n) {
	const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
	return s - Math.floor(s);
}

function buildKnotGeometry() {
	const strands = 4;
	const perStrand = 620; // 2,480 points total (15.5x fewer than legacy 38,400)
	const count = strands * perStrand;
	const pos = new Float32Array(count * 3);
	const seed = new Float32Array(count * 4);
	let idx = 0;
	for (let s = 0; s < strands; s++) {
		for (let i = 0; i < perStrand; i++) {
			pos[idx * 3] = i / Math.max(1, perStrand - 1);
			pos[idx * 3 + 1] = s / strands;
			pos[idx * 3 + 2] = prand(idx * 2.11 + 0.67) - 0.5;
			seed[idx * 4] = prand(idx * 1.27 + 0.89);
			seed[idx * 4 + 1] = prand(idx * 2.83 + 1.53);
			seed[idx * 4 + 2] = prand(idx * 4.09 + 2.97);
			seed[idx * 4 + 3] = prand(idx * 5.71 + 4.49);
			idx++;
		}
	}
	return { count, pos, seed };
}

let container = null;
let canvas = null;
let gl = null;
let ctx2d = null;
let program = null;
let posBuf = null;
let seedBuf = null;
let pointCount = 0;
let uniforms = null;
let geom2d = null;
let resizeObserver = null;

let rafId = 0;
let running = false;
let paused = false;
let reducedMotion = false;

let simTime = 0;
let lastNow = 0;
let viewWidth = 1;
let viewHeight = 1;
let lastResizeHeight = 0;
let pixelRatio = 1;
let aspect = 1;
let maxScroll = 0;
let targetScrollY = 0;
let smoothScrollY = 0;
let targetScrollProgress = 0;
let smoothScrollProgress = 0;
let virtualScroll = 0;

let pointerTargetX = 0;
let pointerTargetY = 0;
let pointerTargetOn = 0;
let pointerX = 0;
let pointerY = 0;
let pointerOn = 0;

const clicks = new Float32Array(MAX_CLICKS * 4);
let clickCursor = 0;

const currColorA = SECTIONS.home.colorA.slice();
const currColorB = SECTIONS.home.colorB.slice();
const currColorC = SECTIONS.home.colorC.slice();
const currColorD = SECTIONS.home.colorD.slice();
let currSpeed = SECTIONS.home.speed;
let currEnergy = SECTIONS.home.energy;

function compileShader(type, source) {
	const sh = gl.createShader(type);
	gl.shaderSource(sh, source);
	gl.compileShader(sh);
	if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
		const err = gl.getShaderInfoLog(sh);
		gl.deleteShader(sh);
		throw new Error('Shader compile failed: ' + err);
	}
	return sh;
}

function updateScrollBounds() {
	maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
	targetScrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
	if (maxScroll > 20) {
		targetScrollProgress = clamp01(targetScrollY / maxScroll);
	}
}

function onScroll() {
	// Zero layout reads during scroll — uses cached maxScroll and damped pixel scroll
	targetScrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
	if (maxScroll > 20) {
		targetScrollProgress = clamp01(targetScrollY / maxScroll);
	}
}

function onWheel(e) {
	// Gentle fallback for short pages with no vertical overflow
	if (maxScroll <= 20) {
		virtualScroll = clamp01(virtualScroll + e.deltaY * 0.00045);
		targetScrollProgress = virtualScroll;
		targetScrollY = virtualScroll * SCROLL_PIXELS_PER_RADIAN;
	}
}

function onPointerMove(e) {
	pointerTargetX = (e.clientX / viewWidth) * 2.0 - 1.0;
	pointerTargetY = -((e.clientY / viewHeight) * 2.0 - 1.0);
	pointerTargetOn = 1.0;
}

function onPointerLeave() {
	pointerTargetOn = 0.0;
}

function onVisibilityChange() {
	paused = document.hidden;
	if (!paused) {
		lastNow = performance.now();
	}
}

function onWindowResize(force) {
	if (!canvas) return;
	const newW = Math.max(1, window.innerWidth);
	const newH = Math.max(1, window.innerHeight);
	// Ignore tiny mobile URL-bar height changes during scroll to avoid GPU buffer realloc stalls
	if (!force && newW === viewWidth && Math.abs(newH - lastResizeHeight) < 90 && canvas.width > 0) {
		updateScrollBounds();
		return;
	}
	viewWidth = newW;
	viewHeight = newH;
	lastResizeHeight = newH;
	pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
	aspect = viewWidth / viewHeight;
	const pw = Math.max(1, Math.floor(viewWidth * pixelRatio));
	const ph = Math.max(1, Math.floor(viewHeight * pixelRatio));
	if (canvas.width !== pw || canvas.height !== ph) {
		canvas.width = pw;
		canvas.height = ph;
	}
	if (gl) {
		gl.viewport(0, 0, pw, ph);
	}
	updateScrollBounds();
}

function triggerClickEffect(clientX, clientY) {
	const x = typeof clientX === 'number' ? clientX : viewWidth * 0.5;
	const y = typeof clientY === 'number' ? clientY : viewHeight * 0.5;
	const base = clickCursor * 4;
	clicks[base] = (x / viewWidth) * 2.0 - 1.0;
	clicks[base + 1] = -((y / viewHeight) * 2.0 - 1.0);
	clicks[base + 2] = 0.0;
	clicks[base + 3] = 1.0;
	clickCursor = (clickCursor + 1) % MAX_CLICKS;
}

function onDocumentClick(e) {
	triggerClickEffect(e.clientX, e.clientY);
}

function renderFrame(dt) {
	const motionScale = reducedMotion ? 0.15 : 1.0;

	// Critically damped scroll smoothing: never snaps on fast flicks or lazy-load height jumps
	const sk = 1.0 - Math.exp(-dt * 9.0);
	smoothScrollY = lerp(smoothScrollY, targetScrollY, sk);
	smoothScrollProgress = lerp(smoothScrollProgress, targetScrollProgress, 1.0 - Math.exp(-dt * 5.0));
	const scrollRotation = smoothScrollY / SCROLL_PIXELS_PER_RADIAN;

	// Smoothly interpolate section colors & animation rate
	const exact = smoothScrollProgress * (SECTION_ORDER.length - 1);
	const i0 = Math.floor(exact);
	const i1 = Math.min(i0 + 1, SECTION_ORDER.length - 1);
	const f = exact - i0;
	const s0 = SECTIONS[SECTION_ORDER[i0]];
	const s1 = SECTIONS[SECTION_ORDER[i1]];
	const k = 1.0 - Math.exp(-dt * 4.5);

	for (let c = 0; c < 3; c++) {
		currColorA[c] = lerp(currColorA[c], lerp(s0.colorA[c], s1.colorA[c], f), k);
		currColorB[c] = lerp(currColorB[c], lerp(s0.colorB[c], s1.colorB[c], f), k);
		currColorC[c] = lerp(currColorC[c], lerp(s0.colorC[c], s1.colorC[c], f), k);
		currColorD[c] = lerp(currColorD[c], lerp(s0.colorD[c], s1.colorD[c], f), k);
	}
	currSpeed = lerp(currSpeed, lerp(s0.speed, s1.speed, f), k);
	currEnergy = lerp(currEnergy, lerp(s0.energy, s1.energy, f), k);

	// Strictly monotonic time integration — slowing down never reverses animations
	simTime += dt * motionScale * Math.max(0.05, currSpeed);

	// Smooth GPU hover pointer
	const pk = 1.0 - Math.exp(-dt * 9.0);
	pointerX = lerp(pointerX, pointerTargetX, pk);
	pointerY = lerp(pointerY, pointerTargetY, pk);
	pointerOn = lerp(pointerOn, pointerTargetOn, 1.0 - Math.exp(-dt * 5.0));

	// Advance click burst timers
	for (let i = 0; i < MAX_CLICKS; i++) {
		const b = i * 4;
		if (clicks[b + 3] > 0.001) {
			clicks[b + 2] += dt;
			if (clicks[b + 2] > 1.8) {
				clicks[b + 3] = 0.0;
			}
		}
	}

	if (gl) {
		gl.clearColor(BASE_BG[0], BASE_BG[1], BASE_BG[2], 1.0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.uniform1f(uniforms.uTime, simTime);
		gl.uniform1f(uniforms.uScroll, scrollRotation);
		gl.uniform1f(uniforms.uAspect, aspect);
		gl.uniform1f(uniforms.uPixelRatio, pixelRatio);
		gl.uniform3f(uniforms.uColorA, currColorA[0], currColorA[1], currColorA[2]);
		gl.uniform3f(uniforms.uColorB, currColorB[0], currColorB[1], currColorB[2]);
		gl.uniform3f(uniforms.uColorC, currColorC[0], currColorC[1], currColorC[2]);
		gl.uniform3f(uniforms.uColorD, currColorD[0], currColorD[1], currColorD[2]);
		gl.uniform1f(uniforms.uEnergy, currEnergy);
		gl.uniform4f(uniforms.uPointer, pointerX, pointerY, pointerOn, 0.0);
		gl.uniform4fv(uniforms.uClicks, clicks);
		gl.drawArrays(gl.POINTS, 0, pointCount);
	} else if (ctx2d && geom2d) {
		const w = canvas.width;
		const h = canvas.height;
		ctx2d.fillStyle = '#02050a';
		ctx2d.fillRect(0, 0, w, h);
		ctx2d.fillStyle = 'rgba(34, 211, 238, 0.55)';
		const step = 4;
		for (let i = 0; i < geom2d.count; i += step) {
			const s = geom2d.pos[i * 3] * 6.28318;
			const ang = s + simTime * 0.18 + scrollRotation * 0.95;
			const r = 0.34 + Math.cos(5.0 * ang) * 0.14;
			const x = (Math.cos(3.0 * ang) * r + 0.5) * w;
			const y = (Math.sin(3.0 * ang) * r + 0.5) * h;
			ctx2d.fillRect(x, y, 2.5, 2.5);
		}
	}
}

function animate(now) {
	if (!running) return;
	rafId = requestAnimationFrame(animate);
	if (paused) return;

	// Native VSync cadence — no artificial throttle that causes 30fps drops or 120Hz judder
	const dt = Math.min(0.05, Math.max(0.0005, (now - lastNow) * 0.001));
	lastNow = now;
	renderFrame(dt);
}

function initThreeBackground() {
	if (running) return;
	container = document.getElementById('threejs-background');
	if (!container) return;

	reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	canvas = document.createElement('canvas');
	canvas.style.width = '100%';
	canvas.style.height = '100%';
	canvas.style.display = 'block';
	canvas.setAttribute('aria-hidden', 'true');
	container.innerHTML = '';
	container.appendChild(canvas);

	const opts = {
		alpha: false,
		antialias: false,
		depth: false,
		stencil: false,
		powerPreference: 'default',
		preserveDrawingBuffer: false
	};
	gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);

	const data = buildKnotGeometry();
	pointCount = data.count;

	if (gl) {
		const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
		const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
		program = gl.createProgram();
		gl.attachShader(program, vs);
		gl.attachShader(program, fs);
		gl.linkProgram(program);
		gl.deleteShader(vs);
		gl.deleteShader(fs);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			throw new Error('Program link failed: ' + gl.getProgramInfoLog(program));
		}

		gl.useProgram(program);
		gl.disable(gl.DEPTH_TEST);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

		posBuf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
		gl.bufferData(gl.ARRAY_BUFFER, data.pos, gl.STATIC_DRAW);
		const aPos = gl.getAttribLocation(program, 'aPos');
		gl.enableVertexAttribArray(aPos);
		gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

		seedBuf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
		gl.bufferData(gl.ARRAY_BUFFER, data.seed, gl.STATIC_DRAW);
		const aSeed = gl.getAttribLocation(program, 'aSeed');
		gl.enableVertexAttribArray(aSeed);
		gl.vertexAttribPointer(aSeed, 4, gl.FLOAT, false, 0, 0);

		uniforms = {
			uTime: gl.getUniformLocation(program, 'uTime'),
			uScroll: gl.getUniformLocation(program, 'uScroll'),
			uAspect: gl.getUniformLocation(program, 'uAspect'),
			uPixelRatio: gl.getUniformLocation(program, 'uPixelRatio'),
			uColorA: gl.getUniformLocation(program, 'uColorA'),
			uColorB: gl.getUniformLocation(program, 'uColorB'),
			uColorC: gl.getUniformLocation(program, 'uColorC'),
			uColorD: gl.getUniformLocation(program, 'uColorD'),
			uEnergy: gl.getUniformLocation(program, 'uEnergy'),
			uPointer: gl.getUniformLocation(program, 'uPointer'),
			uClicks: gl.getUniformLocation(program, 'uClicks[0]') || gl.getUniformLocation(program, 'uClicks')
		};
	} else {
		ctx2d = canvas.getContext('2d');
		geom2d = data;
	}

	onWindowResize(true);
	// Snap initial scroll state & warm up GPU shader immediately before first scroll
	smoothScrollY = targetScrollY;
	smoothScrollProgress = targetScrollProgress;
	renderFrame(0.016);

	if (typeof ResizeObserver !== 'undefined' && document.body) {
		resizeObserver = new ResizeObserver(updateScrollBounds);
		resizeObserver.observe(document.body);
	}

	window.addEventListener('resize', onWindowResize, { passive: true });
	window.addEventListener('load', updateScrollBounds, { passive: true });
	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('wheel', onWheel, { passive: true });
	document.addEventListener('pointermove', onPointerMove, { passive: true });
	document.addEventListener('pointerleave', onPointerLeave, { passive: true });
	document.addEventListener('visibilitychange', onVisibilityChange);
	document.addEventListener('click', onDocumentClick, { passive: true });

	running = true;
	lastNow = performance.now();
	rafId = requestAnimationFrame(animate);
}

function resizeThreeBackground() {
	onWindowResize(true);
}

function disposeThreeBackground() {
	running = false;
	if (rafId) cancelAnimationFrame(rafId);
	rafId = 0;

	window.removeEventListener('resize', onWindowResize);
	window.removeEventListener('load', updateScrollBounds);
	window.removeEventListener('scroll', onScroll);
	window.removeEventListener('wheel', onWheel);
	document.removeEventListener('pointermove', onPointerMove);
	document.removeEventListener('pointerleave', onPointerLeave);
	document.removeEventListener('visibilitychange', onVisibilityChange);
	document.removeEventListener('click', onDocumentClick);
	if (resizeObserver) {
		resizeObserver.disconnect();
		resizeObserver = null;
	}

	if (gl) {
		if (posBuf) gl.deleteBuffer(posBuf);
		if (seedBuf) gl.deleteBuffer(seedBuf);
		if (program) gl.deleteProgram(program);
		posBuf = null;
		seedBuf = null;
		program = null;
		gl = null;
	}
	ctx2d = null;
	geom2d = null;
	if (canvas && canvas.parentNode) {
		canvas.parentNode.removeChild(canvas);
	}
	canvas = null;
}

window.ThreeBackground = {
	initThreeBackground,
	resizeThreeBackground,
	disposeThreeBackground,
	triggerClickEffect
};

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initThreeBackground);
} else {
	initThreeBackground();
}
