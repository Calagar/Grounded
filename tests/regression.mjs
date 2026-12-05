import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
let lastMessages;

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const version = JSON.parse(read('../package.json')).version;
const prior = read(`../Grounded-NPC-Behavior-and-Events-v${version}.naiscript`);
const source = read('../grounded.ts');
const manifest = prior.match(/^\/\*---\n[\s\S]*?\n---\*\/\n\n/)[0].replace(
    /^updatedAt: (\d+)$/m, (_, old) => `updatedAt: ${Math.max(Number(old) + 1, Date.now())}`
);
const license = prior.slice(prior.indexOf('// # PolyForm Noncommercial License 1.0.0'));
assert.ok(license.endsWith(`// GROUNDED_FULL_SOURCE_END: ${version}\n`));
const header = prior.slice(prior.indexOf('// Grounded —'), prior.indexOf('const VERSION ='));
const editor = header + stripTypeScriptTypes(source, { mode: 'transform' }).trimEnd() + '\n\n' + license;
assert.equal(read(`../Grounded-EDITOR-ONLY-v${version}.js`),editor,'Exported editor source matches the current implementation');
const exported = manifest + editor;
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
assert.doesNotMatch(editor, /\n(?:[ \t]*\n){2,}|^\s*\/\*/m);
new AsyncFunction('api', exported);

const settingsKey = 'grounded.settings.v1';
const sceneKey = 'grounded.scene.v1';
const museum = [
    'Mira talked while Ivo walked into the office. Mira tells Ivo, and only Ivo, the private code ORCHID SEVEN.',
    'Lena stood at the staff counter. Bela checked the entry and Oren adjusted the sign.',
    'Nora’s gaze stayed on the door. Tavi and Esme tightened the frame, then Tavi waited beside Esme.'
];

async function open(script, text, settings = {}, savedScene, load = true, savedClock, archiveFixtures = {}) {
    const hooks = new Map();
    const temp = new Map();
    const story = archiveFixtures.story ?? new Map([[settingsKey, {knowledgeReview: false, ...settings}]]);
    const stored = new Map([[sceneKey, savedScene]]);
    if (savedClock) stored.set('grounded.clock.v1', savedClock);
    const changes = [];
    const reads = [];
    const logs = [];
    const entries = archiveFixtures.entries ?? new Map();
    const categories = archiveFixtures.categories ?? new Map();
    const permissionRequests = [];
    let permission = archiveFixtures.permission ?? true;
    let sequence = entries.size + categories.size;
    let panel;
    const storage = map => ({
        async get(key) { return structuredClone(map.get(key)); },
        async set(key, value) {
            if (map === stored || map === story) changes.push(key);
            map.set(key, structuredClone(value));
        }
    });
    await new AsyncFunction('api', script)({ v1: {
        hooks: { register: (name, fn) => hooks.set(name, fn) },
        tempStorage: storage(temp), storyStorage: storage(story), historyStorage: storage(stored),
        ui: { register: async ([value]) => { panel = value; } },
        log: message => logs.push(message), random: { int: () => 12345 },
        uuid: () => `npc-fixture-${++sequence}`,
        permissions: {
            has: async () => permission,
            request: async name => { permissionRequests.push(name); permission = archiveFixtures.grantPermission ?? true; return permission; }
        },
        lorebook: {
            categories: async () => [...categories.values()],
            createCategory: async row => { assert.equal(permission, true); categories.set(row.id, structuredClone(row)); return row.id; },
            entry: async id => structuredClone(entries.get(id)),
            createEntry: async row => { assert.equal(permission, true); assert.equal(entries.has(row.id), false); entries.set(row.id, structuredClone(row)); return row.id; },
            updateEntry: async (id, patch) => { assert.equal(permission, true); entries.set(id, { ...entries.get(id), ...structuredClone(patch) }); }
        },
        document: {
            sectionIds: async () => text.map((_, index) => index + 1),
            scan: async (_callback, { from = 1, to = text.length } = {}) => {
                reads.push(from);
                return text.slice(from - 1, to).map((text, index) => ({ sectionId: index + from, index, section: { text } }));
            }
        }
    } });
    if (load) await hooks.get('onScriptsLoaded')();
    const tracker = panel.content.find(part => part.title === 'Scene tracker');
    const refresh = () => tracker.content.find(part => part.text === 'Refresh scene tracker').callback();
    const clear = () => tracker.content.find(part => part.text === 'Clear scene tracker').callback();
    const context = async (prose, continuityId = 'test-turn') => {
        const params = { continuityId, dryRun: false, systemPrompt: { active: true, content: 'Baseline' } };
        await hooks.get('onGenerationRequested')(params);
        const before = hooks.get('onBeforeContextBuild')(params);
        const messages = [{ role: 'system', content: before.systemPrompt.content }, { role: 'user', content: prose }];
        const built = hooks.get('onContextBuilt')({ ...params, messages })?.messages;
        lastMessages = built;
        return built?.[0].content;
    };
    const timePanel = panel.content.find(part => part.title === 'Story time');
    const refreshTime = () => timePanel.content.find(part => part.text === 'Refresh story time').callback();
    const rebuildTime = () => timePanel.content.find(part => part.title === 'Rebuild from story text').content
        .find(part => part.text === 'Rebuild story clock').callback();
    const npcPanel = panel.content.find(part => part.title === 'NPC Lorebook archive');
    const npcAction = title => npcPanel.content.find(part => part.text === title).callback();
    return { temp, hooks, changes, logs, reads, refresh, clear, context, stored, story, refreshTime, rebuildTime,
        entries, categories, permissionRequests, enableNPC: () => npcAction('Enable NPC Lorebook archive'),
        syncNPC: () => npcAction('Sync NPC archives now'), pauseNPC: () => npcAction('Pause NPC archive') };
}

