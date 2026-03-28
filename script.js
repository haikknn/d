const title = document.querySelector("#title");
const counter = document.querySelector("#counter");
const button = document.querySelector("#counter-button");

title.innerText = "JavaScript";
let count = 0;

button.addEventListener("click", () => {
  count++;
  counter.innerText = count;
});
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>GRID RIDER 2.0</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Mono:wght@400;700&family=Rajdhani:wght@500;700&display=swap" rel="stylesheet" />
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<style>
:root {
  --cyan: #00f5d4;
  --pink: #f72585;
  --yellow: #ffd60a;
  --purple: #7209b7;
  --blue: #3a86ff;
  --bg: #05050f;
  --panel: rgba(5, 5, 20, 0.84);
  --border: rgba(0, 245, 212, 0.2);
  --shadow-c: 0, 245, 212;
  --shadow-p: 247, 37, 133;
}

* { box-sizing: border-box; }
html, body {
  margin: 0; width: 100%; height: 100%; overflow: hidden;
  background: #030308; color: white; font-family: 'Rajdhani', sans-serif;
  user-select: none; touch-action: none; cursor: crosshair;
}

#canvas-container, #fx-layer, #ui-layer, #start-screen, #mission-report, #pause-menu {
  position: absolute; inset: 0;
}

#canvas-container { z-index: 1; }
#fx-layer { z-index: 5; pointer-events: none; }
#ui-layer { z-index: 10; pointer-events: none; display: flex; flex-direction: column; justify-content: space-between; padding: 20px; }
#ui-layer * { pointer-events: auto; }
#start-screen { z-index: 30; }
#mission-report { z-index: 60; display: none; }
#pause-menu { z-index: 55; display: none; }

/* Visual Post-Processing Overlays */
#crt-overlay {
  position: absolute; inset: 0; pointer-events: none;
  background: repeating-linear-gradient(0deg, rgba(255,255,255,0.01) 0px, rgba(0,0,0,0.1) 2px, transparent 3px);
  z-index: 20; mix-blend-mode: overlay;
}

#vignette {
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(circle at center, transparent 40%, rgba(0,0,0,0.8) 100%);
  z-index: 21;
}

#hit-flash {
  position: absolute; inset: 0; pointer-events: none;
  opacity: 0; z-index: 25; background: white; transition: opacity 0.1s;
}

/* HUD Styling */
.hud-panel {
  padding: 12px 18px;
  background: rgba(10, 15, 30, 0.4);
  backdrop-filter: blur(15px);
  border: 1px solid var(--border);
  border-radius: 4px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
}

.top-hud { display: grid; grid-template-columns: 1fr auto 1fr; gap: 20px; align-items: start; }

.hud-left { clip-path: polygon(0 0, 100% 0, 85% 100%, 0 100%); }
.hud-right { clip-path: polygon(15% 0, 100% 0, 100% 100%, 0 100%); text-align: right; }

.hud-value { font-family: 'Bebas Neue', sans-serif; font-size: 32px; color: var(--cyan); text-shadow: 0 0 10px var(--cyan); line-height: 1; }
.hud-label { font-family: 'Space Mono', monospace; font-size: 9px; text-transform: uppercase; opacity: 0.5; letter-spacing: 2px; }

#combo-core { width: 100px; height: 100px; position: relative; margin: 0 auto; }
#combo-core svg { transform: rotate(-90deg); }
#combo-ring-fill { stroke: var(--pink); stroke-dasharray: 302; stroke-dashoffset: 302; transition: stroke-dashoffset 0.3s; }
#combo-number { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: 'Bebas Neue', sans-serif; font-size: 36px; }

/* Life Pips */
.lives-row { display: flex; gap: 5px; margin-top: 8px; }
.life-pip { width: 18px; height: 6px; background: var(--cyan); border-radius: 1px; transition: 0.3s; }
.life-pip.empty { background: rgba(255,255,255,0.1); box-shadow: none; }

/* Bars */
.bar-track { width: 100%; height: 4px; background: rgba(255,255,255,0.1); margin-top: 5px; border-radius: 2px; overflow: hidden; }
.bar-fill { height: 100%; width: 0%; background: var(--cyan); transition: width 0.3s; }

/* Menu Screens */
.menu-card {
  width: min(90vw, 500px); padding: 40px; text-align: center;
  background: linear-gradient(135deg, rgba(15,20,40,0.95), rgba(5,5,15,0.98));
  border: 1px solid var(--cyan); box-shadow: 0 0 50px rgba(0,245,212,0.2);
}

h1 { font-family: 'Bebas Neue', sans-serif; font-size: clamp(50px, 10vw, 90px); margin: 0; letter-spacing: 8px; background: linear-gradient(to bottom, #fff, var(--cyan)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }

.btn-main {
  width: 100%; padding: 16px; margin-top: 20px;
  background: linear-gradient(90deg, var(--cyan), var(--purple));
  border: none; font-family: 'Bebas Neue', sans-serif; color: white;
  font-size: 24px; cursor: pointer; transition: 0.2s; letter-spacing: 2px;
}
.btn-main:hover { transform: translateY(-2px); filter: brightness(1.2); box-shadow: 0 10px 20px rgba(0,245,212,0.3); }

.world-panel { margin-top: 25px; padding: 20px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); }
.world-input { width: 100%; padding: 12px; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.2); color: white; font-family: 'Space Mono'; margin-bottom: 10px; }

