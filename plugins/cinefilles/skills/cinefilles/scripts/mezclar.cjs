#!/usr/bin/env node
'use strict';
// Mezcla local a 48 kHz. No usa la red ni requiere módulos npm.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const RATE = 48000;
const cached = process.platform === 'win32' && ['cinefilles', 'estudio-audiovisual']
  .map(name => path.join(os.homedir(), '.cache', name, 'ffmpeg.exe'))
  .find(file => fs.existsSync(file));
const ffmpeg = process.env.FFMPEG || cached || 'ffmpeg';
const help = [
  'node mezclar.cjs plan.json mezcla.wav',
  'node mezclar.cjs --ffmpeg    Muestra la ruta usada por este script.',
  'Plan: duracion, pistas y opcionalmente atenuar (true por defecto).',
  'Pista: archivo, rol (voz, musica, efecto o ambiente).',
  'Opcionales: inicio, desde, duracion, db, entrada y salida. Tiempos en segundos.',
  'Las rutas de las pistas son relativas al plan. Usa un destino nuevo.'
].join('\n');

function run(args) {
  const r = spawnSync(ffmpeg, ['-nostdin', '-hide_banner', '-loglevel', 'error',
    '-nostats', '-xerror', '-n', ...args], { encoding: 'utf8', windowsHide: true });
  if (r.error?.code === 'ENOENT') throw Error('Se necesita FFmpeg. Indica el ejecutable en FFMPEG.');
  if (r.error) throw r.error;
  if (r.status !== 0) throw Error(r.stderr.trim().slice(-1200) || 'Falló FFmpeg.');
  return r.stdout;
}

function fields(obj, keys, name) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw Error(name + ' debe ser un objeto.');
  const other = Object.keys(obj).filter(k => !keys.includes(k));
  if (other.length) throw Error(name + ', campos desconocidos: ' + other.join(', '));
}
function samples(t, key, positive = false) {
  const n = Math.round(t * RATE);
  if (!Number.isFinite(t) || !Number.isSafeInteger(n) || t < 0 || (positive && !n))
    throw Error('Tiempo inválido para ' + key);
  return n;
}
const input = file => ['-protocol_whitelist', 'file', '-i', file];

// Medir la pista decodificada (también en MP3/AAC), no la duración del contenedor.
function lengthOf(file) {
  const out = run(['-progress', 'pipe:1', ...input(file), '-map', '0:a:0',
    '-af', 'aresample=48000,asetpts=N/SR/TB', '-f', 'null', '-']);
  const end = Number([...out.matchAll(/^out_time_us=(\d+)/gm)].at(-1)?.[1]);
  if (!end) throw Error('No se pudo medir el audio de ' + path.basename(file));
  return samples(end / 1e6, 'audio', true);
}

