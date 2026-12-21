'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawnSync} = require('node:child_process');
const pkg = require('../package.json');
const root = path.resolve(__dirname,'..');

function setup(t) {
  const tmp = fs.realpathSync(os.tmpdir());
  const home = fs.mkdtempSync(path.join(tmp,'cinefilles prueba '));
  t.after(() => {
    assert.equal(path.dirname(fs.realpathSync(home)),tmp);
    assert.ok(path.basename(home).startsWith('cinefilles prueba '));
    fs.rmSync(home,{recursive:true,force:true});
  });
  const env = {...process.env,HOME:home,USERPROFILE:home};
  delete env.CODEX_HOME;
  const target = path.join(home,'.agents','skills',pkg.name);
  const main = path.join(target,'SKILL.md');
  function run(args,expected=0) {
    const result=spawnSync(process.execPath,[path.join(root,pkg.bin.cinefilles),...args],{
      cwd:home,env,encoding:'utf8',windowsHide:true,timeout:30000
    });
    assert.equal(result.status,expected,result.stderr || String(result.error || result.stdout));
    return result.stdout;
  }
  return {env,home,target,main,run};
}

test('Nombre, versión, ayuda y argumentos desconocidos',t=>{
  const {home,run}=setup(t);
  assert.equal(run(['--version']).trim(),pkg.version);
  assert.ok(run([]).includes('cinefilles install'));
  run(['install','--force'],1);
  run(['comando-falso'],1);
  assert.deepEqual(fs.readdirSync(home),[]);
});

test('La vista previa no escribe. La instalación se puede repetir.',t=>{
  const {run,target,main}=setup(t);
  run(['install','--dry-run']);
  assert.equal(fs.existsSync(target),false);
  run(['install']);
  assert.match(fs.readFileSync(main,'utf8'),/^name: cinefilles$/m);
  const metadata = fs.statSync(main);
  run(['install']);
  assert.equal(fs.statSync(main).mtimeMs,metadata.mtimeMs);
  assert.ok(fs.existsSync(path.join(target,'scripts','mezclar.cjs')));
});

test('El paquete, la CLI y la skill instalada ofrecen la misma licencia',t=>{
  const {run,home,target}=setup(t);
  const license=fs.readFileSync(path.join(root,'LICENSE'),'utf8');
  assert.ok(license.trim());
  assert.equal(pkg.license,'SEE LICENSE IN LICENSE');
  assert.equal(run(['license']),license);
  assert.deepEqual(fs.readdirSync(home),[]);
  run(['install']);
  const file=path.join(target,'LICENSE');
  assert.equal(fs.readFileSync(file,'utf8'),license);
  fs.unlinkSync(file);
  run(['install'],1);
  run(['update']);
  assert.equal(fs.readFileSync(file,'utf8'),license);
});

test('Actualización y retiro conservan una copia recuperable fuera de skills',t=>{
  const {run,home,main,target}=setup(t);
  run(['install']);
  fs.appendFileSync(main,'\nTexto añadido por la persona usuaria.\n');
  const modified=fs.readFileSync(main,'utf8');
  run(['install'],1);
  run(['update','--dry-run']);
  assert.equal(fs.readFileSync(main,'utf8'),modified);
  run(['update']);
  assert.notEqual(fs.readFileSync(main,'utf8'),modified);
  const backups=path.join(home,'.agents','cinefilles-backups');
  const first=fs.readdirSync(backups);
  assert.equal(first.length,1);
  assert.equal(fs.readFileSync(path.join(backups,first[0],'cinefilles','SKILL.md'),'utf8'),modified);
  run(['uninstall','--dry-run']);
  assert.ok(fs.existsSync(main));
  run(['uninstall']);
  assert.equal(fs.existsSync(target),false);
  assert.equal(fs.readdirSync(backups).length,2);
  run(['uninstall']);
  run(['update'],1);
});

test('Respeta CODEX_HOME y no reemplaza carpetas ajenas',t=>{
  const {env,run,home,target}=setup(t);
  env.CODEX_HOME=path.join(home,'Codex alternativo');
  const other=path.join(env.CODEX_HOME,'skills','cinefilles');
  fs.mkdirSync(other,{recursive:true});
  const file=path.join(other,'SKILL.md');
  fs.writeFileSync(file,'---\nname: otro\n---\n');
  for (const command of ['install','uninstall','update']) run([command],1);
  assert.equal(fs.readFileSync(file,'utf8'),'---\nname: otro\n---\n');
  fs.renameSync(other,other+'-personal');
  run(['install']);
  assert.ok(fs.existsSync(file));
  assert.equal(fs.existsSync(target),false);
});

test('Conserva el paquete anterior si existe',t=>{
  const {home,run}=setup(t);
  const old=path.join(home,'.codex','skills','estudio-audiovisual');
  fs.mkdirSync(old,{recursive:true});
  fs.writeFileSync(path.join(old,'SKILL.md'),'original');
  run(['install']);
  run(['uninstall']);
  assert.equal(fs.readFileSync(path.join(old,'SKILL.md'),'utf8'),'original');
});

test('El diagnóstico detecta si falta FFmpeg',t=>{
  const {home,run,env}=setup(t);
  env.FFMPEG=path.join(home,'ffmpeg-inexistente.exe');
  run(['install']);
  run(['doctor'],1);
});

test('Sin dependencias ni procesos automáticos de instalación',()=>{
  for (const group of ['dependencies','devDependencies','optionalDependencies','peerDependencies'])
    assert.deepEqual(Object.keys(pkg[group]||{}),[]);
  assert.deepEqual(Object.keys(pkg.scripts),['test']);
});
