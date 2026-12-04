import { readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const version = JSON.parse(read('package.json')).version;
const prior = read(`Grounded-NPC-Behavior-and-Events-v${version}.naiscript`);
const source = read('grounded.ts');
if (source.match(/^const VERSION = "([^"]+)";/m)?.[1] !== version)
    throw new Error('Runtime VERSION must match package.json before building.');
const manifest = prior.match(/^\/\*---\n[\s\S]*?\n---\*\/\n\n/)[0]
    .replaceAll('0.4.0-alpha', version)
    .replace(/^memoryLimit: \d+$/m, 'memoryLimit: 64')
    .replace(/^updatedAt: \d+$/m, 'updatedAt: ' + Date.now())
    .replace(/^description: .+$/m, 'description: NPC continuity, individual knowledge, player boundaries, story time, optional events, NPC archives and a story-independent POI map.');
const license = prior.slice(prior.indexOf('// # PolyForm Noncommercial License 1.0.0')).replaceAll('0.4.0-alpha', version);
const header = prior.slice(prior.indexOf('// Grounded —'), prior.indexOf('const VERSION =')).replaceAll('0.4.0-alpha', version);
const editor = header + stripTypeScriptTypes(source, { mode: 'transform' }).trimEnd() + '\n\n' + license;
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
new AsyncFunction('api', editor);
writeFileSync(new URL(`Grounded-EDITOR-ONLY-v${version}.js`, import.meta.url), editor);
writeFileSync(new URL(`Grounded-NPC-Behavior-and-Events-v${version}.naiscript`, import.meta.url), manifest + editor);
console.log('Built Grounded ' + version);