function main(args) {
  if (args.length === 1 && args[0] === '--ffmpeg') return console.log(ffmpeg);
  if (args.length === 1 && ['-h', '--help'].includes(args[0])) return console.log(help);
  if (args.length !== 2 || !/\.wav$/i.test(args[1])) throw Error(help);
  const planPath = path.resolve(args[0]), destination = path.resolve(args[1]);
  if (fs.existsSync(destination)) throw Error('El destino ya existe. Usa un nombre nuevo.');
  const plan = JSON.parse(fs.readFileSync(planPath, 'utf8').replace(/^\uFEFF/, ''));
  fields(plan, ['duracion', 'atenuar', 'pistas'], 'Plan');
  const total = samples(plan.duracion, 'duracion', true);
  if (plan.atenuar !== undefined && typeof plan.atenuar !== 'boolean') throw Error('atenuar debe ser booleano.');
  if (!Array.isArray(plan.pistas) || !plan.pistas.length) throw Error('Incluye al menos una pista.');
  const inputs = [], graph = [], voices = [], beds = [], fx = [], lengths = new Map();
  const summary = plan.pistas.map((p, i) => {
    const name = 'Pista ' + (i + 1);
    fields(p, ['archivo','rol','db','inicio','desde','duracion','entrada','salida'], name);
    if (!['voz','musica','efecto','ambiente'].includes(p.rol)) throw Error(name + ', rol desconocido.');
    if (typeof p.archivo !== 'string' || !p.archivo.trim()) throw Error(name + ', falta archivo.');
    const file = fs.realpathSync(path.resolve(path.dirname(planPath), p.archivo));
    if (!fs.statSync(file).isFile()) throw Error(name + ', se requiere un archivo local.');
    const {db = 0, desde = 0, inicio = 0, entrada = 0, salida = 0} = p;
    if (!Number.isFinite(db) || db < -120 || db > 60) throw Error(name + ', ganancia fuera de rango.');
    const start = samples(inicio, 'inicio'), offset = samples(desde, 'desde');
    const fadeIn = samples(entrada, 'entrada'), fadeOut = samples(salida, 'salida');
    if (start >= total) throw Error(name + ' empieza fuera del montaje.');
    if (!lengths.has(file)) lengths.set(file, lengthOf(file));
    const available = lengths.get(file) - offset;
    const length = p.duracion === undefined ? available : samples(p.duracion, 'duracion', true);
    if (length <= 0 || length > available + 1) throw Error(name + ' excede el audio disponible.');
    if (length > total - start + 1) throw Error(name + ' excede el montaje. Ajusta inicio, duracion o el corte explícito de la pista.');
    if (fadeIn + fadeOut > length) throw Error(name + ', los fundidos exceden la toma.');
    inputs.push(...input(file));
    const chain = ['aresample=48000', 'aformat=sample_fmts=fltp:channel_layouts=stereo',
      'atrim=start_sample=' + offset + ':end_sample=' + (offset + length),
      'asetpts=N/SR/TB', 'volume=' + db + 'dB'];
    if (fadeIn) chain.push('afade=t=in:ss=0:ns=' + fadeIn);
    if (fadeOut) chain.push('afade=t=out:ss=' + (length - fadeOut) + ':ns=' + fadeOut);
    if (start) chain.push('adelay=' + start + 'S:all=1');
    const id = '[p' + i + ']';
    graph.push('[' + i + ':a:0]' + chain.join(',') + id);
    (p.rol === 'voz' ? voices : p.rol === 'efecto' ? fx : beds).push(id);
    return {rol: p.rol, inicio: start / RATE, fin: (start + length) / RATE, db};
  });
  function mix(ids) {
    return ids.join('') + (ids.length === 1 ? 'anull' :
      'amix=inputs=' + ids.length + ':duration=longest:normalize=0:dropout_transition=0');
  }
  const fit = 'apad=whole_len=' + total + ',atrim=end_sample=' + total;
  const duck = plan.atenuar !== false && voices.length > 0 && beds.length > 0;
  let tracks = [...voices, ...beds, ...fx];
  if (duck) {
    // Igualar también los bloques. Con tamaños dispares entre MP3 y WAV,
    // sidechaincompress puede vaciar la pista de fondo antes del último bloque.
    const align = ',' + fit + ',asetnsamples=n=1024:p=0';
    graph.push(mix(voices) + align + ',asplit=2[voz][control]');
    graph.push(mix(beds) + align + '[fondo]');
    graph.push('[fondo][control]sidechaincompress=threshold=0.035:ratio=5:attack=12:release=300[suave]');
    tracks = ['[voz]', '[suave]', ...fx];
  }
  graph.push(mix(tracks) + ',alimiter=limit=0.85:level=false:latency=true,' + fit + '[master]');
  fs.mkdirSync(path.dirname(destination), {recursive: true});
  run([...inputs, '-filter_complex', graph.join(';'), '-map', '[master]',
    '-ar', String(RATE), '-ac', '2', '-c:a', 'pcm_s24le', '-rf64', 'auto', destination]);
  console.log(JSON.stringify({archivo:destination, muestras:total, hz:RATE, atenuacion:duck, pistas:summary}, null, 2));
}
try { main(process.argv.slice(2)); }
catch (err) { console.error(err.message); process.exitCode = 1; }