const npcNames = ['Mira', 'Ivo', 'Nora', 'Lena', 'Bela', 'Oren', 'Tavi', 'Esme', 'Dorian', 'Mara', 'Rhea', 'Shion', 'Benimaru', 'Rimuru'];
const npcText = ['[Location: Central Hall, Tempest | 2026-12-01 | 10:00]', ...npcNames.map(name => `${name} waits by the counter.`)];
const npcEntries = new Map([['authored-mira', { id: 'authored-mira', displayName: 'Mira', enabled: true, text: 'Authored character biography.' }]]);
const npcApp = await open(editor, npcText, { playerName: 'Adam', events: false }, undefined, true, undefined,
    { entries: npcEntries, permission: false });
assert.equal(npcApp.entries.size, 1, 'NPC archives are opt-in');
await npcApp.enableNPC();
assert.deepEqual(npcApp.permissionRequests, ['lorebookEdit']);
assert.equal(npcApp.story.get(settingsKey).sceneFocus, 12);
assert.equal(npcApp.entries.size, 15, 'All 14 NPCs are archived beyond the 12-person focus');
assert.equal(npcApp.entries.get('authored-mira').text, 'Authored character biography.');
const ownedNPC = name => [...npcApp.entries.values()].find(row => row.displayName === `${name} — Grounded state`);
const miraId = ownedNPC('Mira').id;
assert.match(ownedNPC('Mira').text, /Snapshot story time: 2026-12-01 · 10:00/);
assert.equal([...npcApp.entries.values()].filter(row => row.text.startsWith('[GROUNDED_NPC_STATE_V1:') && /Active focus: yes/.test(row.text)).length, 12);
assert.ok([...npcApp.entries.values()].filter(row => row.id !== 'authored-mira').every(row => !row.enabled && !row.forceActivation));
npcText[1] = 'Mira repairs the display frame.';
await npcApp.syncNPC();
assert.equal(ownedNPC('Mira').id, miraId);
assert.match(ownedNPC('Mira').text, /repairs the display frame/);
npcText.splice(1, 1);
await npcApp.hooks.get('onHistoryNavigated')();
assert.match(npcApp.entries.get(miraId).text, /outside the current story\/history snapshot/);
npcText.push('Mira returns beside Nora. Adam waits. Tempest stands beside the river. No knock passes through the soundproof door.');
await npcApp.hooks.get('onHistoryNavigated')();
assert.equal(ownedNPC('Mira').id, miraId);
assert.doesNotMatch(ownedNPC('Mira').text, /outside the current story\/history snapshot/);
assert.equal(ownedNPC('Adam'), undefined);
assert.equal(ownedNPC('Tempest'), undefined);
assert.equal(ownedNPC('No'), undefined);
const reloadedNPC = await open(editor, npcText, {}, npcApp.stored.get(sceneKey), true, undefined,
    { story: npcApp.story, entries: npcApp.entries, categories: npcApp.categories });
