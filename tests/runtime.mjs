import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const source = readFileSync(new URL('../grounded.ts', import.meta.url), 'utf8');
const compiled = stripTypeScriptTypes(source, { mode: 'transform' });
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const inspect = `\nreturn { world: () => structuredClone(poiWorld), hint: () => poiContext(poiWorld, settings),
  visual: () => structuredClone(visualMap), imageInfo: mapImageInfo, finish: () => { active = null; },
  eligibleEvents: prose => eligibleCues(settings, {scene: currentScene, prose}).map(cue => cue.id) };`;
const settingsKey = 'grounded.settings.v1';
const flatten = parts => parts.flatMap(part => [part, ...flatten(part.content || [])]);

export async function open(text, options = {}) {
    // Legacy module suites isolate deterministic behavior; review-gate tests explicitly enable the model boundary.
    const story = options.story || new Map([[settingsKey, { events: false, playerName: 'Alex', knowledgeReview: false, knowledgeReviewVersion: 2, ...options.settings }]]);
    const history = options.history || new Map(), temp = new Map(), hooks = new Map();
    const entries = options.entries || new Map(), categories = options.categories || new Map();
    const messages = [], appended = [], logs = [], requests = [], downloads = [], fileOptions = [], reviewCalls = [], uiUpdates = [], tokenCountCalls = [], toasts = [];
    let panel, modal, tree, next = entries.size + categories.size, permission = options.permission ?? true;
    const h = options.jsx ? (tag, props, ...children) => ({tag, props: props || {}, children: children.flat(Infinity)}) : undefined;
    const render = options.jsx ? value => { tree = value; } : undefined;
    const storage = map => ({ get: async key => structuredClone(map.get(key)), set: async (key, value) => ((options.failMapWrites && key === "grounded.poi.visual.v1" || options.failClockWrites && key === "grounded.clock.v1" || options.failHeldWrites && key === "grounded.knowledge.held.v1" || options.failReviewStatus && key === "grounded.knowledge-review") ? Promise.reject(new Error("Disk unavailable")) : map.set(key, structuredClone(value))) });
    const runtime = await new AsyncFunction('api', 'h', 'render', compiled + inspect)({ v1: {
        hooks: { register: (name, callback) => hooks.set(name, callback) },
        messaging: { send: async (target, data) => { messages.push({target, data: structuredClone(data)}); if (options.failMessages) throw new Error('No such script'); } },
        script: options.noBudgetAPI ? undefined : {
            getAllowedOutput: () => options.allowance?.output ?? 2048,
            getTimeUntilAllowedOutput: () => options.allowance?.wait ?? 0,
            getAllowedInput: () => options.allowance?.input ?? 1000000,
            countUncachedInputTokens: async (messages, model) => {
                assert.ok(Array.isArray(messages), 'Token estimation requires a messages array');
                assert.equal(model, 'glm-4-6', 'Token estimation requires the actual review model');
                tokenCountCalls.push({messages: structuredClone(messages), model});
                return typeof options.allowance?.needed === 'function' ? options.allowance.needed(messages) : options.allowance?.needed ?? 0;
            }
        },
        generate: async (...args) => { reviewCalls.push(structuredClone(args.slice(0,2))); return options.generate ? options.generate(...args) : {choices:[{text:'{"decision":"pass","edits":[]}'}]}; },
        storyStorage: storage(story), historyStorage: storage(history), tempStorage: storage(temp),
        uuid: () => 'poi-test-' + ++next, log: value => logs.push(value), random: { int: () => options.seed ?? 1 },
        ui: { toast: async (message, options_) => {
            if (options.failToast) throw new Error('Toast unavailable');
            toasts.push({message, options: options_});
        }, modal: { open: async value => { modal = value; return {close: async () => {modal = undefined;}}; } }, register: async ([value]) => {
            for (const part of flatten([value])) if (part.type === 'numberInput') assert.equal(typeof part.initialValue, 'number');
            panel = value;
        }, updateParts: async patches => {
            uiUpdates.push(...patches.map(patch=>({id:patch.id,content:patch.content})));
            for (const patch of patches) {
                for (const part of flatten([patch])) if (part.type === 'numberInput') assert.equal(typeof part.initialValue, 'number');
                const part = flatten([panel]).find(part => part.id === patch.id);
                assert.ok(part, 'UI update targets an existing part: ' + patch.id);
                Object.assign(part, patch);
            }
        } },
        permissions: { has: async () => permission, request: async name => {
            requests.push(name); return permission = options.grantPermission ?? true;
        } },
        file: { prompt: async config => { fileOptions.push(config); return options.files?.shift(); }, save: async (name, text) => { downloads.push({name, text}); } },
        lorebook: {
            entries: async () => [...entries.values()], categories: async () => [...categories.values()],
            entry: async id => entries.get(id),
            createCategory: async row => { assert.ok(permission); categories.set(row.id, structuredClone(row)); return row.id; },
            createEntry: async row => { assert.ok(permission); assert.ok(!entries.has(row.id)); entries.set(row.id, structuredClone(row)); return row.id; },
            updateEntry: async (id, patch) => { assert.ok(permission); entries.set(id, { ...entries.get(id), ...structuredClone(patch) }); }
        },
        document: { append: async value => { appended.push(value); if (text.length) text[text.length - 1] += value; else text.push(value); }, sectionIds: async () => text.map((_, i) => i + 1),
            scan: async (_fn, { from = 1, to = text.length } = {}) => text.slice(from - 1, to).map((text, i) => ({ sectionId: i + from, section: { text } })) }
    } }, h, render);
    await hooks.get('onScriptsLoaded')();
    const part = (field, value) => flatten([...(modal ? [modal] : []), panel]).find(part => part[field] === value);
    const click = async text => { const button = part('text', text); assert.ok(button?.callback, 'Button exists: ' + text); await button.callback(); };
    const fill = async (id, value) => { const input = flatten([panel]).find(part => part.id?.startsWith(id + '.')); assert.ok(input?.onChange, id); await input.onChange(value); };
    return { ...runtime, messages, appended, story, history, temp, entries, categories, hooks, logs, requests, downloads, fileOptions, reviewCalls, uiUpdates, tokenCountCalls, toasts, click, fill,
        set: async (label, value) => { const input = part("label", label); assert.ok(input?.onChange, label); await input.onChange(value); },
        mount: () => flatten([panel]).find(part => part.type === 'jsx').onMount({}), tree: () => tree,
        ui: () => flatten([panel]), modal: () => modal, sync: () => click('Sync POI map') };
}

