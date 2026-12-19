#!/usr/bin/env node
'use strict';
// Instalación local de la skill. No ejecuta el contenido copiado.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const name = 'estudio-audiovisual';
const source = path.join(__dirname, 'plugins', name, 'skills', name);
const paths = [
  'SKILL.md', 'agents/openai.yaml', 'references/direccion.md',
  'references/produccion.md', 'references/elevenlabs.md',
  'scripts/mezclar.cjs', 'scripts/comprobar.cjs'
];
const stat = file => fs.lstatSync(file, { throwIfNoEntry: false });

function install() {
  const args = process.argv.slice(2);
  if (args.length && !(args.length === 1 && args[0] === '--ver')) {
    throw Error('Uso: node instalar.cjs [--ver]');
  }
  const home = os.homedir();
  const user = path.join(home, '.agents', 'skills', name);
  const legacy = path.join(home, '.codex', 'skills', name);
  const target = process.env.CODEX_HOME
    ? path.resolve(process.env.CODEX_HOME, 'skills', name) : user;
  for (const part of ['', 'agents', 'references', 'scripts']) {
    if (!stat(path.join(source, part))?.isDirectory()) throw Error('Extrae el ZIP completo antes de instalar.');
  }
  const files = paths.map(p => {
    const src = path.join(source, p);
    if (!stat(src)?.isFile()) throw Error('Archivo ausente o no regular: ' + p);
    return [p, fs.readFileSync(src)];
  });
  if (!files[0][1].toString('utf8').includes('name: ' + name + '\n') &&
      !files[0][1].toString('utf8').includes('name: ' + name + '\r\n')) {
    throw Error('El nombre del paquete no coincide.');
  }
  console.log('Destino: ' + target);
  if (args.length) {
    console.log('Vista previa. No se copiará nada.\n' + paths.join('\n'));
    return;
  }
  for (const existing of new Set([target, user, legacy])) {
    const info = stat(existing);
    if (!info) continue;
    if (info.isDirectory() && files.every(([p, data]) => {
      const file = path.join(existing,p);
      return stat(file)?.isFile() && data.equals(fs.readFileSync(file));
    })) {
      console.log('Esta versión ya está instalada en ' + existing);
      return;
    }
    throw Error('Ya hay una copia o un destino ocupado en ' + existing +
      '. Se conservó sin cambios. Revisa la sección de actualización del README.');
  }

  // Reservar una carpeta nueva y escribir SKILL.md al final para evitar descubrir una copia incompleta.
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.mkdirSync(target);
  const created = [], dirs = [];
  try {
    for (const [p, data] of files.reverse()) {
      const file = path.join(target, p), dir = path.dirname(file);
      if (dir !== target && !dirs.includes(dir)) { fs.mkdirSync(dir); dirs.push(dir); }
      const fd = fs.openSync(file, 'wx');
      created.push(file);
      try { fs.writeFileSync(fd, data); } finally { fs.closeSync(fd); }
      if (!fs.readFileSync(file).equals(data)) throw Error('Falló la comprobación de ' + p);
    }
  } catch (err) {
    // Limitar la limpieza a los archivos creados durante esta ejecución.
    for (const f of created.reverse()) { try { fs.unlinkSync(f); } catch {} }
    for (const d of [...dirs.reverse(), target]) { try { fs.rmdirSync(d); } catch {} }
    throw err;
  }
  console.log('Skill instalada. En el próximo turno de Codex escribe $estudio-audiovisual.');
  console.log('Para probar el audio y el video local, ejecuta node probar.cjs en esta carpeta.');
}

try { install(); } catch (e) { console.error(e.message); process.exitCode = 1; }
