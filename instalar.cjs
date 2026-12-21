#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const name = 'cinefilles';
const source = path.join(__dirname,'plugins',name,'skills',name);
const stat = p => fs.lstatSync(p, {throwIfNoEntry:false});
const folders = ['agents','references','scripts'];
// Escribir la entrada al final para que Codex solo vea una instalación completa.
const paths = [
  'LICENSE',
  'agents/openai.yaml','references/direccion.md','references/elevenlabs.md',
  'references/produccion.md','scripts/comprobar.cjs','scripts/mezclar.cjs','SKILL.md'
];

function readPackage() {
  for (const part of ['',...folders]) {
    if (!stat(path.join(source,part))?.isDirectory()) throw Error('Falta parte del paquete.');
  }
  return paths.map(p => {
    const file = path.join(source,p);
    if (!stat(file)?.isFile()) throw Error('Archivo ausente o no regular: ' + p);
    const data = fs.readFileSync(file);
    if (p === 'SKILL.md' && !/^name: cinefilles\r?$/m.test(data.toString('utf8'))) throw Error('Nombre de skill incorrecto.');
    return [p,data];
  });
}

function locate() {
  const home = os.homedir();
  const user = path.join(home,'.agents','skills',name);
  const legacy = path.join(home,'.codex','skills',name);
  const custom = process.env.CODEX_HOME;
  if (custom && !path.isAbsolute(custom)) throw Error('CODEX_HOME debe ser una ruta absoluta.');
  const preferred = custom ? path.join(custom,'skills',name) : user;
  const options = custom ? [preferred] : [user,legacy];
  const found = options.filter(p => stat(p));
  if (found.length > 1) throw Error('Hay dos copias. Revisa los destinos antes de continuar: ' + found.join(', '));
  const target = found[0] || preferred;
  if (found.length) {
    const entry = path.join(target,'SKILL.md');
    if (!stat(target).isDirectory() || !stat(entry)?.isFile() ||
        !/^---\r?\nname: cinefilles\r?$/m.test(fs.readFileSync(entry,'utf8'))) {
      throw Error('Destino ocupado o enlazado. Se conservó sin cambios: ' + target);
    }
  }
  return {target, exists:found.length === 1};
}

function matches(target, files) {
  return folders.every(part => stat(path.join(target,part))?.isDirectory()) &&
    files.every(([p,data]) => {
      const file = path.join(target,p);
      return stat(file)?.isFile() && fs.readFileSync(file).equals(data);
    });
}

function copy(target, files) {
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.mkdirSync(target);
  const created = [], dirs = [];
  try {
    for (const part of folders) {
      const dir = path.join(target,part);
      fs.mkdirSync(dir);
      dirs.push(dir);
    }
    for (const [rel,data] of files) {
      const file = path.join(target,rel);
      const fd = fs.openSync(file,'wx');
      created.push(file);
      try {fs.writeFileSync(fd,data);} finally {fs.closeSync(fd);}
    }
    if (!matches(target,files)) throw Error('No coinciden los archivos copiados.');
  } catch (error) {
    // Limpiar únicamente lo creado por esta ejecución.
    for (const file of created.reverse()) {try {fs.unlinkSync(file);} catch {}}
    for (const dir of [...dirs.reverse(),target]) {try {fs.rmdirSync(dir);} catch {}}
    throw error;
  }
}

function backup(target) {
  const dir = path.join(path.dirname(path.dirname(target)),'cinefilles-backups');
  if (stat(dir) && !stat(dir).isDirectory()) throw Error('Destino de respaldo no válido.');
  fs.mkdirSync(dir,{recursive:true,mode:0o700});
  const backup = path.join(fs.mkdtempSync(path.join(dir,Date.now()+'-')),name);
  fs.renameSync(target,backup);
  console.log('Copia de seguridad: ' + backup);
  return backup;
}

function manage(command, dry=false) {
  const files = readPackage();
  const {target,exists} = locate();
  console.log('Destino: ' + target);
  const identical = exists && matches(target,files);
  if (command === 'doctor') {
    console.log('Node.js ' + process.version);
    console.log(!exists ? 'No se encontró una instalación directa en este perfil.' :
      identical ? 'Los ' + files.length + ' archivos coinciden con el paquete.' : 'La instalación difiere del paquete.');
    console.log('ElevenLabs es opcional. No se consultarán cuentas ni se usarán créditos.');
    const result = spawnSync(process.execPath,[path.join(source,'scripts','comprobar.cjs')],{
      windowsHide:true,stdio:'inherit'
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw Error('Falló la prueba de producción local.');
    if (!identical) process.exitCode = 2;
    return;
  }
  if (command === 'uninstall' && !exists) return console.log('Cinefilles ya está fuera de este perfil.');
  if (command !== 'uninstall' && identical) return console.log('Esta versión ya está instalada.');
  if (command === 'install' && exists) {
    throw Error('Hay otra versión o personalizaciones. Se conservó sin cambios. Usa update para sustituirla con respaldo.');
  }
  if (command === 'update' && !exists) throw Error('No se encontró Cinefilles. Usa install.');
  if (command !== 'uninstall') {
    console.log('Licencia de Jexxe0012 · Puedes monetizar tus videos. Revender, redistribuir u ofrecer la skill como servicio requiere permiso escrito. Consulta LICENSE.');
  }
  if (dry) {
    if (exists) console.log('Se guardaría la carpeta actual fuera de skills.');
    if (command !== 'uninstall') console.log('Se copiarían:\n' + paths.join('\n'));
    console.log('Vista previa. No se modificó el perfil.');
    return;
  }
  const saved = exists && backup(target);
  if (command === 'uninstall') return console.log('Cinefilles se retiró del perfil.');
  try { copy(target,files); }
  catch (error) {
    if (saved && !stat(target)) fs.renameSync(saved,target);
    throw error;
  }
  console.log('Cinefilles instalado. En el próximo turno de Codex escribe $cinefilles.');
}

module.exports = {manage};
if (require.main === module) {
  const args = process.argv.slice(2);
  try {
    if (args.length && !(args.length === 1 && args[0] === '--ver')) throw Error('Uso: node instalar.cjs [--ver]');
    manage('install',args.length === 1);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
