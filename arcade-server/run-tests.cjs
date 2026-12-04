'use strict';
const {readdirSync}=require('node:fs');
const {spawnSync}=require('node:child_process');
const tests=readdirSync(__dirname).filter(f=>/^test(?:-.*)?\.cjs$/.test(f)).sort();
let failed=0;
for(const file of tests){console.log('\n== '+file+' ==');const r=spawnSync(process.execPath,[file],{cwd:__dirname,stdio:'inherit',timeout:120000});if(r.status!==0){failed++;console.error(r.error?.message||'Failed: '+file);}}
console.log(`\n${tests.length-failed}/${tests.length} suites passed`);process.exitCode=failed?1:0;