assert.equal([...reloadedNPC.entries.values()].filter(row => row.displayName === 'Mira — Grounded state').length, 1);
const activeNPCContext = await reloadedNPC.context(npcText.join('\n'));
assert.equal((activeNPCContext.match(/\(present\)/g) || []).length, 12, 'Only the active focus is supplied as scene rows');
assert.doesNotMatch(activeNPCContext, /Adam \(present\)/);
const deniedNPC = await open(editor, museum, {}, undefined, true, undefined, { permission: false, grantPermission: false });
await deniedNPC.enableNPC();
assert.equal(deniedNPC.entries.size, 0);
assert.equal(deniedNPC.story.get(settingsKey).npcLorebook, undefined);
const privateNPC = await open(editor, museum, { npcLorebook: true, sceneFocus: 12, knowledgeBoundaries: true });
const privateEntry = name => [...privateNPC.entries.values()].find(row => row.displayName === `${name} — Grounded state`);
assert.match(privateEntry('Ivo').text, /heard from Mira: ORCHID SEVEN/);
assert.doesNotMatch(privateEntry('Nora').text, /ORCHID SEVEN/);
console.log('PASS: opt-in 14-NPC archive, 12 active context rows, permission denial, stable IDs on edits/reload/undo/redo, player/place rejection, private knowledge scope and authored-profile preservation.');

const calendarText = ['[Date: 2024-02-29 | 10:00 UTC+02:00]', 'One year later, the festival returns.', 'One month later, Mira returns.'];
const oldTime = { date: '2024-02-29', day: null, minute: 600, offset: 120, zone: 'UTC+02:00', elapsed: 0, period: '' };
const calendarApp = await open(editor, calendarText, { events: false }, undefined, true, {
    base: oldTime, records: calendarText.map((text, index) => ({ id: index + 1, text, before: oldTime, after: oldTime }))
});
await calendarApp.rebuildTime();
assert.match(calendarApp.temp.get('grounded.story-time'), /2025-03-28/);
assert.match(calendarApp.temp.get('grounded.elapsed-time'), /393 days/);
const savedCalendar = structuredClone(calendarApp.stored.get('grounded.clock.v1'));
await calendarApp.refreshTime();
assert.deepEqual(calendarApp.stored.get('grounded.clock.v1'), savedCalendar);
const calendarContext = await calendarApp.context('Mira waits for your reply.');
assert.match(calendarContext, /2025-03-28/);
assert.match(calendarContext, /Explicit elapsed time: 393 days/);
assert.match(calendarContext, /already applied: 1 month/);
const unknownCalendar = await open(editor, ['One year later, the festival returns.'], { events: false });
const unknownCalendarContext = await unknownCalendar.context('Mira waits.');
assert.match(unknownCalendarContext, /1 calendar year/);
assert.match(unknownCalendarContext, /exact days unknown/);
assert.doesNotMatch(unknownCalendarContext, /365 days/);
assert.deepEqual(calendarText, ['[Date: 2024-02-29 | 10:00 UTC+02:00]', 'One year later, the festival returns.', 'One month later, Mira returns.']);
console.log('PASS: clock UI rebuild repairs cached legacy jumps, persists refresh, leaves prose unchanged and supplies calendar/elapsed time to generation context.');

const fresh = await open(editor, [...Array(45).fill('FakeName walked out.'), ...museum]);
assert.deepEqual(fresh.reads, [1, 9], 'Clock scans the whole source once; scene inference scans the recent window');
assert.equal(fresh.temp.get('grounded.scene-heading'), 'Current scene · 8 present');
for (const actor of ['Mira', 'Ivo', 'Nora', 'Lena', 'Bela', 'Oren', 'Tavi', 'Esme']) {
    assert.match(fresh.temp.get('grounded.scene-cast'), new RegExp(`^${actor} · present`, 'm'));
}
assert.equal(fresh.temp.get('grounded.scene-knowledge'), 'Mira: shared with Ivo: ORCHID SEVEN\nIvo: heard from Mira: ORCHID SEVEN');
assert.deepEqual(fresh.changes, [], 'Startup inference cannot advance history or change settings');

