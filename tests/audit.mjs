import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const version=JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;
const files=fs.readdirSync(new URL('./',import.meta.url)).filter(name=>name==='regression.mjs'||name.endsWith('.test.mjs')).sort();
const suites=[];
for(const file of files){
    const result=spawnSync(process.execPath,['tests/'+file],{cwd:root,encoding:'utf8',windowsHide:true});
    const checks=(result.stdout||'').split(/\r?\n/).filter(line=>line.startsWith('PASS: ')).map(line=>line.slice(6));
    const suite={file,passed:result.status===0,checks,error:result.status===0?undefined:((result.stdout||'')+(result.stderr||'')).replaceAll(root,'<repo>/').slice(-10000)};
    suites.push(suite);console.log((suite.passed?'PASS: ':'FAIL: ')+file+' ('+checks.length+' reported check groups)');
    if(!suite.passed)console.error(suite.error);
}
const report={version,node:process.version,generatedAtUTC:new Date().toISOString(),suites,passed:suites.every(s=>s.passed),scope:'Local script/runtime checks only; model observations are recorded separately.'};
// Only refresh the published report on request, so an ordinary test run leaves the working tree clean.
if(process.argv.includes('--write-report'))fs.writeFileSync(new URL('../docs/LOCAL-TEST-RESULTS.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(`${suites.filter(s=>s.passed).length}/${suites.length} suites passed`);
if(!report.passed)process.exitCode=1;
