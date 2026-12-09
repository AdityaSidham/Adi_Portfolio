// FitForm's camera demo. Loaded only when someone starts it. Video is read on this device and never sent anywhere.
import { bestSide } from './rules.js';

const at = name => new URL(`../vendor/mediapipe/${name}`, import.meta.url).href;
const SIZE = 4243442 + 5777746; // the engine and the model, in bytes
const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
const NEED = { curl: 'shoulder, elbow and wrist are', press: 'hip, shoulder and elbow are', squat: 'hip, knee and ankle are' };
export class NoModel extends Error {}

let pose = null;
async function build(tell) {
  let got = 0;
  const get = async name => {
    const res = await fetch(at(name)); if (!res.ok) throw new Error(name);
    const parts = [], from = res.body.getReader();
    for (let r; !(r = await from.read()).done;) { parts.push(r.value); got += r.value.length; tell(`Loading the pose model… ${Math.min(99, Math.round(got / SIZE * 100))}%`); }
    return new Blob(parts);
  };
  const [{ PoseLandmarker }, engine, model] = await Promise.all([import(at('vision_bundle.mjs')), get('vision_wasm.bin'), get('pose_landmarker_lite.task')]);
  tell('Starting the pose model…');
  // the engine is stored gzipped, which takes it from 15 MB to 4
  const wasm = await new Response(engine.stream().pipeThrough(new DecompressionStream('gzip')), { headers: { 'Content-Type': 'application/wasm' } }).blob();
  const files = { wasmLoaderPath: at('vision_wasm_internal.js'), wasmBinaryPath: URL.createObjectURL(wasm) };
  const make = async delegate => PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: new Uint8Array(await model.arrayBuffer()), delegate }, runningMode: 'VIDEO', numPoses: 1 });
  return make('GPU').catch(() => make('CPU'));
}

// Starts the camera and calls onAngle for each frame it can measure. Returns a function that stops it.
export async function start({ video, canvas, tell, exercise, onAngle, live }) {
  tell('Your browser will ask to use the camera.');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
  const stop = () => { on = false; stream.getTracks().forEach(t => t.stop()); video.srcObject = null; pen.clearRect(0, 0, canvas.width, canvas.height); };
  const pen = canvas.getContext('2d'); let on = true, angle = null, was = '', last = -1;
  if (!live()) { stop(); return stop; }
  try {
    video.srcObject = stream; await video.play();
    pose ||= build(tell); await pose;
  } catch (e) { pose = null; stop(); throw live() ? new NoModel(e.message) : e; }
  if (!live()) { stop(); return stop; }
  const model = await pose;
  const draw = (marks, side) => {
    const w = canvas.width, h = canvas.height, r = w / 110;
    pen.clearRect(0, 0, w, h); if (!marks) return;
    const line = (pts, color, wide) => { pen.strokeStyle = color; pen.lineWidth = wide; pen.beginPath(); pts.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y))); pen.stroke(); };
    pen.lineCap = pen.lineJoin = 'round';
    for (const b of BONES) if (b.every(i => marks[i].visibility > .5)) line(b.map(i => [marks[i].x * w, marks[i].y * h]), 'rgba(255,255,255,.75)', r * .6);
    if (side.seen < .5) return;
    line(side.points, '#FF7BEF', r * 1.3); pen.fillStyle = '#FFF';
    side.points.forEach(([x, y]) => { pen.beginPath(); pen.arc(x, y, r * 1.3, 0, 7); pen.fill(); });
  };
  const frame = () => {
    if (!on) return;
    if (video.currentTime !== last && video.videoWidth) {
      last = video.currentTime;
      if (canvas.width !== video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; }
      const marks = model.detectForVideo(video, performance.now()).landmarks[0], ex = exercise();
      const side = marks && bestSide(marks, ex, canvas.width, canvas.height), seen = side && side.seen >= .5;
      draw(marks, side);
      if (was !== ex) { was = ex; angle = null; }
      if (seen) { angle = angle === null ? side.angle : angle + (side.angle - angle) * .65; onAngle(angle); } else angle = null;
      tell(seen ? '' : `Step back so your ${NEED[ex]} in view.`);
    }
    next();
  };
  const next = () => (video.requestVideoFrameCallback ? video.requestVideoFrameCallback(frame) : requestAnimationFrame(frame));
  next();
  return stop;
}