const negatedActions = await open(editor, [
    'No knock or whisper passes through the soundproof door. Nothing moves outside.',
    ...museum
]);
assert.equal(negatedActions.temp.get('grounded.scene-heading'), 'Current scene · 8 present');
assert.doesNotMatch(negatedActions.temp.get('grounded.scene-cast'), /^(?:No|Nothing) ·/m);
assert.match(negatedActions.temp.get('grounded.scene-cast'), /^Esme · present/m);
const pollutedCast = { place: '', focus: ['No', 'Mira'], turn: 1, cast: [
        { name: 'No', present: true, activity: 'knock', group: '', knowledge: [] }
    ] };
const recoveredCast = await open(editor, museum, {}, pollutedCast);
await recoveredCast.refresh();
assert.doesNotMatch(recoveredCast.temp.get('grounded.scene-cast'), /^No ·/m);
assert.match(recoveredCast.temp.get('grounded.scene-cast'), /^Esme · present/m);

const draft = ['The room was quiet.'];
const empty = await open(editor, draft);
assert.equal(empty.temp.get('grounded.scene-heading'), 'No tracked scene yet.');
draft.push('Nora’s eyes narrowed. Dorian walked in. Dorian left the room.');
await empty.refresh();
assert.match(empty.temp.get('grounded.scene-cast'), /^Nora · present/m);
assert.match(empty.temp.get('grounded.scene-cast'), /^Dorian · away/m);
assert.deepEqual(empty.changes, [sceneKey]);

const firstTurn = await open(editor, museum, { events: false }, undefined, false);
const context = await firstTurn.context('What happens next?');
assert.match(context, /\[GROUNDED_SCENE_STATE\]/);
assert.match(context, /Ivo \(present\)[^\n]+ORCHID SEVEN/);
assert.match(context, /\[GROUNDED_PLAYER_HANDOFF\]/);
assert.match(context, /do not narrate their bodily sensations or involuntary reactions/, 'The player body is covered by the handoff');
assert.match(context, /Escalate at most one step per turn/);
assert.match(lastMessages.map(message => message.content).join('\n'), /\[GROUNDED_AUTHOR_CONTINUITY\][\s\S]*Realistic romance pace: .*No instant love/, 'Romance pacing is repeated in the late author reminder');
assert.match(context, /eager sexual reciprocation is not the default/);
assert.match(firstTurn.temp.get('grounded.scene-cast'), /Mira · present/, 'Starting a continuation refreshes the visible tracker immediately');
await firstTurn.hooks.get('onResponse')({ continuityId: 'test-turn', text: ['Nora waited.'], final: true });
await firstTurn.hooks.get('onGenerationEnd')({ continuityId: 'test-turn' });
assert.equal(firstTurn.stored.get(sceneKey).cast.length, 8);
assert.equal(firstTurn.temp.get('grounded.scene-heading'), 'Current scene · 8 present');

const paused = await open(editor, museum, { paused: true });
assert.deepEqual(paused.reads, []);
const history = await open(editor, museum, {}, firstTurn.stored.get(sceneKey));
assert.deepEqual(history.reads, [1, 1], 'A nonempty saved tracker is checked against the restored narrative');
history.stored.delete(sceneKey);
await history.hooks.get('onHistoryNavigated')();
assert.equal(history.temp.get('grounded.scene-heading'), 'Current scene · 8 present');
assert.deepEqual(history.changes, []);

const varied = await open(editor, [
    "On the platform, Rimuru raises a hand, then leans toward Benimaru.",
    "The imposing figure of Benimaru turns. Shion, however, takes a step forward.",
    "Shion’s head tilts slightly. Rimuru’s speech continues."
]);
for (const actor of ['Rimuru', 'Benimaru', 'Shion']) {
    assert.match(varied.temp.get('grounded.scene-cast'), new RegExp(`^${actor} · present`, 'm'));
}

