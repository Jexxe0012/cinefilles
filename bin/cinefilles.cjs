#!/usr/bin/env node
'use strict';

const {version} = require('../package.json');
const fs = require('node:fs');
const path = require('node:path');
const {manage} = require('../instalar.cjs');

const usage = [
  'Cinefilles ' + version + ' · Producción audiovisual para Codex',
  '',
  '  cinefilles install       Instala $cinefilles en el perfil actual.',
  '  cinefilles update        Reemplaza la skill con esta versión y guarda la anterior.',
  '  cinefilles uninstall     Retira la skill y guarda una copia recuperable.',
  '  cinefilles doctor        Comprueba la instalación, FFmpeg y la mezcla local.',
  '  cinefilles license       Muestra la licencia sin instalar la skill.',
  '  cinefilles --version     Muestra la versión del paquete.',
  '',
  'Añade --dry-run a install, update o uninstall para ver el destino sin modificarlo.',
  'Para buscar una versión más reciente usa npx cinefilles@latest update.'
].join('\n');

function run(args) {
  const [command, option] = args;
  if (!args.length || (args.length === 1 && ['help','--help','-h'].includes(command))) return console.log(usage);
  if (args.length === 1 && ['--version','-v'].includes(command)) return console.log(version);
  if (args.length === 1 && command === 'license') return process.stdout.write(fs.readFileSync(path.join(__dirname,'..','LICENSE')));
  if (!['install','update','uninstall','doctor'].includes(command) ||
      !(args.length === 1 || (args.length === 2 && option === '--dry-run' && command !== 'doctor'))) {
    throw Error('Argumentos no reconocidos.\n' + usage);
  }
  manage(command, option === '--dry-run');
}
try { run(process.argv.slice(2)); }
catch (error) { console.error('Cinefilles: ' + error.message); process.exitCode = 1; }
