#!/usr/bin/env node
'use strict';
// Ensayo desechable sin red. Solo usa dos tonos y un patrón de video de FFmpeg.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function execute(program, args, cwd) {
  const result = spawnSync(program, args, {
    cwd, windowsHide: true, timeout: 60000, maxBuffer: 4 * 1024 * 1024
  });
  if (result.error?.code === 'ENOENT') {
    throw Error('No se encontró FFmpeg. Añádelo al PATH o indica la ruta del ejecutable en FFMPEG.');
  }
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(result.stderr.toString('utf8').trim().slice(-1200) || 'Falló ' + program);
  return result.stdout;
}

function test(dir) {
  const mix = (...args) => execute(process.execPath, [path.join(__dirname, 'mezclar.cjs'), ...args], dir);
  const bin = mix('--ffmpeg').toString('utf8').trim();
  const ff = (...args) => execute(bin, ['-nostdin','-n','-hide_banner','-v','error','-xerror',...args], dir);
  console.log(ff('-version').toString().split(/\r?\n/)[0]);
  ff('-f','lavfi','-i','sine=f=320:r=48000:d=3','base.wav');
  ff('-f','lavfi','-i','sine=f=1200:r=44100:d=1','voz.wav');
  const plan = {duracion:3, pistas:[
    {rol:'musica',archivo:'base.wav',db:-6},
    {rol:'voz',archivo:'voz.wav',inicio:0.5,db:6}
  ]};
  fs.writeFileSync(path.join(dir,'plan.json'),JSON.stringify(plan),{flag:'wx'});
  mix('plan.json','mezcla.wav');
  const pcm = ff('-i','mezcla.wav','-ar','48000','-ac','1','-f','f32le','pipe:1');
  if (pcm.length !== 3*48000*4) throw Error('Duración inesperada de la mezcla.');
  function level(t, hz) {
    let x=0, y=0;
    for (let j=0;j<4800;j++) {
      const v = pcm.readFloatLE((Math.round(t*48000)+j)*4);
      const a = 2*Math.PI*j*hz/48000;
      x += v * Math.cos(a); y += v * Math.sin(a);
    }
    return Math.hypot(x,y)/2400;
  }
  const before = level(0.2,320), during = level(1,320), after = level(2.85,320);
  if (!(before>0.01 && during>0 && during<before*0.75 && Math.abs(after-before)<before*0.03 &&
        level(1,1200)>0.1 && level(0.2,1200)<0.001)) {
    throw Error('Revisa la entrada de voz y la atenuación o recuperación de la música.');
  }
  console.log('Audio correcto. El fondo baja ' + (20*Math.log10(before/during)).toFixed(1) +
              ' dB y vuelve a su nivel inicial.');
  ff('-f','lavfi','-i','testsrc2=size=180x320:rate=24:duration=3','-i','mezcla.wav',
    '-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv420p',
    '-c:a','aac','-movflags','+faststart','prueba.mp4');
  const report = ff('-progress','pipe:1','-i','prueba.mp4','-map','0:v:0','-map','0:a:0',
    '-f','null','-').toString();
  if (!/^frame=\s*72\s*$/m.test(report) || !report.includes('progress=end'))
    throw Error('La decodificación no devolvió los 72 fotogramas esperados.');
  console.log('Video correcto. MP4 vertical de 3 s y 72 fotogramas con audio AAC. Sin uso de servicios externos.');
}

function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'estudio-av-'));
  try { test(dir); }
  finally {
    for (const name of ['plan.json','voz.wav','base.wav','mezcla.wav','prueba.mp4']) {
      fs.rmSync(path.join(dir,name),{force:true});
    }
    fs.rmdirSync(dir);
  }
}
try { main(); } catch (err) { console.error(err.message); process.exitCode = 1; }
