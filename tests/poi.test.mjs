import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const source = readFileSync(new URL('../grounded.ts', import.meta.url), 'utf8');
const compiled = stripTypeScriptTypes(source, { mode: 'transform' });
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const inspect = `\nreturn { world: () => structuredClone(poiWorld), hint: () => poiContext(poiWorld, settings),
  finish: () => { active = null; } };`;
const settingsKey = 'grounded.settings.v1';
const flatten = parts => parts.flatMap(part => [part, ...flatten(part.content || [])]);

async function open(text, options = {}) {
    const story = options.story || new Map([[settingsKey, { events: false, playerName: 'Alex', ...options.settings }]]);
    const history = new Map(), temp = new Map(), hooks = new Map();
    const entries = options.entries || new Map(), categories = options.categories || new Map();
    const logs = [], requests = [];
    let panel, next = entries.size + categories.size, permission = options.permission ?? true;
    const storage = map => ({ get: async key => structuredClone(map.get(key)), set: async (key, value) => map.set(key, structuredClone(value)) });
    const runtime = await new AsyncFunction('api', compiled + inspect)({ v1: {
        hooks: { register: (name, callback) => hooks.set(name, callback) },
        storyStorage: storage(story), historyStorage: storage(history), tempStorage: storage(temp),
        uuid: () => 'poi-test-' + ++next, log: value => logs.push(value), random: { int: () => 1 },
        ui: { register: async ([value]) => { panel = value; }, updateParts: async patches => {
            for (const patch of patches) {
                const part = flatten([panel]).find(part => part.id === patch.id);
                assert.ok(part, 'UI update targets an existing part: ' + patch.id);
                Object.assign(part, patch);
            }
        } },
        permissions: { has: async () => permission, request: async name => {
            requests.push(name); return permission = options.grantPermission ?? true;
        } },
        lorebook: {
            entries: async () => [...entries.values()], categories: async () => [...categories.values()],
            entry: async id => entries.get(id),
            createCategory: async row => { assert.ok(permission); categories.set(row.id, structuredClone(row)); return row.id; },
            createEntry: async row => { assert.ok(permission); assert.ok(!entries.has(row.id)); entries.set(row.id, structuredClone(row)); return row.id; },
            updateEntry: async (id, patch) => { assert.ok(permission); entries.set(id, { ...entries.get(id), ...structuredClone(patch) }); }
        },
        document: { sectionIds: async () => text.map((_, i) => i + 1),
            scan: async (_fn, { from = 1, to = text.length } = {}) => text.slice(from - 1, to).map((text, i) => ({ sectionId: i + from, section: { text } })) }
    } });
    await hooks.get('onScriptsLoaded')();
    const part = (field, value) => flatten([panel]).find(part => part[field] === value);
    const click = async text => { const button = part('text', text); assert.ok(button?.callback, 'Button exists: ' + text); await button.callback(); };
    const fill = async (id, value) => { const input = flatten([panel]).find(part => part.id?.startsWith(id + '.')); assert.ok(input?.onChange, id); await input.onChange(value); };
    return { ...runtime, story, history, temp, entries, categories, hooks, logs, requests, click, fill,
        ui: () => flatten([panel]), sync: () => click('Sync POI map') };
}

// Genre-independent place names, custom types, Unicode and explicit connections.
for (const [a, b, kind, travel] of [
    ['Glass Keep', 'Moon Gate', 'enchanted courtyard', 'three bells'],
    ['Café du Port', 'Rue Bleue', 'neighborhood', '8 minutes'],
    ['軌道ステーション七', 'Δ-9', 'jump portal', 'one hyperspace cycle']
]) {
    const text = [`[Location: ${a}]\nMira waits by the entrance.`, `[POI: ${b} | type: ${kind}]`, `[Route: ${a} -> ${b} | travel: ${travel}]`];
    const app = await open(text, { settings: { poiTracking: true } });
    assert.equal(app.world().places.length, 2);
    assert.equal(app.world().places.find(place => place.name === b).kind, kind);
    assert.equal(app.world().routes[0].travel, travel);
    assert.equal(app.world().routes[0].bothWays, false);
    assert.equal(app.world().places.find(place => place.id === app.world().current).name, a);
    assert.doesNotMatch(app.hint(), new RegExp(travel)); // No recipient established.
    assert.ok(app.logs.every(line => /Ready\./.test(line)), app.logs.join('\n'));
}

const text = ['[Location: Atrium | 2026-12-01 | 10:00]\nMira waits near the desk.\n[Location: Dock]\nIvo repairs the panel.',
    '[POI: Secret Vault | hidden: true | notes: PRIVATE ORCHID]',
    '[Route: Dock <-> Atrium | direction: west | travel: 12 minutes | known to: Alex]',
    '[Route: Dock -> Secret Vault | hidden: true | known to: Alex]',
    '[POI: Remote Observatory]'];