/* Interaction UI */
#perfect-ring {
  position: absolute; width: 180px; height: 180px; border: 2px solid rgba(0,245,212,0.2);
  border-radius: 50%; transform: translate(-50%, -50%); opacity: 0; pointer-events: none;
}

.hit-text {
  position: absolute; font-family: 'Bebas Neue', sans-serif; font-size: 32px;
  pointer-events: none; animation: hitFloat 0.7s cubic-bezier(0.18, 0.89, 0.32, 1.28) forwards;
}

@keyframes hitFloat {
  0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
  20% { opacity: 1; }
  100% { transform: translate(-50%, -180%) scale(1.3); opacity: 0; }
}

#controls-hint {
  text-align: center; font-family: 'Space Mono'; font-size: 10px; color: rgba(255,255,255,0.3);
}

kbd { background: rgba(255,255,255,0.1); padding: 2px 6px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.2); }

#powerup-container { position: absolute; left: 20px; top: 180px; display: flex; flex-direction: column; gap: 10px; }
.pu-badge { padding: 8px 12px; background: rgba(0,0,0,0.6); border-left: 4px solid var(--cyan); font-family: 'Space Mono'; font-size: 11px; animation: slideIn 0.3s forwards; }
@keyframes slideIn { from { transform: translateX(-20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

#mobile-controls { display: none; gap: 10px; padding: 10px; justify-content: center; }
.action-btn { width: 60px; height: 60px; border-radius: 50%; background: rgba(255,255,255,0.15); border: 1px solid white; color: white; display: flex; align-items: center; justify-content: center; font-size: 10px; }

@media (max-width: 768px) {
  #mobile-controls { display: flex; }
  .top-hud { grid-template-columns: 1fr 1fr; }
  #combo-container { grid-column: span 2; order: -1; }
  #controls-hint { display: none; }
}
</style>
</head>
<body>

<div id="canvas-container"></div>

<div id="fx-layer">
  <div id="crt-overlay"></div>
  <div id="vignette"></div>
  <div id="hit-flash"></div>
  <div id="perfect-ring"></div>
</div>

<div id="ui-layer">
  <div class="top-hud">
    <div class="hud-panel hud-left">
      <div class="hud-label">Score</div>
      <div id="score-val" class="hud-value">0</div>
      <div class="lives-row">
        <div class="life-pip" id="p-1"></div>
        <div class="life-pip" id="p-2"></div>
        <div class="life-pip" id="p-3"></div>
      </div>
    </div>

    <div id="combo-container">
      <div id="combo-core">
        <svg viewBox="0 0 110 110" width="100%" height="100%">
          <circle cx="55" cy="55" r="48" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="4"></circle>
          <circle id="combo-ring-fill" cx="55" cy="55" r="48" fill="none" stroke-width="4" stroke-linecap="round"></circle>
        </svg>
        <div id="combo-number" class="hud-value">0</div>
      </div>
      <div id="sync-tier" class="hud-label" style="text-align:center; margin-top:5px; color:var(--cyan)">SYNC: BASE</div>
    </div>

    <div class="hud-panel hud-right">
      <div class="hud-label">Speed</div>
      <div id="speed-val" class="hud-value">1.0x</div>
      <div class="bar-track"><div id="speed-bar" class="bar-fill"></div></div>
      <div class="hud-label" style="margin-top:8px">Pulse</div>
      <div class="bar-track"><div id="pulse-bar" class="bar-fill" style="background:var(--yellow)"></div></div>
    </div>
  </div>

  <div id="powerup-container"></div>

  <div id="bottom-ui">
    <div id="controls-hint">
      <kbd>MUIS</kbd> BEWEEG &nbsp; <kbd>Q</kbd> PULSE &nbsp; <kbd>M</kbd> MUZIEK &nbsp; <kbd>P</kbd> PAUZE &nbsp; <kbd>SPACE</kbd> MUTE
    </div>
    <div id="mobile-controls">
      <div class="action-btn" id="m-pulse">PULSE</div>
      <div class="action-btn" id="m-style">STYLE</div>
      <div class="action-btn" id="m-pause">PAUSE</div>
    </div>
  </div>
</div>

<div id="start-screen">
  <div class="menu-card">
    <h1>GRID RIDER</h1>
    <p style="opacity: 0.5; letter-spacing: 2px;">NEON KINETIC OVERDRIVE</p>
    
    <div class="world-panel">
      <div class="hud-label" style="margin-bottom:10px">AI World Generator</div>
      <input type="text" id="theme-input" class="world-input" placeholder="bijv. Neon Tokyo, Deep Space, Acid Wasteland...">
      <button class="btn-main" id="btn-start">GENEREREN & STARTEN</button>
      <p id="loading-msg" style="display:none; color:var(--cyan); margin-top:10px; font-family:'Space Mono'">Wereld wordt gesynthetiseerd...</p>
    </div>
    
    <button class="btn-main" style="background:transparent; border:1px solid rgba(255,255,255,0.2); font-size:16px;" id="btn-default">STRIKTE DEFAULT MODUS</button>
  </div>
</div>

<div id="mission-report" class="start-screen">
  <div class="menu-card">
    <h1 style="font-size:40px">EXTRACTION COMPLETE</h1>
    <div id="final-stats" style="margin:20px 0; color:var(--cyan); font-family:'Space Mono'"></div>
    <button class="btn-main" id="btn-restart">RE-INITIALISEREN</button>
  </div>
</div>

<div id="pause-menu">
  <div class="menu-card" style="width:300px">
    <h1 style="font-size:40px">PAUZE</h1>
    <button class="btn-main" id="btn-resume">VERDER</button>
    <button class="btn-main" style="background:var(--pink)" id="btn-quit">QUIT</button>
  </div>
</div>

<script>
(() => {
  // Safe DOM Element Helpers
  const $ = id => document.getElementById(id);
  const setStyle = (id, prop, val) => { const el = $(id); if(el) el.style[prop] = val; };
  const setText = (id, val) => { const el = $(id); if(el) el.textContent = val; };
  const setHTML = (id, val) => { const el = $(id); if(el) el.innerHTML = val; };
  const setDisplay = (id, val) => setStyle(id, 'display', val);
  const toggleClass = (id, cls, state) => { const el = $(id); if(el) el.classList.toggle(cls, state); };
  const bindClick = (id, fn) => { const el = $(id); if(el) el.onclick = fn; };

  // Config & State
  let score = 0, combo = 0, speed = 1.0, lives = 3, focus = 0;
  let gameActive = false, isPaused = false, isMuted = false;
  let lastSpawn = 0, currentStyleIdx = 0;
  
  // Movement Knobs
  const BALANCE = {
    baseSpeed: 0.65,
    maxSpeed: 3.5,
    spawnRate: 1200,
    inputSmoothing: 0.15,
    spring: 0.08,
    damping: 0.16,
    tiltRoll: 0.45,
    tiltPitch: 0.25,
    cameraLag: 0.06,
    cameraLookAhead: 0.18,
    trailThreshold: 0.05
  };

  const playerState = {
    pos: new THREE.Vector3(0, 0, 8),
    vel: new THREE.Vector3(0, 0, 0),
    targetPos: new THREE.Vector3(0, 0, 8),
    smoothMouse: new THREE.Vector2(0, 0),
    tilt: new THREE.Euler(0, 0, 0),
    pulseActiveUntil: 0
  };

  const camState = {
    pos: new THREE.Vector3(0, 5, 15),
    shake: 0,
    baseFov: 75,
    lookAt: new THREE.Vector3(0, 0, -20)
  };

  // Three.js Core
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x030308, 0.02);
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  
  const canvasContainer = $('canvas-container');
  if(canvasContainer) canvasContainer.appendChild(renderer.domElement);

  // Lighting
  const amb = new THREE.AmbientLight(0xffffff, 0.3);
  const sun = new THREE.DirectionalLight(0xf72585, 1.2);
  sun.position.set(5, 10, 5);
  const neon = new THREE.PointLight(0x00f5d4, 1.5, 60);
  scene.add(amb, sun, neon);

  // Environment
  const gridA = new THREE.GridHelper(200, 50, 0x00f5d4, 0x051515);
  gridA.position.y = -2;
  const gridB = new THREE.GridHelper(200, 50, 0xf72585, 0x150515);
  gridB.position.y = -2.05;
  scene.add(gridA, gridB);

  const tunnelGroup = new THREE.Group();
  scene.add(tunnelGroup);
  for(let i=0; i<15; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(12, 0.05, 8, 64), new THREE.MeshBasicMaterial({ color: 0x00f5d4, transparent:true, opacity:0.1 }));
    r.position.z = -i * 15;
    tunnelGroup.add(r);
  }

  // Player
  const player = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.5, 2),
    new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x00f5d4, emissiveIntensity: 0.8 })
  );
  player.position.copy(playerState.pos);
  scene.add(player);

  const trails = [];
  const entities = [];

  // Interaction
  const mouse = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -8);

  // Procedural Hard Techno Engine
  class TechnoEngine {
    constructor() {
      this.AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = null;
      this.nodes = null;
      this.intervalId = null;
      this.stepIndex = 0;
      this.steps = 16;
      
      this.onTick = null; 

      this.state = {
        playing: false,
        bpm: 148,
        swing: 6,
        density: 76,
        aggression: 82,
        melodyDensity: 44,
        acidDensity: 62,
        root: 'F',
        scale: 'phrygian',
        leadWave: 'sawtooth',
        patternPreset: 'hammer',
        distortion: 28,
        filterCutoff: 85,
        delayWet: 12,
        reverbWet: 20,
        masterVolume: 82,
        tracks: {
          kick: new Array(this.steps).fill(0),
          clap: new Array(this.steps).fill(0),
          hat: new Array(this.steps).fill(0),
          rumble: new Array(this.steps).fill(0),
          acid: new Array(this.steps).fill(null),
          lead: new Array(this.steps).fill(null),
        }
      };

      this.noteMap = {
        C: 60, 'C#': 61, D: 62, 'D#': 63, E: 64, F: 65,
        'F#': 66, G: 67, 'G#': 68, A: 69, 'A#': 70, B: 71,
      };

      this.scales = {
        minor: [0, 2, 3, 5, 7, 8, 10],
        phrygian: [0, 1, 3, 5, 7, 8, 10],
        harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
        dorian: [0, 2, 3, 5, 7, 9, 10],
      };
    }

    initAudio() {
      if (!this.audioCtx) this.audioCtx = new this.AudioContextClass();
      if (!this.nodes) {
        const ctx = this.audioCtx;
        this.nodes = {
          dry: ctx.createGain(),
          output: ctx.createGain(),
          master: ctx.createGain(),
          comp: ctx.createDynamicsCompressor(),
          filter: ctx.createBiquadFilter(),
          dist: ctx.createWaveShaper(),
          delay: ctx.createDelay(2.0),
          delayFeedbackGain: ctx.createGain(),
          delayWet: ctx.createGain(),
          reverb: ctx.createConvolver(),
          reverbWet: ctx.createGain(),
          sidechain: ctx.createGain()
        };

        const { output, dry, filter, dist, comp, master, delay, delayFeedbackGain, delayWet, reverb, reverbWet, sidechain } = this.nodes;

        comp.threshold.value = -24;
        comp.knee.value = 12;
        comp.ratio.value = 8;
        comp.attack.value = 0.003;
        comp.release.value = 0.15;

        filter.type = 'lowpass';
        reverb.buffer = this.createImpulseResponse(ctx, 2.5, 2.0);
        sidechain.gain.value = 1.0; 

        output.connect(dry);
        dry.connect(filter);
        
        output.connect(delay);
        delay.connect(delayWet);
        delay.connect(delayFeedbackGain);
        delayFeedbackGain.connect(delay);
        
        output.connect(reverb);
        reverb.connect(reverbWet);

        delayWet.connect(sidechain);
        reverbWet.connect(sidechain);
        sidechain.connect(filter);

        filter.connect(dist);
        dist.connect(comp);
        comp.connect(master);
        master.connect(ctx.destination);
      }

      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      this.applyFxSettings();
    }

    applyFxSettings() {
      if (!this.nodes) return;
      const { filter, dist, delay, delayWet, delayFeedbackGain, reverbWet, master } = this.nodes;
      const t = this.audioCtx.currentTime || 0;
      
      const cutoff = 200 + Math.pow(this.state.filterCutoff / 100, 2) * 20000;
      filter.frequency.setTargetAtTime(cutoff, t, 0.05);
      
      dist.curve = this.makeDistortionCurve(this.state.distortion * 3.5);
      dist.oversample = '4x';
      
      const beatTime = 60 / this.state.bpm;
      delay.delayTime.setTargetAtTime(beatTime * 0.75, t, 0.05);
      delayWet.gain.setTargetAtTime(this.state.delayWet / 100 * 0.5, t, 0.05);
      delayFeedbackGain.gain.setTargetAtTime(0.3 + (this.state.delayWet / 100) * 0.4, t, 0.05);
      
      reverbWet.gain.setTargetAtTime(this.state.reverbWet / 100 * 0.6, t, 0.05);
      master.gain.setTargetAtTime(this.state.masterVolume / 100, t, 0.05);
    }

    makeDistortionCurve(amount = 50) {
      const samples = 44100;
      const curve = new Float32Array(samples);
      const deg = Math.PI / 180;
      for (let i = 0; i < samples; i++) {
        const x = i * 2 / samples - 1;
        curve[i] = (3 + amount) * x * 20 * deg / (Math.PI + amount * Math.abs(x));
      }
      return curve;
    }

    createImpulseResponse(ctx, duration = 2.0, decay = 2.0) {
      const length = ctx.sampleRate * duration;
      const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
      for (let channel = 0; channel < 2; channel++) {
        const data = impulse.getChannelData(channel);
        for (let i = 0; i < length; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
        }
      }
      return impulse;
    }

    createNoiseBuffer(ctx, duration = 0.2) {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      return buffer;
    }

    midiToFreq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
    chance(percent) { return Math.random() * 100 < percent; }
    pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    generateDrums() {
      const { density, aggression, patternPreset } = this.state;
      const kick = new Array(this.steps).fill(0);
      const clap = new Array(this.steps).fill(0);
      const hat = new Array(this.steps).fill(0);
      const rumble = new Array(this.steps).fill(0);

      [0, 4, 8, 12].forEach(i => kick[i] = 1);
      [4, 12].forEach(i => clap[i] = 1);

      if (patternPreset === 'hammer') {
        [2, 6, 10, 14].forEach(i => { if (this.chance(density * 0.7)) hat[i] = this.chance(aggression * 0.6) ? 2 : 1; });
      } else if (patternPreset === 'rolling') {
        for (let i = 0; i < this.steps; i++) {
          if (i % 2 === 0 && this.chance(density * 0.6)) hat[i] = 1;
          if (i % 4 === 3 && this.chance(aggression * 0.6)) hat[i] = 2;
        }
      } else if (patternPreset === 'industrial') {
        for (let i = 0; i < this.steps; i++) {
          if (this.chance(density * 0.5)) hat[i] = this.chance(aggression * 0.6) ? 2 : 1;
          if ([3,7,11,15].includes(i) && this.chance(60)) clap[i] = 1;
        }
      } else if (patternPreset === 'pounding') {
        for (let i = 0; i < this.steps; i++) {
          if (i % 2 === 1 && this.chance(density * 0.8)) hat[i] = 1;
          if (i % 4 === 2 && this.chance(aggression * 0.8)) kick[i] = kick[i] || 2;
        }
      }

      for (let i = 0; i < this.steps; i++) {
        if (![0,4,8,12].includes(i) && this.chance(density * 0.8)) rumble[i] = 1;
      }

      this.state.tracks.kick = kick; this.state.tracks.clap = clap; 
      this.state.tracks.hat = hat; this.state.tracks.rumble = rumble;
    }

    generateAcid() {
      const { root, scale, acidDensity, aggression } = this.state;
      const rootMidi = this.noteMap[root] - 12; 
      const scaleNotes = this.scales[scale];
      const acid = new Array(this.steps).fill(null);
      const anchors = [0, 0, 3, 4, 1, 5, 2];

      for (let i = 0; i < this.steps; i++) {
        const strong = i % 4 === 0;
        const prob = strong ? acidDensity * 0.9 : acidDensity * 0.6;
        if (!this.chance(prob)) continue;

        const degree = this.chance(aggression * 0.6) ? this.pick(anchors) : Math.floor(Math.random() * scaleNotes.length);
        const octave = this.chance(30) ? 12 : 0; 
        acid[i] = {
          midi: rootMidi + scaleNotes[degree % scaleNotes.length] + octave,
          accent: this.chance(aggression * 0.6),
          slide: this.chance(aggression * 0.4) && i < this.steps - 1,
        };
      }

      if (!acid.some(Boolean)) {
        acid[0] = { midi: rootMidi, accent: true, slide: false };
        acid[4] = { midi: rootMidi + scaleNotes[3], accent: false, slide: true };
      }

      this.state.tracks.acid = acid;
    }

    generateMelody() {
      const { root, scale, melodyDensity, aggression } = this.state;
      const rootMidi = this.noteMap[root] + 12; 
      const scaleNotes = this.scales[scale];
      const lead = new Array(this.steps).fill(null);
      const octaveChoices = [-12, 0, 12];
      const anchors = [0, 2, 4, 1, 5];

      for (let i = 0; i < this.steps; i++) {
        const p = i % 4 === 0 ? melodyDensity * 0.9 : melodyDensity * 0.4;
        if (!this.chance(p)) continue;

        const degree = this.chance(aggression * 0.5) ? this.pick(anchors) : Math.floor(Math.random() * scaleNotes.length);
        const octave = this.pick(octaveChoices);
        lead[i] = {
          midi: rootMidi + scaleNotes[degree % scaleNotes.length] + octave,
          accent: this.chance(aggression * 0.5),
        };
      }
      this.state.tracks.lead = lead;
    }

    generateAll() {
      this.generateDrums();
      this.generateAcid();
      this.generateMelody();
    }

    playKick(time, accent = 1) {
      const out = this.nodes.output;
      const osc = this.audioCtx.createOscillator();
      const click = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const clickGain = this.audioCtx.createGain();

      osc.type = 'sine';
      click.type = 'square';
      
      osc.frequency.setValueAtTime(200, time);
      osc.frequency.exponentialRampToValueAtTime(45, time + 0.08);
      
      click.frequency.setValueAtTime(1500, time);
      click.frequency.exponentialRampToValueAtTime(100, time + 0.02);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(accent === 2 ? 1.4 : 1.1, time + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.25);

      clickGain.gain.setValueAtTime(0.3, time);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.03);

      osc.connect(gain).connect(out);
      click.connect(clickGain).connect(out);
      osc.start(time); click.start(time);
      osc.stop(time + 0.3); click.stop(time + 0.04);

      if (this.nodes.sidechain) {
        const scGain = this.nodes.sidechain.gain;
        scGain.cancelScheduledValues(time);
        scGain.setValueAtTime(0.1, time);
        scGain.exponentialRampToValueAtTime(1.0, time + 0.25); 
      }
    }

    playClap(time) {
      const out = this.nodes.output;
      [0, 0.015, 0.03].forEach((offset, idx) => {
        const noise = this.audioCtx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(this.audioCtx, 0.15);
        const bp = this.audioCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1500 + Math.random() * 500;
        bp.Q.value = 1.0;
        const gain = this.audioCtx.createGain();
        gain.gain.setValueAtTime(0.0001, time + offset);
        gain.gain.linearRampToValueAtTime(idx === 2 ? 0.4 : 0.2, time + offset + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + offset + 0.15);
        noise.connect(bp).connect(gain).connect(out);
        noise.start(time + offset);
      });
    }

    playHat(time, accent = 1) {
      const out = this.nodes.output;
      const osc = this.audioCtx.createOscillator();
      const fmOsc = this.audioCtx.createOscillator();
      const fmGain = this.audioCtx.createGain();
      
      osc.type = 'square'; fmOsc.type = 'square';
      osc.frequency.value = 4000; fmOsc.frequency.value = 8000;
      fmGain.gain.value = 3000;
      fmOsc.connect(fmGain).connect(osc.frequency);

      const noise = this.audioCtx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(this.audioCtx, 0.1);
      
      const hp = this.audioCtx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 8000;
      
      const gain = this.audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(accent === 2 ? 0.3 : 0.15, time + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + (accent === 2 ? 0.08 : 0.04));
      
      noise.connect(hp).connect(gain);
      osc.connect(hp);
      gain.connect(out);
      
      noise.start(time); osc.start(time); fmOsc.start(time);
      noise.stop(time + 0.1); osc.stop(time + 0.1); fmOsc.stop(time + 0.1);
    }

    playRumble(time) {
      const out = this.nodes.sidechain; 
      const osc = this.audioCtx.createOscillator();
      const filter = this.audioCtx.createBiquadFilter();
      const gain = this.audioCtx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.value = 45;
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(150, time);
      filter.Q.value = 1.5;
      
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.6, time + 0.05); 
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.4);
      
      osc.connect(filter).connect(gain).connect(out);
      osc.start(time); osc.stop(time + 0.4);
    }

    playAcid(time, step, nextStep) {
      if (!step) return;
      const out = this.nodes.output;
      const osc = this.audioCtx.createOscillator();
      const filter = this.audioCtx.createBiquadFilter();
      const dist = this.audioCtx.createWaveShaper();
      const gain = this.audioCtx.createGain();

      const baseFreq = this.midiToFreq(step.midi);
      const nextFreq = nextStep ? this.midiToFreq(nextStep.midi) : baseFreq;
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseFreq, time);

      if (step.slide && nextStep) {
        osc.frequency.exponentialRampToValueAtTime(nextFreq, time + 0.15);
      }

      filter.type = 'lowpass';
      const envStart = step.accent ? 4000 + this.state.aggression * 30 : 1000 + this.state.aggression * 15;
      filter.frequency.setValueAtTime(envStart, time);
      filter.Q.value = step.accent ? 22 : 14; 
      filter.frequency.exponentialRampToValueAtTime(150, time + (step.accent ? 0.25 : 0.15));

      dist.curve = this.makeDistortionCurve(10);
      
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(step.accent ? 0.25 : 0.18, time + 0.005);
      
      if (step.slide && nextStep) {
        gain.gain.setValueAtTime(step.accent ? 0.25 : 0.18, time + 0.15); 
      } else {
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.2);
      }

      osc.connect(filter).connect(dist).connect(gain).connect(out);
      osc.start(time); osc.stop(time + (step.slide ? 0.3 : 0.25));
    }

    playLead(time, note) {
      if (!note) return;
      const out = this.nodes.output;
      
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const filter = this.audioCtx.createBiquadFilter();
      const gain = this.audioCtx.createGain();

      const freq = this.midiToFreq(note.midi);
      osc1.type = this.state.leadWave;
      osc2.type = this.state.leadWave;
      
      osc1.frequency.setValueAtTime(freq, time);
      osc2.frequency.setValueAtTime(freq * 1.01, time); 

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(note.accent ? 6000 : 3000, time);
      filter.Q.value = note.accent ? 8 : 4;

      const peak = note.accent ? 0.18 : 0.12;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peak, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.25);

      osc1.connect(filter); osc2.connect(filter);
      filter.connect(gain).connect(out);
      osc1.start(time); osc2.start(time);
      osc1.stop(time + 0.3); osc2.stop(time + 0.3);
    }

    getStepDuration() { 
      return (60 / this.state.bpm) / 4; 
    }

    tick() {
      if (!this.audioCtx) return;
      const duration = this.getStepDuration();
      const swingOffset = this.stepIndex % 2 === 1 ? duration * (this.state.swing / 100) * 0.33 : 0;
      const time = this.audioCtx.currentTime + 0.05 + swingOffset;

      const { kick, clap, hat, rumble, acid, lead } = this.state.tracks;
      
      const k = kick[this.stepIndex];
      const c = clap[this.stepIndex];
      const h = hat[this.stepIndex];
      const r = rumble[this.stepIndex];
      const a = acid[this.stepIndex];
      const l = lead[this.stepIndex];
      const nextA = acid[(this.stepIndex + 1) % this.steps];

      if (k) this.playKick(time, k);
      if (c) this.playClap(time);
      if (h) this.playHat(time, h);
      if (r) this.playRumble(time);
      if (a) this.playAcid(time, a, nextA);
      if (l) this.playLead(time, l);

      if (this.onTick && typeof this.onTick === 'function') {
        this.onTick({
          stepIndex: this.stepIndex,
          kick: k, clap: c, hat: h, rumble: r, acid: a, lead: l
        });
      }

      this.stepIndex = (this.stepIndex + 1) % this.steps;
    }

    start() {
      this.initAudio();
      if (this.state.playing) return;
      
      this.state.playing = true;
      const ms = this.getStepDuration() * 1000;
      this.intervalId = setInterval(() => this.tick(), ms);
      this.tick();
    }

    stop() {
      this.state.playing = false;
      if (this.intervalId) {
        clearInterval(this.intervalId);
        this.intervalId = null;
      }
      this.stepIndex = 0;
    }

    setParams(newParams) {
      this.state = { ...this.state, ...newParams };
      this.applyFxSettings();
      if (this.state.playing && newParams.bpm) {
        this.stop();
        this.start();
      }
    }

    randomizeAndPlay() {
      this.state.bpm = Math.floor(135 + Math.random() * 25);
      this.state.root = this.pick(['C','D','D#','F','F#','G','A']);
      this.state.scale = this.pick(['minor', 'phrygian', 'harmonicMinor']);
      this.state.patternPreset = this.pick(['hammer','rolling','industrial','pounding']);
      
      this.generateAll();
      this.applyFxSettings();
      if (!this.state.playing) this.start();
    }
  }

  const audioEngine = new TechnoEngine();
  audioEngine.onTick = (step) => {
    if (!gameActive || isPaused) return;
    if (step.kick) {
      camState.shake = 0.12;
      neon.intensity = 2.0;
      tunnelGroup.children.forEach(r => r.scale.setScalar(1.04));
    }
  };

  // AI & World Generation
  const apiKey = ""; 
  async function generateWorld(theme) {
    if (!theme) return;
    setDisplay('loading-msg', 'block');
    try {
      const prompt = `Generate a JSON object for a game world with theme "${theme}". Colors must be HEX. Fields: fog(hex), primary(hex), secondary(hex).`;
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await response.json();
      const text = data.candidates[0].content.parts[0].text;
      const themeData = JSON.parse(text.match(/\{.*\}/s)[0]);
      applyTheme(themeData);
    } catch(e) { console.warn("AI Fallback", e); }
    setDisplay('loading-msg', 'none');
    startRun();
  }

  function applyTheme(data) {
    const fogCol = new THREE.Color(data.fog || 0x030308);
    scene.fog.color.copy(fogCol);
    renderer.setClearColor(fogCol);
    gridA.material.color.set(data.primary || 0x00f5d4);
    gridB.material.color.set(data.secondary || 0xf72585);
    neon.color.set(data.primary || 0x00f5d4);
    player.material.emissive.set(data.primary || 0x00f5d4);
    tunnelGroup.children.forEach(r => r.material.color.set(data.primary || 0x00f5d4));
  }

  // Game Logic
  function spawn() {
    const isHazard = Math.random() < 0.15 + (speed * 0.05);
    const geo = isHazard ? new THREE.OctahedronGeometry(1, 0) : new THREE.SphereGeometry(1.2, 16, 16);
    const col = isHazard ? 0xf72585 : 0x00f5d4;
    const mesh = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: col, emissive: col, emissiveIntensity: 0.5 }));
    mesh.position.set((Math.random()-0.5)*18, (Math.random()-0.5)*10, -120);
    mesh.userData = { type: isHazard ? 'h' : 'n', rot: Math.random()*0.05 };
    scene.add(mesh);
    entities.push(mesh);
  }

  function hit(e, perfect) {
    if (e.userData.type === 'n') {
      score += (perfect ? 200 : 100) * (combo + 1);
      combo++;
      speed = Math.min(BALANCE.maxSpeed, speed + 0.01);
      focus = Math.min(100, focus + (perfect ? 10 : 5));
      createHitUI(perfect ? "PERFECT" : "GOOD", perfect ? "#ffd60a" : "#00f5d4", e.position);
      flash(perfect ? "rgba(255,214,10,0.2)" : "rgba(0,245,212,0.1)");
    } else {
      if (playerState.pulseActiveUntil > performance.now()) {
         score += 500;
         createHitUI("PULSE KILL", "#ffd60a", e.position);
      } else {
        lives--; combo = 0; speed = Math.max(1.0, speed - 0.3);
        flash("rgba(247,37,133,0.4)");
        createHitUI("SHATTER", "#f72585", e.position);
        if (lives <= 0) gameOver();
      }
    }
    scene.remove(e);
    entities.splice(entities.indexOf(e), 1);
    updateHUD();
  }

  function flash(color) {
    setStyle('hit-flash', 'background', color);
    setStyle('hit-flash', 'opacity', 1);
    setTimeout(() => setStyle('hit-flash', 'opacity', 0), 150);
  }

  function updateHUD() {
    setText('score-val', score.toLocaleString());
    setText('speed-val', speed.toFixed(1) + "x");
    setText('combo-number', combo);
    setStyle('speed-bar', 'width', (speed / BALANCE.maxSpeed * 100) + "%");
    setStyle('pulse-bar', 'width', focus + "%");
    setStyle('combo-ring-fill', 'strokeDashoffset', 302 - (Math.min(combo, 50) / 50 * 302));
    for(let i=1; i<=3; i++) toggleClass('p-'+i, 'empty', i > lives);
  }

  function resetRunState() {
    score = 0; combo = 0; speed = 1.0; lives = 3; focus = 0;
    playerState.pos.set(0, 0, 8);
    playerState.vel.set(0, 0, 0);
    playerState.tilt.set(0, 0, 0);
    playerState.smoothMouse.set(0, 0);
    player.position.copy(playerState.pos);
    camState.pos.set(0, 5, 15);
    camState.lookAt.set(0, 0, -20);
    entities.forEach(e => scene.remove(e));
    entities.length = 0;
  }

  function startRun() {
    audioEngine.initAudio();
    audioEngine.randomizeAndPlay();
    if (isMuted) audioEngine.setParams({ masterVolume: 0 });
    
    resetRunState();
    gameActive = true;
    setDisplay('start-screen', 'none');
    setDisplay('mission-report', 'none');
    setDisplay('pause-menu', 'none');
    updateHUD();
  }

  function gameOver() {
    gameActive = false;
    audioEngine.stop();
    setDisplay('mission-report', 'flex');
    setHTML('final-stats', `Score: ${score}<br>Combo: ${combo}<br>Max Speed: ${speed.toFixed(1)}x`);
  }

  function createHitUI(txt, col, pos) {
    const vec = pos.clone().project(camera);
    const x = (vec.x * 0.5 + 0.5) * window.innerWidth;
    const y = (vec.y * -0.5 + 0.5) * window.innerHeight;
    const d = document.createElement('div');
    d.className = 'hit-text';
    d.style.left = x + 'px'; 
    d.style.top = y + 'px'; 
    d.style.color = col;
    d.textContent = txt;
    document.body.appendChild(d);
    setTimeout(() => { if(d.parentNode) d.remove(); }, 700);
  }

  // Interaction Handlers
  window.addEventListener('pointermove', e => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    setStyle('perfect-ring', 'left', e.clientX + 'px');
    setStyle('perfect-ring', 'top', e.clientY + 'px');
    setStyle('perfect-ring', 'opacity', gameActive && !isPaused ? 0.6 : 0);
  });

  window.addEventListener('keydown', e => {
    const key = (e.key || "").toLowerCase();
    if (key === 'q') triggerPulse();
    if (key === 'm') audioEngine.randomizeAndPlay();
    if (key === 'p') togglePause();
    if (key === ' ') {
      isMuted = !isMuted;
      audioEngine.setParams({ masterVolume: isMuted ? 0 : 82 });
    }
  });

  function triggerPulse() {
    if (focus < 100 || !gameActive || isPaused) return;
    focus = 0;
    playerState.pulseActiveUntil = performance.now() + 3000;
    camState.shake = 0.8;
    flash("rgba(255,214,10,0.3)");
    updateHUD();
  }

  function togglePause() {
    if(!gameActive) return;
    isPaused = !isPaused;
    setDisplay('pause-menu', isPaused ? 'flex' : 'none');
    if (isPaused) {
      audioEngine.stop();
    } else {
      audioEngine.start();
    }
  }

  bindClick('btn-start', () => generateWorld($('theme-input')?.value));
  bindClick('btn-default', startRun);
  bindClick('btn-restart', startRun);
  bindClick('btn-resume', togglePause);
  bindClick('btn-quit', () => location.reload());

  // Animation Loop
  function animate(t) {
    requestAnimationFrame(animate);
    if (!gameActive || isPaused) {
       renderer.render(scene, camera);
       return;
    }

    // --- MOVEMENT SYSTEM ---
    
    playerState.smoothMouse.lerp(mouse, BALANCE.inputSmoothing);

    raycaster.setFromCamera(playerState.smoothMouse, camera);
    const intersect = raycaster.ray.intersectPlane(plane, playerState.targetPos);
    
    if (intersect) {
      const springForce = new THREE.Vector3().subVectors(playerState.targetPos, playerState.pos).multiplyScalar(BALANCE.spring);
      
      playerState.vel.add(springForce);
      playerState.vel.multiplyScalar(1.0 - BALANCE.damping);
      
      playerState.pos.add(playerState.vel);
      player.position.copy(playerState.pos);

      const targetRoll = -playerState.vel.x * BALANCE.tiltRoll;
      const targetPitch = -playerState.vel.y * BALANCE.tiltPitch;
      
      player.rotation.z = THREE.MathUtils.lerp(player.rotation.z, targetRoll, 0.2);
      player.rotation.x = THREE.MathUtils.lerp(player.rotation.x, targetPitch, 0.2);
      player.rotation.y += 0.04; 
    }

    // --- CAMERA DYNAMICS ---
    
    const camTargetX = playerState.pos.x * 0.4 + playerState.vel.x * 2.0;
    const camTargetY = 5 + playerState.pos.y * 0.15 + playerState.vel.y * 1.0;
    
    camState.pos.x = THREE.MathUtils.lerp(camState.pos.x, camTargetX, BALANCE.cameraLag);
    camState.pos.y = THREE.MathUtils.lerp(camState.pos.y, camTargetY, BALANCE.cameraLag);
    
    let sx = 0, sy = 0;
    if (camState.shake > 0.01) {
      sx = (Math.random()-0.5) * camState.shake;
      sy = (Math.random()-0.5) * camState.shake;
      camState.shake *= 0.92;
    }

    camera.position.set(camState.pos.x + sx, camState.pos.y + sy, 15);
    
    const lookAheadPoint = playerState.pos.clone().add(playerState.vel.clone().multiplyScalar(BALANCE.cameraLookAhead * 10));
    camState.lookAt.lerp(new THREE.Vector3(lookAheadPoint.x * 0.2, 0, -20), 0.1);
    camera.lookAt(camState.lookAt);
    
    camera.rotation.z = player.rotation.z * 0.1;
    
    camera.fov = camState.baseFov + (speed - 1) * 12 + playerState.vel.length() * 5;
    camera.updateProjectionMatrix();

    // --- TRAILS ---
    
    const velMag = playerState.vel.length();
    if (Math.random() > 0.3 || velMag > BALANCE.trailThreshold) {
      const trailCount = velMag > BALANCE.trailThreshold ? 2 : 1;
      for(let j=0; j<trailCount; j++) {
        const tr = new THREE.Mesh(new THREE.SphereGeometry(0.1, 4, 4), player.material);
        tr.position.copy(playerState.pos);
        tr.position.x += (Math.random()-0.5) * 0.2;
        tr.position.y += (Math.random()-0.5) * 0.2;
        tr.userData.life = 1.0;
        scene.add(tr);
        trails.push(tr);
      }
    }

    // --- ENGINE SYSTEMS ---
    
    const step = speed * 0.6;
    gridA.position.z = (gridA.position.z + step) % 4;
    gridB.position.z = (gridB.position.z + step * 1.1) % 4;
    
    if (t - lastSpawn > BALANCE.spawnRate / speed) {
      spawn();
      lastSpawn = t;
    }

    for (let i = entities.length - 1; i >= 0; i--) {
      const e = entities[i];
      e.position.z += speed * 0.85;
      e.rotation.x += e.userData.rot;
      e.rotation.y += e.userData.rot;
      
      const dist = player.position.distanceTo(e.position);
      if (Math.abs(e.position.z - player.position.z) < 1.0) {
        if (dist < 2.5) hit(e, dist < 1.0);
      }
      
      if (e.position.z > 20) {
        if (e.userData.type === 'n') combo = 0;
        scene.remove(e);
        entities.splice(i, 1);
        updateHUD();
      }
    }

    neon.intensity *= 0.95;
    tunnelGroup.children.forEach(r => {
      r.position.z += step * 0.5;
      r.scale.lerp(new THREE.Vector3(1,1,1), 0.1);
      if (r.position.z > 15) r.position.z = -14 * 15;
    });

    for(let i=trails.length-1; i>=0; i--) {
      trails[i].userData.life -= 0.04;
      trails[i].scale.setScalar(trails[i].userData.life);
      if(trails[i].userData.life <= 0) {
        scene.remove(trails[i]);
        trails.splice(i,1);
      }
    }

    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate(0);
})();
</script>
</body>
</html>