const restored = await open(editor, ['Nora waited.'], { playerName: 'John Smith' }, {
    place: '', focus: ['John Smith', 'Nora'], turn: 8,
    cast: [
        { name: 'John Smith', present: true, activity: 'nods', group: '', knowledge: [] },
        { name: 'Old Character', present: true, activity: 'waits', group: '', knowledge: [] }
    ]
});
assert.doesNotMatch(restored.temp.get('grounded.scene-cast'), /John Smith/);
await restored.refresh();
assert.equal(restored.stored.get(sceneKey).cast.length, 1);
assert.doesNotMatch(restored.temp.get('grounded.scene-cast'), /Old Character/);
await restored.clear();
assert.equal(restored.stored.get(sceneKey).skipBootstrap, true);
assert.equal(restored.stored.get(sceneKey).cast.length, 0);
const reloaded = await open(editor, museum, { playerName: 'John Smith', events: false }, restored.stored.get(sceneKey));
assert.equal(reloaded.temp.get('grounded.scene-heading'), 'No tracked scene yet.');
const clearedContext = await reloaded.context(museum.join('\n'));
assert.doesNotMatch(clearedContext, /Mira \(present\)/);
assert.match(clearedContext, /PLAYER ONLY: John Smith/);
const namedContext = await (await open(editor, ['John Smith walked beside Nora. John nodded. Nora waited.'],
    { playerName: 'John Smith', realism: false, livingWorld: false, events: false, knowledgeBoundaries: true })).context('John asks Nora a question.');
assert.match(namedContext, /John Smith.*controlled by the user/);
assert.doesNotMatch(namedContext, /John(?: Smith)? \(present\)/);

const streaming = await open(editor, ['Nora waited.'], { events: false });
await streaming.context('John waits.');
const response = streaming.hooks.get('onResponse');
const normalParts = ['J', 'ohn', ' replies.', '\n', 'Nora waits.'];
assert.equal(await response({ continuityId: 'test-turn', text: normalParts, final: false }), undefined);
const explicitParts = ['More prose.', '[[GROUNDED_STATE]]', 'A|Nora|here||waits', '[[/GROUNDED_STATE]]'];
const filtered = await response({ continuityId: 'test-turn', text: explicitParts,
    tokenIds: [[1], [2], [3], [4]], logprobs: [[{}], [{}], [{}], [{}]], final: true });
assert.deepEqual(filtered.text, ['More prose.', '', '', '']);
assert.equal(filtered.seenData, explicitParts.length);
assert.equal(filtered.tokenIds.length, explicitParts.length);
assert.deepEqual(filtered.tokenIds, [[1], [], [], []]);
assert.equal(filtered.logprobs.length, explicitParts.length);

const buffered = await open(editor, ['Nora waited.'], { events: false });
await buffered.context('Continue.');
const bufferResponse = buffered.hooks.get('onResponse');
assert.deepEqual((await bufferResponse({ continuityId: 'test-turn', text: ['A bracket ['], final: false })).text, ['A bracket ']);
assert.deepEqual((await bufferResponse({ continuityId: 'test-turn', text: [], final: true })).text, ['[']);

// Model the client's cumulative output array and seen-data cursor.
const cursorApp = await open(editor, ['Nora waited.'], { events: false });
await cursorApp.context('Continue.');
let visible = [];
let cursor = 0;
for (const parts of [['J', 'ohn waited.', '\n'], ['Mira ['], ['smiles].']]) {
    visible.push(...parts);
    const pending = visible.slice(cursor);
    const output = await cursorApp.hooks.get('onResponse')({continuityId: 'test-turn', text: pending, final: false});
    if (output?.text) visible = [...visible.slice(0, cursor), ...output.text];
    cursor += typeof output?.seenData === 'number' ? output.seenData : pending.length;
}
assert.equal(visible.join(''), 'John waited.\nMira [smiles].');
assert.equal(visible.length, 5);
console.log('PASS: stream slots and metadata; split names; incomplete marker flush; refresh persistence; clear and reload; named player exclusion and knowledge-only player handoff.');


console.log('PASS: automatically populated fresh eight-NPC scene; manual refresh; narration in past tense; history restore; existing knowledge and player controls; no extra model calls or startup writes.');