const authored = { id: 'authored', displayName: 'Old Harbor', category: 'locations', enabled: true, text: 'Type: location\nOriginal authored description.' };
const entries = new Map([['authored', structuredClone(authored)]]);
const categories = new Map([['locations', { id: 'locations', name: 'Locations' }]]);
const app = await open(text, { entries, categories });
assert.equal(app.world().places.length, 0, 'Opt-in means no map scan by default');
await app.click('Enable POI map');
assert.equal(app.world().routes.length, 2, 'No route invented by scene changes or POI declarations');
const place = name => app.world().places.find(place => place.name === name);
assert.equal(app.world().sightings.find(row => row.name === 'Mira').poi, place('Atrium').id);
assert.equal(app.world().sightings.find(row => row.name === 'Ivo').poi, place('Dock').id);
assert.doesNotMatch(app.hint(), /Secret Vault|PRIVATE ORCHID|Remote Observatory|Old Harbor/);
assert.match(app.hint(), /Route known only to Alex: Dock -> Atrium/);
assert.ok(!app.ui().some(part => part.text === 'Secret Vault'));
const beforeText = structuredClone(text), beforeClock = structuredClone(app.history.get('grounded.clock.v1'));
await app.click('Atrium');
const firstNameInput = app.ui().find(part => part.label === 'POI name');
assert.equal(firstNameInput.initialValue, 'Atrium');
await app.click('Dock');
const secondNameInput = app.ui().find(part => part.label === 'POI name');
assert.notEqual(firstNameInput.id, secondNameInput.id, 'Mounted inputs receive new identities on selection');
assert.equal(secondNameInput.initialValue, 'Dock');
await app.click('Edit route');
assert.equal(app.ui().find(part => part.label === 'Route works both ways').initialValue, true);
assert.equal(app.ui().find(part => part.label === 'Route origin · existing POI').initialValue, 'Dock');
await app.click('Atrium');
await app.click('Pin destination');
assert.equal(app.world().current, place('Dock').id);
assert.deepEqual(app.history.get('grounded.clock.v1'), beforeClock);
assert.deepEqual(text, beforeText);

// Manual rename preserves source identity, old-name alias and connected routes.
await app.fill('grounded.poi.form.name', 'Grand Atrium');
await app.fill('grounded.poi.form.kind', 'custom space');
await app.click('Save POI');
assert.equal(place('Grand Atrium').id, 'story:atrium');
assert.ok(place('Grand Atrium').aliases.includes('Atrium'));
assert.ok(app.world().routes.some(route => route.to === place('Grand Atrium').id));
await app.click('Undo map edit');
assert.ok(place('Atrium'));
await app.click('Redo map edit');
assert.ok(place('Grand Atrium'));
await app.click('New POI form');
await app.fill('grounded.poi.form.name', 'Unnamed World / Ω');
await app.fill('grounded.poi.form.kind', 'dream domain');
await app.click('Save POI');
await app.click('New route form');
await app.fill('grounded.poi.route.from', 'Dock');
await app.fill('grounded.poi.route.to', 'Unnamed World / Ω');
await app.fill('grounded.poi.route.travel', 'two dream cycles');
await app.fill('grounded.poi.route.knownTo', 'Alex');
await app.click('Save route');
assert.match(app.hint(), /two dream cycles/);
assert.deepEqual(app.history.get('grounded.clock.v1'), beforeClock);
const reloaded = await open(text, { story: app.story, entries, categories });
assert.ok(reloaded.world().places.some(place => place.name === 'Unnamed World / Ω'));
assert.equal(reloaded.world().routes.length, 3);

// Only owned inactive entries are updated; source removal/redo reuses IDs.
await reloaded.click('Enable POI Lorebook export');
assert.deepEqual(entries.get('authored'), authored);
const managed = name => [...entries.values()].find(entry => entry.displayName === name + ' — Grounded place');
const remoteId = managed('Remote Observatory').id;
assert.ok([...entries.values()].filter(entry => entry.id !== 'authored').every(entry => !entry.enabled && !entry.forceActivation));
const remoteSource = text.pop();
await reloaded.hooks.get('onHistoryNavigated')();
assert.ok(!reloaded.world().places.some(place => place.name === 'Remote Observatory'));
assert.match(entries.get(remoteId).text, /not in the current source map/);
text.push(remoteSource);
await reloaded.hooks.get('onHistoryNavigated')();
assert.equal(managed('Remote Observatory').id, remoteId);
assert.doesNotMatch(managed('Remote Observatory').text, /not in the current source map/);
assert.deepEqual(entries.get('authored'), authored);
const fresh = await open(['[Place: Somewhere Else]'], { settings: { poiTracking: true } });
assert.deepEqual(fresh.world().places.map(place => place.name), ['Somewhere Else']);
const denied = await open(['[Location: Tower]'], { permission: false, grantPermission: false });
await denied.click('Enable POI Lorebook export');
assert.deepEqual(denied.requests, ['lorebookEdit']);
assert.equal(denied.entries.size, 0);

// Map-only mode still supplies bounded context and does not add model calls.
const only = await open(['[Location: Station]'], { settings: { poiTracking: true, realism: false, livingWorld: false, knowledgeBoundaries: false } });
const params = { continuityId: 'map-only', systemPrompt: { active: true, content: 'Baseline' } };
await only.hooks.get('onGenerationRequested')(params);
const before = only.hooks.get('onBeforeContextBuild')(params);
const context = only.hooks.get('onContextBuilt')({ ...params, messages: [{ role: 'system', content: before.systemPrompt.content }, { role: 'user', content: 'Mira waits.' }] });
assert.match(context.messages[0].content, /\[GROUNDED_POI_MAP\]/);
assert.match(context.messages[0].content, /Current setting reference: Station/);
only.finish();
console.log('PASS: POI genre/Unicode independence, explicit routes, hidden/recipient scope, sightings, UI edits, stable rename and history, story isolation, inactive owned Lorebook export, map-only context and no prose/clock writes.');
