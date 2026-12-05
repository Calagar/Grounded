import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const version = JSON.parse(read('package.json')).version;
// Start from the current build, or from the newest earlier one when the version was just bumped.
const builds = readdirSync(new URL('.', import.meta.url)).filter(name => /^Grounded-NPC-Behavior-and-Events-v.+\.naiscript$/.test(name));
const versionOf = name => name.slice('Grounded-NPC-Behavior-and-Events-v'.length, -'.naiscript'.length);
const priorFile = builds.find(name => versionOf(name) === version) ||
    builds.sort((a, b) => versionOf(a).localeCompare(versionOf(b), 'en', { numeric: true })).at(-1);
if (!priorFile) throw new Error('No earlier Grounded .naiscript build was found to copy the manifest and license from.');
const prior = read(priorFile);
const priorVersion = prior.match(/^version: (.+)$/m)?.[1];
if (!priorVersion) throw new Error(priorFile + ' has no manifest version.');
const source = read('grounded.ts');
if (source.match(/^const VERSION = "([^"]+)";/m)?.[1] !== version)
    throw new Error('Runtime VERSION must match package.json before building.');
const manifest = prior.match(/^\/\*---\n[\s\S]*?\n---\*\/\n\n/)[0]
    .replaceAll(priorVersion, version)
    .replace(/^memoryLimit: \d+$/m, 'memoryLimit: 64')
    .replace(/^updatedAt: \d+$/m, 'updatedAt: ' + Date.now())
    .replace(/^description: .+$/m, 'description: NPC continuity, individual knowledge, player boundaries, story time, optional events, NPC archives and a story-independent POI map.');
const license = prior.slice(prior.indexOf('// # PolyForm Noncommercial License 1.0.0')).replaceAll(priorVersion, version);
const header = prior.slice(prior.indexOf('// Grounded —'), prior.indexOf('const VERSION =')).replaceAll(priorVersion, version);
const editor = header + stripTypeScriptTypes(source, { mode: 'transform' }).trimEnd() + '\n\n' + license;
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
new AsyncFunction('api', editor);
writeFileSync(new URL(`Grounded-EDITOR-ONLY-v${version}.js`, import.meta.url), editor);
writeFileSync(new URL(`Grounded-NPC-Behavior-and-Events-v${version}.naiscript`, import.meta.url), manifest + editor);
console.log('Built Grounded ' + version);
