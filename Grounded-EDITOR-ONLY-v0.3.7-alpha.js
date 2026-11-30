// Grounded — NPC Behavior & Events
// Version: 0.3.7-alpha
// Author: Adam Sas
// Copyright (c) 2026 Adam Sas. All rights reserved.
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Paste this complete file into NovelAI's Code tab. Full license follows the code.

const VERSION = "0.3.7-alpha";
const PANEL = "grounded.panel";
const SETTINGS_KEY = "grounded.settings.v1";
const HISTORY_KEY = "grounded.history.v1";
const SEED_KEY = "grounded.seed.v1";
const MARKER = "[GROUNDED_DIRECTOR_V1]";
const SCENE_KEY = "grounded.scene.v1";
const SCENE_BEGIN = "[[GROUNDED_STATE]]";
const SCENE_END = "[[/GROUNDED_STATE]]";
const SCENE_REPORT_STARTS = [SCENE_BEGIN, "\nA|", "\nK|", "\nS|"];
const PLAYER_HANDOFF = "[GROUNDED_PLAYER_HANDOFF]";
const ACOUSTIC_BOUNDARY = "[GROUNDED_ACOUSTIC_BOUNDARY]";
const NON_ACTOR_WORDS = new Set([
    "you", "the", "she", "they", "he", "it", "we", "someone", "anyone", "nobody", "everyone",
    "one", "later", "then", "meanwhile", "neither", "either", "both", "other", "each", "another"
]);

                                                                                    
                 
                    
                       
                     
                            
                         
                                 
                         
                       
                    
                   
                       
                      
                     
                    
                         
                    
                         
                          
                   
                       
                  
                           
                          
  
                                                                                       
                                                                                                                                                           
                                                                                                      
                                                                             
                                                                                        
            
               
                       
                        
                         
                     
                   
                     
                     
                        
                    
                        
  

const DEFAULTS           = {
    paused: false, sceneFocus: 8,
    realism: true, gradualRomance: true, adultThemes: true, knowledgeBoundaries: true, livingWorld: true, initiative: 2, events: true,
    chance: 30, quietTurns: 3, intensity: 2, violence: 2, lethal: true,
    environment: true, social: true, opportunity: true, complication: true, crime: true,
    playerName: "", notes: "", knowledgeNotes: "", activityNotes: ""
};

const WORLD_PROFILES = [
    { label: "Quiet", initiative: 0, chance: 10, quietTurns: 6, intensity: 0 },
    { label: "Balanced", initiative: 2, chance: 30, quietTurns: 3, intensity: 2 },
    { label: "Active", initiative: 2, chance: 45, quietTurns: 2, intensity: 2 },
    { label: "Busy", initiative: 3, chance: 60, quietTurns: 1, intensity: 2 }
]         ;

const CUES             = [
    { id: "ambient", category: "environment", title: "A small change nearby", direction: "An ordinary sound, movement or change in the surroundings briefly becomes noticeable. Match the established location and conditions." },
    { id: "routine", category: "environment", title: "Life carries on", direction: "An established routine continues or changes nearby, independently of the player. Use existing local activity rather than a convenient plot device." },
    { id: "conditions", category: "environment", title: "Changing conditions", direction: "Introduce one small, plausible change in light, air, noise or foot traffic. Respect indoors/outdoors, weather and elapsed time; no sudden storm or time jump." },
    { id: "practical", category: "environment", title: "An everyday detail", direction: "An already plausible object or practical detail needs a little attention. Avoid damage, danger or invented possessions unless established by the scene." },
    { id: "shift-change", category: "environment", title: "A shift changes over", direction: "If the location has an established routine, its workers or attendants hand off a task and mention any unfinished work." },
    { id: "soundscape", category: "environment", title: "The soundscape shifts", direction: "Nearby activity briefly changes what can be heard, without revealing a private conversation or introducing danger." },
    { id: "closing-time", category: "environment", title: "A place is winding down", direction: "If enough story time has passed, an established venue begins winding down and the people still there decide what to finish." },
    { id: "own-task", category: "social", title: "Someone has their own plans", direction: "A present NPC turns some attention to their own task or obligation. Their life continues independently of the player without implying hostility." },
    { id: "interruption", category: "social", title: "A plausible interruption", direction: "A present or credibly nearby person briefly interrupts for their own ordinary reason. Do not summon a famous character or a stranger into a private location." },
    { id: "clarification", category: "social", title: "A point needs clarification", direction: "An NPC naturally asks about or clarifies something actually said or done in this scene. No invented misunderstanding, accusation or automatic suspicion." },
    { id: "boundary", category: "social", title: "An independent preference", direction: "A present NPC expresses a relevant preference, limit or different opinion rooted in their established personality. Agreement and polite refusal are both possible; do not fabricate an offense." },
    { id: "side-exchange", category: "social", title: "A smaller conversation", direction: "Two nearby NPCs briefly pursue their own topic. Only the people within perceptual reach can follow it." },
    { id: "reply-arrives", category: "social", title: "A reply arrives", direction: "An earlier request or message receives a plausible reply if the sender had time and access. Limit the reply to what its source could know." },
    { id: "check-in", category: "social", title: "Someone checks in", direction: "An NPC follows up on another person's established obligation or concern, without presuming their location or private circumstances." },
    { id: "information", category: "opportunity", title: "A useful detail", direction: "An observable detail or credible information source offers a small lead relevant to the scene. Reveal only what that source could actually know." },
    { id: "offer", category: "opportunity", title: "A modest opportunity", direction: "A plausible optional chance to help, learn, trade or earn something appears with ordinary costs or obligations. No free rescue, guaranteed reward or automatic benefactor." },
    { id: "shared-interest", category: "opportunity", title: "A point of common ground", direction: "A genuine shared interest can become apparent through established details. This permits conversation, not instant trust, attraction or a new relationship." },
    { id: "progress", category: "opportunity", title: "An opening in the situation", direction: "A small, credible opening becomes available in an existing task or situation. Present the option and leave the player free to ignore it." },
    { id: "available-source", category: "opportunity", title: "A source is available", direction: "An established witness, record or contact becomes reachable. Access is an opportunity to ask or look, not automatic confirmation." },
    { id: "paired-work", category: "opportunity", title: "A chance to cooperate", direction: "Two people with compatible goals can share some work if circumstances allow. Preserve their independent reasons and willingness." },
    { id: "unexpected-window", category: "opportunity", title: "A short opening", direction: "A small amount of time or space becomes available during an established routine. Leave the choice to use it open." },
    { id: "delay", category: "complication", title: "A minor delay", direction: "An ordinary logistical delay or competing obligation complicates an existing plan. Keep the cause proportionate and unrelated to punishing the player." },
    { id: "tradeoff", category: "complication", title: "A realistic trade-off", direction: "A current choice has a plausible cost, limitation or competing interest. Show it without deciding the player's choice or retroactively changing established facts." },
    { id: "disagreement", category: "complication", title: "Conflicting interests", direction: "A genuine conflict between existing goals becomes visible. Let personalities and stakes determine the response; disagreement need not become aggression." },
    { id: "resource", category: "complication", title: "An everyday constraint", direction: "A credible limit on time, access, supplies or attention becomes relevant. Do not arbitrarily remove the player's established possessions, abilities or progress." },
    { id: "missed-contact", category: "complication", title: "A contact attempt misses", direction: "A plausible message or visit goes unanswered for an ordinary reason. Keep sender and recipient knowledge distinct." },
    { id: "stale-lead", category: "complication", title: "A lead has gone stale", direction: "An ongoing search reaches a place or person that was once a sensible lead, but supplies only credible partial information." },
    { id: "split-priorities", category: "complication", title: "Duties pull people apart", direction: "Existing obligations divide attention or split a group into smaller conversations or tasks. Maintain who stayed, left, or can still hear." },
    { id: "crime-threat", category: "crime", title: "A credible criminal threat", minViolence: 1, minIntensity: 1, direction: "A person with a plausible motive and opportunity may intimidate, extort or attempt a theft. Match the location, witnesses and world; do not invent universal hostility or target the player just because they are the protagonist." },
    { id: "crime-assault", category: "crime", title: "An assault or violent confrontation", minViolence: 1, minIntensity: 2, direction: "An existing or credibly present person's motives can lead to a physical attack or fight. Apply established abilities, injuries, timing and the violence settings. Do not ensure every attack misses or invent an automatic rescue; do not manufacture an attack without a credible cause." },
    { id: "crime-aftermath", category: "crime", title: "The aftermath of a crime", minViolence: 1, minIntensity: 1, direction: "Credible signs or consequences of a crime become relevant: an injured person, stolen property, frightened witnesses or disrupted local activity. Use only information and evidence this scene could reveal; keep harm within the violence settings." },
    { id: "crime-murder", category: "crime", title: "A murder comes to light", minViolence: 2, minIntensity: 2, requiresDeath: true, direction: "A plausible discovery, witness or report brings a murder into the current scene. Let the death have credible consequences. Do not invent who is guilty without evidence, force the player to investigate, or give NPCs knowledge they could not possess." },
    { id: "crime-lethal", category: "crime", title: "A potentially lethal conflict", minViolence: 2, minIntensity: 2, requiresDeath: true, direction: "A credible conflict may involve someone willing and able to use lethal violence, including murder. Establish motive and opportunity consistently with the scene. Injury or death may follow actual capabilities and circumstances; the suggestion itself does not determine a victim or guarantee a fatal outcome." },
    { id: "crime-betrayal", category: "crime", title: "A consequential betrayal", minViolence: 2, minIntensity: 2, direction: "An established conflict of loyalty, fear, revenge or self-interest can motivate a harmful betrayal. Respect character history and what the person could know; do not turn a loyal character treacherous merely to supply a twist. Consequences may be serious within the selected violence settings." },
    { id: "crime-witnesses", category: "crime", title: "Witnesses respond to wrongdoing", minViolence: 1, minIntensity: 1, direction: "People who can actually witness established wrongdoing may flee, intervene, seek help, exploit it or contact relevant authorities according to their character. Neither universal indifference nor instant effective rescue is guaranteed." }
];

let settings           = { ...DEFAULTS };
let active             = null;
let currentScene        = { place: "", cast: [], focus: [], turn: 0 };
let skipFocus = false;
let saveQueue                = Promise.resolve();

function integer(value         , fallback        , min        , max        )         {
    return typeof value === "number" && Number.isFinite(value)
        ? Math.min(max, Math.max(min, Math.round(value))) : fallback;
}

function cleanSettings(value     )           {
    const raw = value && typeof value === "object" ? value : {};
    const output = { ...DEFAULTS };
    for (const key of ["paused", "realism", "gradualRomance", "adultThemes", "knowledgeBoundaries", "livingWorld", "events", "lethal", "environment", "social", "opportunity", "complication", "crime"]         ) {
        if (typeof raw[key] === "boolean") output[key] = raw[key];
    }
    output.chance = integer(raw.chance, DEFAULTS.chance, 0, 100);
    output.quietTurns = integer(raw.quietTurns, DEFAULTS.quietTurns, 0, 20);
    output.intensity = integer(raw.intensity, DEFAULTS.intensity, 0, 2);
    output.violence = integer(raw.violence, DEFAULTS.violence, 0, 3);
    output.initiative = integer(raw.initiative, DEFAULTS.initiative, 0, 3);
    output.sceneFocus = integer(raw.sceneFocus, DEFAULTS.sceneFocus, 2, 12);
    output.playerName = typeof raw.playerName === "string" ? raw.playerName.trim().slice(0, 160) : "";
    output.notes = typeof raw.notes === "string" ? raw.notes.slice(0, 4000) : "";
    output.knowledgeNotes = typeof raw.knowledgeNotes === "string" ? raw.knowledgeNotes.slice(0, 4000) : "";
    output.activityNotes = typeof raw.activityNotes === "string" ? raw.activityNotes.slice(0, 4000) : "";
    return output;
}

function cleanHistory(value     )               {
    return {
        turn: integer(value?.turn, 0, 0, 1000000000),
        quiet: integer(value?.quiet, 0, 0, 1000000000),
        recent: Array.isArray(value?.recent)
            ? value.recent.filter((id         ) => typeof id === "string" && CUES.some(cue => cue.id === id)).slice(-3) : [],
        lastCue: typeof value?.lastCue === "string" ? value.lastCue.slice(0, 200) : ""
    };
}

function sceneField(value         , limit        )         {
    return typeof value === "string" ? value.replace(/[\r\n|<>\[\]{}]/g, " ").trim().slice(0, limit) : "";
}

function actorKey(name        )         {
    return name.normalize("NFKC").toLowerCase();
}

function cleanScene(value     )        {
    const cast = new Map               ();
    for (const raw of Array.isArray(value?.cast) ? value.cast.slice(0, 24) : []) {
        const name = sceneField(raw?.name, 60);
        if (!name || NON_ACTOR_WORDS.has(actorKey(name))) continue;
        cast.set(actorKey(name), {
            name, present: raw.present === true,
            group: sceneField(raw.group, 48), activity: sceneField(raw.activity, 100),
            knowledge: Array.isArray(raw.knowledge)
                ? raw.knowledge.map((item         ) => sceneField(item, 140)).filter(Boolean).slice(-6) : []
        });
    }
    return {
        place: sceneField(value?.place, 80), cast: [...cast.values()],
        focus: Array.isArray(value?.focus) ? value.focus.map((name         ) => sceneField(name, 60)).filter(Boolean).slice(0, 2) : [],
        turn: integer(value?.turn, 0, 0, 1000000000)
    };
}

function readSceneReport(scene       , report        , prose        , trackKnowledge         )               {
    const end = report.indexOf(SCENE_END);
    if (end < 0) return null;
    const rows = report.slice(0, end).trim().split(/\r?\n/).map(line => line.split("|").map(field => field.trim()));
    const place = sceneField(rows.find(row => row[0] === "S" && row.length === 2)?.[1], 80) || scene.place;
    const changedPlace = !!scene.place && actorKey(place) !== actorKey(scene.place);
    const cast = new Map(scene.cast.map(actor => [
        actorKey(actor.name),
        { ...actor, present: changedPlace ? false : actor.present,
            group: changedPlace ? "" : actor.group, knowledge: [...actor.knowledge] }
    ]));
    let valid = false;
    for (const [kind, rawName, presence, group, activity, ...extra] of rows) {
        if (kind !== "A" || extra.length || activity === undefined || !["here", "away"].includes(presence)) continue;
        const name = sceneField(rawName, 60);
        const key = actorKey(name);
        if (!name || NON_ACTOR_WORDS.has(key) || !cast.has(key) && cast.size >= 24) continue;
        const old = cast.get(key);
        cast.set(key, {
            name: old?.name ?? name, present: presence === "here",
            group: presence === "here" ? sceneField(group, 48) : "",
            activity: sceneField(activity, 100) || old?.activity || "",
            knowledge: old?.knowledge ?? []
        });
        valid = true;
    }
    for (const [kind, rawName, rawSource, rawFact, evidence, ...extra] of rows) {
        if (!trackKnowledge || kind !== "K" || extra.length || !evidence || evidence.length < 10 || !prose.includes(evidence)) continue;
        const actor = cast.get(actorKey(sceneField(rawName, 60)));
        const source = sceneField(rawSource, 45);
        const fact = sceneField(rawFact, 90);
        const proof = actorKey(evidence);
        if (!actor || !source || !fact || !proof.includes(actorKey(actor.name)) || !proof.includes(actorKey(fact))) continue;
        const known = `${source}: ${fact}`;
        actor.knowledge = [...new Set([...actor.knowledge, known])].slice(-6);
        valid = true;
    }
    return valid ? { ...scene, place, cast: [...cast.values()] } : null;
}

function readSceneProse(scene       , prose        , config          )        {
    const recent = prose.slice(-12000);
    const cast = new Map(scene.cast.map(actor => [actorKey(actor.name), { ...actor, knowledge: [...actor.knowledge] }]));
    const player = new Set(config.playerName.split(/[,;]/).map(name => actorKey(name.trim())));
    const namePattern = "\\p{Lu}[\\p{Ll}\\p{M}'’’-]{1,24}";
    const actionPattern = "asks?|answers?|says?|tells?|whispers?|replies?|greets?|calls?|checks?|counts?|scans?|secures?|adjusts?|repairs?|sorts?|waits?|looks?|steps?|go(?:es)?|leaves?|returns?|moves?|walks?|nods?|holds?|takes?|picks?|brings?|knocks?|tests?|sets?|opens?|closes?|fetches?|carries";
    const actorAction = new RegExp(`(?:^|[^\\p{L}])(${namePattern})(?:\\s+and\\s+(${namePattern}))?\\s+(${actionPattern})\\b`, "gu");
    const neighbor = new RegExp(`^([^.!?]{0,48}?)\\b(?:to|beside|with)\\s+(${namePattern})(?=[^\\p{L}]|$)`, "u");
    const getActor = (name                    )                    => {
        if (!name) return;
        const key = actorKey(name);
        if (NON_ACTOR_WORDS.has(key) || player.has(key)) return;
        let actor = cast.get(key);
        if (!actor && cast.size < config.sceneFocus) {
            actor = { name, present: true, group: "", activity: "", knowledge: [] };
            cast.set(key, actor);
        }
        return actor;
    };
    for (const match of recent.matchAll(actorAction)) {
        const [, name, companion, action] = match;
        const after = recent.slice((match.index ?? 0) + match[0].length);
        const actor = getActor(name);
        if (!actor) continue;
        const leaves = /^leaves?$/.test(action) && /^\s*(?:(?:the|this)\s+(?:hall|room|scene|museum)\b|[.!?]|$)/i.test(after)
            || /^steps?$/.test(action) && /^\s+out(?:side)?\b/i.test(after);
        const enters = /^returns?$/.test(action);
        if (leaves) {
            actor.present = false;
            actor.group = "";
        } else if (enters) {
            actor.present = true;
        }
        const task = after.split(/[.!?;"“\n]/, 1)[0].split(/,|\b(?:and|while|but|beside|with|to)\b/, 1)[0].trim();
        if (!/^(?:tells?|whispers?|says?|answers?|replies?)$/.test(action)) {
            actor.activity = sceneField(`${action}${task ? ` ${task}` : ""}`, 100);
        }
        const other = getActor(companion || (actor.present ? neighbor.exec(after)?.[2] : undefined));
        if (other?.present && actor.present && actor !== other) {
            const group = sceneField([actor.name, other.name].sort().join(" + "), 48);
            actor.group = group;
            other.group = group;
        }
    }
    if (config.knowledgeBoundaries) {
        const explicit = new RegExp(`(${namePattern}) (?:tells?|whispers? to) (${namePattern})(?:, and only \\2,)?(?:\\s+the private code ([A-Z][A-Z ]{2,35})\\b|\\s*,?\\s*["“]([^"”\\n]{3,75})["”])`, "gu");
        for (const [, source, name, code, quote] of recent.matchAll(explicit)) {
            const recipient = cast.get(actorKey(name));
            if (!recipient || !cast.has(actorKey(source))) continue;
            const fact = sceneField(`heard from ${source}: ${code || quote}`, 140);
            recipient.knowledge = [...new Set([...recipient.knowledge, fact])].slice(-6);
        }
    }
    return { ...scene, cast: [...cast.values()] };
}

function selectFocus(scene       , config          , skip = false)           {
    const player = new Set(config.playerName.split(/[,;]/).map(name => actorKey(name.trim())));
    const present = scene.cast.filter(actor => actor.present && !player.has(actorKey(actor.name)));
    const pairs            = [];
    for (const [index, actor] of present.entries()) {
        for (const partner of present.slice(index + 1)) {
            if (actor.group && actor.group === partner.group) pairs.push([actor, partner]);
        }
    }
    if (!pairs.length) {
        for (let index = 0; index + 1 < present.length; index += 2) pairs.push(present.slice(index, index + 2));
    }
    let choices = pairs.filter(pair => pair.every(actor => !scene.focus.includes(actor.name)));
    if (!choices.length) choices = pairs.filter(pair => !pair.every(actor => scene.focus.includes(actor.name)));
    if (!choices.length) choices = pairs;
    return choices.length ? choices[(scene.turn + Number(skip)) % choices.length].map(actor => actor.name) : [];
}

function sceneGuidance(scene       , config          , focus          )         {
    const rows = scene.cast.map(actor =>
        `${actor.name} (${actor.present ? "present" : "away"})` +
        (actor.group ? ` · talking group: ${actor.group}` : "") +
        (actor.activity ? ` · activity: ${actor.activity}` : "") +
        (config.knowledgeBoundaries && actor.knowledge.length ? ` · this NPC learned: ${actor.knowledge.join("; ")}` : "")
    );
    return [
        "[GROUNDED_SCENE_STATE]",
        scene.place ? `Last tracked location: ${scene.place}. Check it against the recent story.` : "Infer the current location and cast from explicit recent evidence.",
        ...rows,
        ...(config.knowledgeBoundaries ? [
            "PRIORITY — PER-CHARACTER KNOWLEDGE: Before any line or decision, verify who directly saw, heard, was told, or credibly learned the needed fact. Keep group boundaries even when several groups share the same room. A private fact still belongs only to its actual witnesses and recipients; each named listener must have a supported information path.",
            "Treat private conversations, player thoughts, narrative and author notes as inaccessible to other NPCs. When evidence is missing, write an uninformed reaction, a question, an uncertain guess based on observable evidence, or an explicit on-page relay. Never invent a retroactive information path."
        ] : []),
        ...(config.realism || config.livingWorld ? [
            focus.length
                ? `If physically and narratively appropriate, give ${focus[0]} and ${focus[1]} one brief, concrete NPC-to-NPC exchange or shared task on their own initiative in this continuation. Use their existing goals or conversation topic. Keep other groups active in the background. Do not force the player's reply or reveal an inaudible exchange to the viewpoint.`
                : "If at least two established NPCs can interact here, have a small group initiate one brief exchange or task with each other. Use their existing context and allow other groups to continue in the background."
        ] : []),
        "Write story prose and dialogue only. Character records, group labels, and knowledge lists are private context. Never output a state report, metadata, tags, or rows after the narrative.",
        "[/GROUNDED_SCENE_STATE]"
    ].join("\n");
}

function playerHandoff()         {
    return [
        PLAYER_HANDOFF,
        "The user's latest input is the complete player turn. Resolve only the actions and dialogue the user explicitly supplied. Then write the NPCs' own actions and replies, and observable consequences.",
        "Leave the player character in their last established position unless the user moves them or an external event physically moves them. Do not add even a small voluntary action such as nodding, following, stepping back, looking away, or reaching for an object. Do not supply new player speech, thoughts, feelings, motives, or consent.",
        "End the narrative as soon as the player has a meaningful decision. An NPC can ask a question, make an offer, wait, or continue an independent task. Leave the player's response open.",
        "[/GROUNDED_PLAYER_HANDOFF]"
    ].join("\n");
}

function acousticBoundaryGuidance(prose        )         {
    const fullyIsolated = /\b(?:sound[ -]?proof(?:ed|ing)?|acoustically (?:sealed|isolated)|blocks? all sound|no sound can pass)\b/i.test(prose);
    if (!fullyIsolated) return "";
    return [
        ACOUSTIC_BOUNDARY,
        "The story establishes a fully sound-isolating boundary. Wherever that boundary is intact and closed, nobody on either side can hear anything coming from the other side through it.",
        "Zero sound crosses it: no words, voices, whispers, faint or muffled speech, murmur, music, footsteps, knocks from the far side or other audible cues. A person on the same side can still hear sounds on their own side. Do not give an outside listener awareness that anybody inside is speaking based on sound.",
        "A closed ordinary or merely sound-dampening barrier follows its own established properties. A fully soundproof door stays closed and fully isolating until the story explicitly changes that condition. Do not invent a gap, vibration, alternate sound path, opening, or relay to make the far side audible.",
        "If an earlier line implied that sound crossed the same intact soundproof barrier without an established exception, do not repeat or rely on that line. Base reactions only on supported information or on what the character can observe on their own side.",
        "[/GROUNDED_ACOUSTIC_BOUNDARY]"
    ].join("\n");
}

function omitOldBookkeeping(text        )         {
    const legacyActor = /^[ \t]*(?:A\|?|\|)[^\r\n|]{1,60}\|(?:here|away)\|[^\r\n|]{0,48}\|[^\r\n]*(?:\r?\n|$)/gm;
    const legacyRow = /^[ \t]*(?:K\|[^\r\n|]+\|[^\r\n|]+\|[^\r\n|]+\|[^\r\n]+|S\|[^\r\n|]+|\[\[\/?GROUNDED_STATE\]\])[ \t]*(?:\r?\n|$)/gm;
    const cleaned = text.replace(legacyActor, "").replace(legacyRow, "");
    return cleaned === text ? text : cleaned.replace(/([.!?])\|(?=\r?\n)/g, "$1");
}

function separateSceneReport(stream             , text        , final         )         {
    if (stream.collecting) {
        stream.report = (stream.report + text).slice(0, 6500);
        return "";
    }
    const combined = stream.tail + text;
    stream.tail = "";
    const start = SCENE_REPORT_STARTS.map(marker => ({ marker, index: combined.indexOf(marker) }))
        .filter(match => match.index >= 0).sort((a, b) => a.index - b.index)[0];
    if (start) {
        stream.collecting = true;
        const offset = start.index + (start.marker === SCENE_BEGIN ? SCENE_BEGIN.length : 1);
        stream.report = combined.slice(offset, offset + 6500);
        return combined.slice(0, start.index).trimEnd();
    }
    if (final) return combined;
    for (let length = Math.min(SCENE_BEGIN.length - 1, combined.length); length > 0; length--) {
        if (SCENE_REPORT_STARTS.some(marker => length < marker.length && combined.endsWith(marker.slice(0, length)))) {
            stream.tail = combined.slice(-length);
            return combined.slice(0, -length);
        }
    }
    return combined;
}

// A stable per-story seed and history-aware turn counter make retrying the
// same turn select the same suggestion. Viewing context never rolls anything.
function fraction(seed        , turn        , salt        )         {
    const text = `${seed}:${turn}:${salt}`;
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 0x7feb352d);
    hash ^= hash >>> 15;
    hash = Math.imul(hash, 0x846ca68b);
    return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

function selectCue(config          , state              , seed        )                  {
    if (!config.events || config.chance === 0 || state.quiet < config.quietTurns) return null;
    if (fraction(seed, state.turn, "chance") >= config.chance / 100) return null;
    const enabled = CUES.filter(cue => config[cue.category] &&
        config.violence >= (cue.minViolence || 0) &&
        config.intensity >= (cue.minIntensity || 0) &&
        (!cue.requiresDeath || config.lethal && config.violence >= 2));
    const fresh = enabled.filter(cue => !state.recent.includes(cue.id));
    const pool = fresh.length ? fresh : enabled;
    return pool.length ? pool[Math.floor(fraction(seed, state.turn, "event") * pool.length)] : null;
}

function violenceGuidance(config          )         {
    const levels = [
        "LOW VIOLENCE: Keep newly introduced conflict verbal, social or practical. Do not introduce a new physical attack or injury. Preserve violence or injuries already established in the story rather than retconning them.",
        "PHYSICAL CONFLICT: Slaps, fights, nonlethal assaults and limited injuries may occur when character and circumstances support them. Do not escalate newly introduced harm to severe mutilation or a fatal outcome.",
        "HARSH REALISM: Serious assaults, crime, severe injuries and lasting consequences are possible when credible motives, actions and circumstances justify them. An NPC's reaction need not be fair or deserved. Preserve each person's actual character rather than making everyone cruel.",
        "BRUTAL REALISM: Cruel or violent NPCs may act ruthlessly, exploit vulnerability, seriously injure others or pursue revenge when consistent with their motives and the world. Let violence have real physical, emotional and social consequences. Do not soften a credible threat merely because the player is involved, and do not manufacture brutality in every scene."
    ];
    const death = config.lethal && config.violence >= 2
        ? "LETHAL CONSEQUENCES ENABLED: Murder, lethal violence and death are possible for NPCs and the player character. Protagonist status grants no plot armor, guaranteed escape, last-second rescue or automatic recovery. Apply actual established skill, durability, power, timing and protection. A fatal outcome must follow credible actions or established circumstances, never the mere fact that a random suggestion was chosen. Leave room to react when timing allows, without freezing an already unavoidable consequence solely to protect the player."
        : "NEW LETHAL OUTCOMES DISABLED: Apply this nonlethal limit equally to NPCs and the player. Do not introduce a new death, murder or fatal outcome. Preserve deaths and their consequences already established in the story; do not resurrect anyone to satisfy this setting.";
    return levels[config.violence] + "\n\n" + death +
        "\n\nAFTERMATH: Carry forward injuries, losses, fear, grief, reputation, investigations and other credible consequences. Recovery, healing or renewed trust requires a cause supported by the world. Do not reset damage or relationships on the next turn. Respect the story's tone and existing boundaries.";
}

function knowledgeGuidance(config          )         {
    const rules = [
        "BUILT-IN KNOWLEDGE AND PRESENCE RULESET: Apply these rules automatically to every NPC in this continuation, including background characters, new arrivals, emotional reactions and event suggestions. They are requirements for narration, not an optional event or a request for the user to write notes. Establish each character's presence, available senses and legitimately learned information from the supplied story context. Optional author notes may clarify scene facts but cannot turn a private fact into shared knowledge without an actual information path.",
        "INDIVIDUAL NPC KNOWLEDGE — PREVENT METAGAMING: Before writing an NPC's words, thoughts or actions, distinguish what is true in the story from what this particular NPC has actually learned. Keep this reasoning internal. Story text, narrator knowledge, Author's Notes, Lorebook secrets and information given to the AI are not automatically shared character knowledge.",
        "PERCEPTION AND PRESENCE: A character may learn through their own plausible sight, hearing and other established senses, prior experience, or a credible communication source. Respect their location, distance, line of sight, walls, noise, attention and comprehension. Being nearby is not proof they saw a concealed action or heard a whisper. If they were absent and had no functioning information channel, they do not know the event or private conversation occurred and cannot react to its contents.",
        "ACOUSTIC ISOLATION: A closed, intact soundproof barrier transmits no audible sound. Preserve this distinction from an ordinary closed door or a barrier that only dampens sound. Keep auditory knowledge on the side where the sound occurred.",
        "PRIVATE INFORMATION: The player's unspoken thoughts, private memories, concealed plans and internal monologue are not audible dialogue or visible facts. Private inner music and a non-diegetic soundtrack are not sounds NPCs can hear. Do not let a character answer a thought, quote an unheard conversation, identify a hidden motive as certain, or remember a scene they did not witness.",
        "INFORMATION TRAVEL: A later arrival knows only what they can perceive now and what they already knew. They may ask what happened. New information can reach them through an actual witness, report, message, record or established channel, with plausible access and timing. Preserve who told whom, what was conveyed and whether the source could know it. Do not invent a retroactive spy, messenger, overheard exchange or instant rumor solely to justify leaked knowledge. An event elsewhere does not simultaneously inform all NPCs or cause instant off-scene retaliation.",
        "INFERENCE AND UNCERTAINTY: An NPC can draw plausible conclusions from evidence they personally have, and those conclusions can be incomplete or wrong. Keep observations, guesses, rumors and verified knowledge distinct. Seeing an injury may justify concern or suspicion, not certainty about its attacker, exact cause, private dialogue or intent. Plausible general world knowledge and legitimately learned earlier facts remain available; do not erase genuine knowledge merely to enforce ignorance. When a private fact has no established path to this NPC, treat it as unknown.",
        "SPECIAL SENSES: Telepathy, magical detection, remote viewing or other exceptional information access count only when already established in the world and applicable through actual use or an established passive function, range and conditions. Preserve what the ability can and cannot reveal. Do not invent an ability, an always-active surveillance effect, or mind-reading as an excuse for omniscience.",
        "MISSING OR AMBIGUOUS EVIDENCE: Absence from the latest paragraph does not itself prove a character left; use established arrivals, departures and the scene's continuity. If presence or an information path is not established, do not grant access to a private event merely because nobody explicitly denied it. Preserve legitimate earlier knowledge, but do not fill a missing fact with convenient omniscience. A person may ask, investigate, wait, search using known leads or remain unaware. Do not ask the player to maintain a presence or knowledge ledger before continuing."
    ];
    if (config.knowledgeNotes.trim()) rules.push(
        "AUTHOR-CONFIRMED PRESENCE AND KNOWLEDGE NOTES:\n" + config.knowledgeNotes.trim() +
        "\nApply each note only to its named character or source. Listing a secret here does not reveal it to every NPC."
    );
    return rules.join("\n\n");
}

function livingWorldGuidance(config          )         {
    const initiative = [
        "QUIET INITIATIVE: Maintain routines discreetly. Bring a new NPC action into the foreground only when already developing or clearly warranted; leave unhurried conversations room.",
        "NATURAL INITIATIVE: Allow occasional relevant NPC-initiated contact or action while preserving the current scene's pace and quiet intervals.",
        "ACTIVE INITIATIVE: NPCs can seek contact, start conversations, attend to duties and pursue their goals when opportunities are credible. Introduce at most one new foreground arrival or contact attempt per continuation unless established ongoing action requires more.",
        "BUSY INITIATIVE: Several people's duties and plans may progress and intersect. Surface only a manageable amount of foreground activity supported by the scene's timing; do not flood the scene or take over the player's turn."
    ][config.initiative];
    const rules = [
        "LIVING WORLD — INDEPENDENT NPC ACTIVITY: NPCs continue working, resting, meeting others, talking, making decisions and pursuing personal goals when the player is elsewhere. They are not frozen until addressed and their lives do not revolve around the protagonist. Let relevant activity progress coherently between continuations, without narrating every off-scene action.",
        "TIME AND CONTINUITY: Use elapsed time inside the story, not the number of AI responses, to determine progress. Respect locations, schedules, travel time, access, ongoing duties, injuries and unfinished plans. A few lines of dialogue do not permit a distant journey. Do not reset a person's task or position merely because they leave the viewpoint.",
        "CONTACT, SEARCHES AND ARRIVALS: A character may look for another character, ask after them, visit a plausible location, send a message or arrive for a reason of their own. Use the sought person's last location actually known to the searcher and actual leads, not the narrator's knowledge of a hidden destination. They may search the wrong place, wait, fail, abandon the search or learn more later. Noticing an absence does not reveal why or where someone went. NPCs may seek one another, not always the player.",
        "CONVERSATIONS AND INFORMATION: NPCs may initiate conversations with each other, disagree, coordinate or exchange information when contact is possible. Only actual participants or credible recipients learn what was conveyed. Preserve the knowledge boundaries and selected violence settings; do not invent a convenient off-screen conversation to explain knowledge that has already leaked.",
        "TASKS AND CONTACT STATUS: Carry forward who owns an unfinished task, where they can do it and what remains. Keep a search attempt distinct from a confirmed find and a sent message distinct from a delivered or read one. A failed search or unanswered message can remain open across continuations and should change only with credible elapsed time or new evidence.",
        "SURFACING ACTIVITY: Keep the established viewpoint and let background activity become noticeable through plausible arrivals, sounds, messages, encounters or later reports. Do not disclose unseen private conversations as if the viewpoint character heard them. Do not force an unrequested cutaway, time jump, teleportation or constant parade of visitors. Quiet moments and an unanswered contact attempt are valid outcomes.",
        initiative
    ];
    if (config.activityNotes.trim()) rules.push(
        "AUTHOR-CONFIRMED NPC PLANS AND ROUTINES:\n" + config.activityNotes.trim() +
        "\nApply a plan only to the relevant character. Other NPCs do not automatically know it; its progress depends on elapsed story time and actual opportunities."
    );
    return rules.join("\n\n");
}

function emotionalGuidance()         {
    return [
        "EMOTIONAL CONTINUITY: Preserve an NPC's established anger, nervousness, fear, hurt, grief, excitement or relief, including its cause, target and intensity. New feelings need a cause this particular person could experience or know about. A new continuation or the player's arrival does not reset everyone to calm, friendly and receptive. Do not invent distress in a peaceful scene merely to demonstrate this rule.",
        "EMOTION IN BEHAVIOR: Let feelings affect speech, patience, attention, decisions, willingness to help and ongoing tasks according to personality, self-control, relationships and circumstances. An angry reserved person may become terse, withdraw or set a firm limit; a more impulsive person may argue or act rashly within the violence settings. A nervous person may hesitate, prepare carefully, seek reassurance, avoid a risk or conceal their unease. These are possibilities, not mandatory gestures: do not make every angry person violent or every nervous person stammer, confess or become helpless.",
        "NUANCE AND RESTRAINT: Emotions can coexist. Someone may be angry yet care about another person, afraid yet carry out a duty, or outwardly polite while upset. Distinguish irritation, anger, fear, hatred, attraction and consent. Anger is not secret desire, and nervousness is not proof of guilt. Respect established temperament, professional restraint and genuine affection rather than flattening a person into one mood. Anger at one person does not automatically mean hostility toward everyone.",
        "CHANGE AND REPAIR: Let mood change through credible developments, elapsed story time, safety, clarification, rest, reassurance or meaningful repair. A compliment, gift, brief apology or one kind sentence does not automatically erase a serious grievance, fear, loss or broken trust. A resolved minor misunderstanding may ease quickly when that fits the person; do not force permanent resentment. A pause, distraction or controlled voice need not mean forgiveness. Do not repeat the same emotional display every paragraph; carry its practical consequences forward naturally.",
        "DURABLE CONSEQUENCES: Preserve who made or broke each established commitment, whom it affected and what changed in that specific relationship. Carry injuries, obligations, damaged trust and unresolved disputes through scene changes. One person forgiving another does not change what other people know or how they feel.",
        "EMOTIONS AND KNOWLEDGE: An NPC reacts emotionally only to what they perceive, believe or have credibly learned; beliefs may be mistaken. Feelings grant no mind-reading, certainty about deception or access to private off-scene events. Show another person's inner state only as the established viewpoint permits; visible signs support an inference, not perfect certainty. Do not assign feelings, thoughts, forgiveness or voluntary reactions to the player character."
    ].join("\n\n");
}

function intimacyGuidance(config          )         {
    if (!config.adultThemes) return "ADULT INTIMACY THEMES OFF: Keep newly introduced interaction nonsexual. Preserve established relationships and earlier events without inventing a new intimate encounter.";
    return "ADULT RELATIONSHIP THEMES: Attraction, flirting, sexual interest and consensual intimacy may be part of the story when the people involved are established adults, their preferences are compatible and the circumstances support it. Preserve existing partners, orientations, loyalties, personal boundaries and gradual relationship development. Being the protagonist, a gift, a favor or physical attractiveness does not create automatic interest or consent. If adulthood is uncertain, keep the interaction nonsexual.\n\n" +
        "CONSENT AND PLAYER AGENCY: Consent must be voluntary, informed, specific and ongoing. Respect disinterest, hesitation, refusal and withdrawal. Fear, pressure, intimidation, dependence, intoxication or silence do not establish consent. Do not assign attraction, arousal, consent, dialogue or voluntary intimate actions to the player character. NPCs may express interest or set boundaries and leave the player's response open.\n\n" +
        "DISCREET INTIMACY: Keep intimate scenes non-graphic, focusing on dialogue, affection, emotional stakes and relationship consequences. Use a fade to black for sexual activity when compatible with the player's choice and the established viewpoint. Do not skip the player's decision, force a time jump or interrupt urgent action to insert an intimate encounter. A higher violence setting never changes consent or these intimacy limits. Private intimacy remains known only to its participants or people with a credible information path.";
}

function buildGuidance(config          , cue                 )         {
    if (config.paused || !config.realism && !config.events && !config.knowledgeBoundaries && !config.livingWorld) return "";
    const parts = [MARKER,
        "NARRATIVE DIRECTION. Apply these instructions to the continuation without printing this block or its labels. Preserve the story's current language, viewpoint, established facts and genre."
    ];
    if (config.realism || config.events || config.livingWorld) parts.push(
        "PLAYER AGENCY: Only the player chooses their character's dialogue, voluntary actions, thoughts, emotions and consent. Describe NPC behavior and observable external consequences, leaving room for the player's choice where a response is possible. Control over voluntary choices does not grant immunity from involuntary injury, incapacitation or other permitted consequences. Do not invent the player's voluntary response to an NPC action."
    );
    if (config.playerName) parts.push(`Player-controlled character(s): ${config.playerName}.`);
    if (config.realism || config.livingWorld) parts.push(
        `GROUP SCENES: Use up to ${config.sceneFocus} established characters as the scene's focus when the cast warrants it. This is a pacing target. Preserve the actual cast and keep simple scenes small. In a larger group, let conversations divide into smaller clusters and keep the viewpoint on the immediate exchange. Give each foreground speaker a distinct voice, goal, relationships and access to information. Let others continue credible background tasks, react only to what they perceive, and exchange focus naturally without making everyone speak each turn.`
    );
    if (config.realism) parts.push(
        "INDEPENDENT PEOPLE: Each NPC has their own goals, duties, loyalties, boundaries, temperament and imperfect knowledge. Judge the player by observed actions, reputation and established relationships, never by protagonist status. Being the player grants no automatic priority, admiration, trust, rescue, forgiveness, protection or access.",
        "CHARACTER CONSISTENCY: Use the story and active Lorebook characterization. Preserve established partners, attractions, friendships, rivalries and obligations. Do not rewrite an NPC's personality or loyalties to accommodate the player. NPCs know only what they witnessed or could credibly learn. Let them initiate relevant actions for their own reasons.",
        "CHARACTER-DRIVEN REACTIONS: A believable NPC may agree, be kind, ignore a request, refuse, leave, argue, set a boundary or seek help. An insult, intrusion or threat can lead to anger, a warning, a slap or defensive action when that person's character, circumstances and stakes justify it. Cruel, impulsive or violent people can overreact, deceive, exploit or attack others within the selected violence settings. Do not force a slap or violence for every offense, turn everyone hostile, or use constant cruelty as a substitute for realism. Genuine generosity and cooperation remain possible.",
        "CONSEQUENCES: Let choices have credible social and practical effects. Apologies, gifts and persistence do not automatically undo a breach of trust. Respect an explicit refusal; repeated pressure is not a shortcut to affection. The player can be wrong or face a setback, and NPCs can disagree without being villains."
    );
    if (config.realism && config.gradualRomance) parts.push(
        "EARNED RELATIONSHIPS: An NPC, including a female NPC, does not become attracted, romantically attached, sexually interested or possessive merely because the player is present, polite, attractive, helpful or the main character. Courtesy, gratitude, curiosity, trust, attraction and love are different states. Let any new closeness develop through compatible preferences, mutual interest, credible interactions and time. Preserve an established love or partnership instead of restarting it; preserve disinterest when appropriate. A refusal remains a refusal, not concealed desire. Do not repeatedly narrate that someone is 'not in love'; show their actual behavior naturally."
    );
    if (config.realism) parts.push(emotionalGuidance());
    if (config.notes.trim()) parts.push("AUTHOR'S CHARACTER AND WORLD NOTES:\n" + config.notes.trim());
    if (config.knowledgeBoundaries) parts.push(knowledgeGuidance(config));
    if (config.livingWorld) parts.push(livingWorldGuidance(config));
    if (config.realism || config.events || config.livingWorld) parts.push(violenceGuidance(config), intimacyGuidance(config));
    if (config.events) parts.push(
        "EVENT DISCIPLINE: Maintain one continuous scene. Do not force a time jump, teleportation, an unearned famous-character encounter, a rescue or a romance. Any crime, injury or lethal outcome must obey the violence settings and arise from plausible conditions in this world. Randomness supplies possibilities, not arbitrary protagonist punishment. Respect ongoing urgent action, the location, available people, existing plot threads and the player's voluntary choices. Quiet moments may remain quiet."
    );
    if (cue) {
        const intensity = [
            "Keep it subtle and low-stakes: an observable detail or brief interruption, with no forced escalation.",
            "Use at most one modest scene development; leave established stakes and the player's options intact.",
            "A serious development is permitted if the world's conditions and the selected violence settings support it. Threats, crime, lasting harm or lethal risk require credible causes; do not declare an irreversible outcome merely to fulfill the suggestion."
        ][config.intensity];
        parts.push("OPTIONAL EVENT SUGGESTION FOR THIS CONTINUATION ONLY: " + cue.direction + " " + intensity +
            " Use it only if it fits the current scene naturally; otherwise omit it. Do not announce an event roll, force the outcome or decide the player's reaction. Do not repeat an already ongoing occurrence as a new one.");
        if (config.knowledgeBoundaries) parts.push("For this suggestion too, only actual witnesses or characters with a credible information path can learn or react to its details. Other characters remain unaware until information actually reaches them.");
    }
    if (config.knowledgeBoundaries) parts.push(
        "KNOWLEDGE CONSISTENCY CHECK: Before delivering the continuation, check any NPC reaction, arrival, search, accusation or quoted information against that person's established presence, perception and actual sources. If a private fact has no supported path to them, remove the informed reaction or keep their response uncertain and limited to available evidence. Do not invent a prior witness, message, supernatural sense or off-screen conversation to repair a leak. Apply this check to all the rules and suggestions above, even with empty author notes. Do not print this check or a knowledge ledger in the story."
    );
    parts.push("[/GROUNDED_DIRECTOR_V1]");
    return parts.join("\n\n");
}

function errorText(error     )         { return String(error?.message || error || "Unknown error"); }

async function showStatus(text        )                {
    try { await api.v1.tempStorage.set("grounded.status", text); }
    catch (error) { api.v1.log("[Grounded] " + errorText(error)); }
}

async function showSettings()                {
    await api.v1.tempStorage.set("grounded.enabled", settings.paused ? "Paused" : "Active");
    const intensity = ["Subtle", "Normal", "Serious"][settings.intensity];
    const violence = ["Low", "Physical", "Harsh", "Brutal"][settings.violence];
    const summary = settings.events
        ? `Random events: ${settings.chance}% chance after ${settings.quietTurns} quiet responses · ${intensity}`
        : "Random events: off";
    await api.v1.tempStorage.set("grounded.event-settings", summary);
    await api.v1.tempStorage.set("grounded.violence-settings", `${violence} violence · New lethal outcomes: ${settings.lethal && settings.violence >= 2 ? "allowed" : "off"}`);
}

async function showScene(scene       , focus = scene.focus)                {
    const present = scene.cast.filter(actor => actor.present);
    await api.v1.tempStorage.set("grounded.scene-heading",
        scene.cast.length ? `${scene.place || "Current scene"} · ${present.length} present` : "No tracked scene yet.");
    const lines = scene.cast.map(actor =>
        `${actor.name} · ${actor.present ? "present" : "away"}` +
        (actor.group ? ` · ${actor.group}` : "") + (actor.activity ? ` · ${actor.activity}` : "")
    );
    await api.v1.tempStorage.set("grounded.scene-cast", lines.join("\n") || "Grounded will check the cast after a normal continuation.");
    const facts = scene.cast.filter(actor => actor.knowledge.length)
        .map(actor => `${actor.name}: ${actor.knowledge.join("; ")}`);
    await api.v1.tempStorage.set("grounded.scene-knowledge", facts.join("\n") || "No directly evidenced facts tracked yet.");
    await api.v1.tempStorage.set("grounded.scene-focus", focus.length ? `NPC focus: ${focus.join(" ↔ ")}` : "NPC focus: inferred from the current scene.");
}

function saveSettings(patch                   , redraw = false)                {
    settings = cleanSettings({ ...settings, ...patch });
    const snapshot = { ...settings };
    saveQueue = saveQueue.then(async () => {
        await api.v1.storyStorage.set(SETTINGS_KEY, snapshot);
        await showSettings();
        if (redraw && api.v1.ui.updateParts) {
            // Refresh only the affected mounted controls. Replacing the script
            // panel itself closes the active panel in some NovelAI clients.
            const parts = Object.keys(patch).map(key => ({
                id: `grounded.${key}.value`, initialValue: snapshot[key                  ]
            }));
            try { await api.v1.ui.updateParts(parts); }
            catch (error) { api.v1.log("[Grounded] Preset applied; control refresh unavailable: " + errorText(error)); }
        }
    }).catch(async error => {
        api.v1.log("[Grounded] Settings could not be saved: " + errorText(error));
        await showStatus("Settings could not be saved. Try changing the setting again.");
    });
    return saveQueue;
}

function checkbox(key                , label        )      {
    return {
        type: "checkboxInput", id: `grounded.${key}.value`,
        label, initialValue: !!settings[key],
        onChange: (value         ) => saveSettings({ [key]: value })
    };
}

function preset(text        , chance        , quietTurns        )      {
    return { type: "button", text, disabledWhileCallbackRunning: true,
        callback: () => saveSettings({ events: true, chance, quietTurns }, true) };
}

function slider(key                                                                                  , label        , min        , max        , suffix = "")      {
    return {
        type: "sliderInput", id: `grounded.${key}.value`, label,
        initialValue: settings[key], min, max, step: 1, preventDecimal: true, suffix,
        onChange: (value        ) => saveSettings({ [key]: value })
    };
}

function panelExtension()      {
    return { type: "scriptPanel", id: PANEL, name: "Grounded", content: panelContent() };
}

function panelContent()        {
    return [
        { type: "text", text: `Grounded ${VERSION} · NPC Behavior & Events` },
        { type: "text", text: "{{temp:grounded.enabled}}" },
        { type: "text", text: "{{temp:grounded.status}}" },
        checkbox("paused", "Pause Grounded for this story"),
        { type: "collapsibleSection", title: "Scene tracker", initialCollapsed: false, content: [
            { type: "text", text: "{{temp:grounded.scene-heading}}" },
            { type: "text", text: "{{temp:grounded.scene-focus}}" },
            { type: "text", text: "{{temp:grounded.scene-cast}}", style: { whiteSpace: "pre-wrap" } },
            { type: "button", text: "Change next NPC focus", callback: async () => {
                skipFocus = !skipFocus;
                await showScene(currentScene, selectFocus(currentScene, settings, skipFocus));
            } },
            { type: "collapsibleSection", title: "Who knows what", initialCollapsed: true, content: [
                { type: "text", text: "{{temp:grounded.scene-knowledge}}", style: { whiteSpace: "pre-wrap" } }
            ] }
        ] },
        slider("sceneFocus", "Character focus in group scenes", 2, 12),
        { type: "text", text: "World profiles adjust NPC initiative and random-event pacing." },
        { type: "row", wrap: true, content: WORLD_PROFILES.map(({ label, ...profile }) => ({
            type: "button", text: label, disabledWhileCallbackRunning: true,
            callback: () => saveSettings({ livingWorld: true, events: true, ...profile }, true)
        })) },
        { type: "collapsibleSection", title: "Detailed settings", initialCollapsed: true, content: [
        checkbox("realism", "Realistic NPC behavior"),
        checkbox("gradualRomance", "Gradual relationships · no instant romance"),
        checkbox("adultThemes", "Adult themes · consensual intimacy"),
        { type: "text", text: "Adult attraction, flirting and consensual intimacy can develop naturally. Intimate scenes stay discreet; established relationships and personal boundaries still apply." },
        { type: "text", text: "Realistic behavior also preserves NPC moods: anger, nerves, fear and hurt affect reactions, and change when the person and situation support it." },
        checkbox("knowledgeBoundaries", "Prevent metagaming · automatic knowledge rules"),
        { type: "text", text: "Built-in rules apply on every continuation. You do not need to fill in knowledge, presence or character notes." },
        checkbox("livingWorld", "Living world · independent NPC activity"),
        { type: "collapsibleSection", title: "Living world & NPC initiative", initialCollapsed: true, content: [
            slider("initiative", "Initiative: 0 quiet · 1 natural · 2 active · 3 busy", 0, 3),
            { type: "text", text: "NPCs can pursue their own tasks, seek each other, talk, send messages and arrive when the story's timing and their knowledge allow it. This works independently of random event rolls." },
            { type: "multilineTextInput", id: "grounded.activityNotes.value",
                label: "Optional NPC goals, locations and routines",
                placeholder: "Rhea is finishing an order at the workshop. Ivo plans to visit her after lunch; he does not know the private conversation.",
                initialValue: settings.activityNotes, style: { minHeight: "130px" },
                onChange: (value        ) => saveSettings({ activityNotes: value }) },
            { type: "text", text: "Background activity unfolds in the next generated continuation. These optional notes are maintained by you, not an automatic schedule ledger." }
        ] },
        { type: "text", text: "{{temp:grounded.violence-settings}}" },
        { type: "collapsibleSection", title: "Violence & consequences", initialCollapsed: true, content: [
            { type: "row", wrap: true, content: [
                { type: "button", text: "Harsh realism", disabledWhileCallbackRunning: true,
                    callback: () => saveSettings({ violence: 2, lethal: true, crime: true, intensity: 2 }, true) },
                { type: "button", text: "Brutal realism", disabledWhileCallbackRunning: true,
                    callback: () => saveSettings({ violence: 3, lethal: true, crime: true, intensity: 2 }, true) }
            ] },
            slider("violence", "Violence: 0 low · 1 physical · 2 harsh · 3 brutal", 0, 3),
            checkbox("lethal", "Allow death & lethal consequences"),
            { type: "text", text: "Lethal outcomes require violence level 2 or 3 and apply to NPCs and the player alike. Character motives and established circumstances determine the consequences." }
        ] },
        checkbox("events", "Random events"),
        { type: "text", text: "{{temp:grounded.event-settings}}" },
        { type: "row", wrap: true, content: [preset("Rare", 15, 6), preset("Medium", 30, 3), preset("Frequent", 55, 1)] },
        { type: "collapsibleSection", title: "Adjust random events", initialCollapsed: true, content: [
            slider("chance", "Event chance after the quiet interval", 0, 100, "%"),
            slider("quietTurns", "Quiet responses between event suggestions", 0, 20),
            slider("intensity", "Event stakes: 0 subtle · 1 normal · 2 serious", 0, 2),
            checkbox("environment", "Environment & everyday details"),
            checkbox("social", "Social encounters & interruptions"),
            checkbox("opportunity", "Opportunities"),
            checkbox("complication", "Complications"),
            checkbox("crime", "Crime, violence & dangerous encounters"),
            { type: "text", text: "The model may omit a suggestion that does not fit. Only completed responses advance the interval. Previewing context does not roll events." }
        ] },
        { type: "collapsibleSection", title: "Built-in knowledge & presence rules", initialCollapsed: true, content: [
            { type: "text", text: "Automatic rules, enabled by Prevent metagaming. No manual setup or notes are required." },
            { type: "text", text: "1. Each NPC knows only what they plausibly perceived, already knew or actually learned from a credible source." },
            { type: "text", text: "2. Location, distance, walls, noise and attention limit perception. Being absent means no access without an established information channel." },
            { type: "text", text: "3. Private thoughts, hidden plans, narrator knowledge, Lorebook secrets and internal music are not public information." },
            { type: "text", text: "4. Arriving later does not reveal an earlier conversation. Reports and messages need a source, access and plausible timing." },
            { type: "text", text: "5. Guesses and rumors stay uncertain. NPCs search using actual leads and cannot locate someone from the narrator's knowledge." },
            { type: "text", text: "6. Special senses must already exist and work within their established limits. No invented spies, mind-reading or retroactive messages to explain leaked knowledge." },
            { type: "text", text: "7. These limits also apply to anger, fear, off-screen activity and random events. Missing evidence does not grant secret knowledge." }
        ] },
        { type: "collapsibleSection", title: "Character & world notes", initialCollapsed: true, content: [
            { type: "textInput", id: "grounded.playerName.value",
                label: "Player-controlled character name(s) · optional", initialValue: settings.playerName,
                onChange: (value        ) => saveSettings({ playerName: value }) },
            { type: "multilineTextInput", id: "grounded.notes.value", label: "Established traits, relationships, boundaries and current NPC moods",
                placeholder: "Mara is married and reserved. She is still angry with Ivo about his broken promise, but remains polite with customers.",
                initialValue: settings.notes, style: { minHeight: "130px" },
                onChange: (value        ) => saveSettings({ notes: value }) },
            { type: "multilineTextInput", id: "grounded.knowledgeNotes.value",
                label: "Optional correction for a specific scene · usually leave blank",
                placeholder: "Only if a scene needs clarification: Ivo heard the conversation; Rhea was elsewhere and has not been told.",
                initialValue: settings.knowledgeNotes, style: { minHeight: "100px" },
                onChange: (value        ) => saveSettings({ knowledgeNotes: value }) },
            { type: "text", text: "All notes here are optional. Built-in rules already work with empty fields. Notes are saved separately for this story; story and Lorebook facts remain the source of characterization." }
        ] },
        { type: "collapsibleSection", title: "Last event suggestion", initialCollapsed: true,
            content: [{ type: "text", text: "{{temp:grounded.last-cue}}" }] }
        ] }
    ];
}

try {
    settings = cleanSettings(await api.v1.storyStorage.get(SETTINGS_KEY));
    const state = cleanHistory(await api.v1.historyStorage.get(HISTORY_KEY));
    currentScene = cleanScene(await api.v1.historyStorage.get(SCENE_KEY));
    await api.v1.tempStorage.set("grounded.last-cue", state.lastCue || "No event suggestion yet.");
    await showStatus("Ready. Settings are saved for this story.");
} catch (error) {
    api.v1.log("[Grounded] Stored settings unavailable: " + errorText(error));
    settings = { ...DEFAULTS, events: false };
    await showStatus("Storage is unavailable. Behavior guidance is active; random events are paused.");
}
await showSettings();
await showScene(currentScene);
await api.v1.ui.register([panelExtension()]);

api.v1.hooks.register("onGenerationRequested", async (params     ) => {
    // Leave edits, toolbox operations and other scripts' background generations alone.
    if (params.inlineGeneration || params.toolboxMode || params.scriptInitiated) return;
    active = null;
    await saveQueue;
    const config = { ...settings };
    if (config.paused || !config.realism && !config.events && !config.knowledgeBoundaries && !config.livingWorld) return;
    let state = cleanHistory(null);
    let cue                  = null;
    let scene               = null;
    try {
        state = cleanHistory(await api.v1.historyStorage.get(HISTORY_KEY));
        if (config.realism || config.livingWorld || config.knowledgeBoundaries) {
            scene = cleanScene(await api.v1.historyStorage.get(SCENE_KEY));
        }
        if (config.events) {
            let seed = await api.v1.storyStorage.get(SEED_KEY);
            if (typeof seed !== "number" || !Number.isFinite(seed)) {
                seed = api.v1.random.int(1, 2147483646);
                await api.v1.storyStorage.set(SEED_KEY, seed);
            }
            cue = selectCue(config, state, seed);
        }
    } catch (error) {
        config.events = false;
        await showStatus("Random events are paused because storage is unavailable.");
        api.v1.log("[Grounded] Event state unavailable: " + errorText(error));
    }
    const focus = scene && (config.realism || config.livingWorld) ? selectFocus(scene, config, skipFocus) : [];
    const guidance = buildGuidance(config, cue);
    active = { id: params.continuityId, settings: config, state, cue, scene, focus, guidance,
        stream: { tail: "", report: "", prose: "", collecting: false }, final: false, sawText: false, settled: false };
});

api.v1.hooks.register("onBeforeContextBuild", (params     ) => {
    if (params.inlineGeneration) return;
    // Context inspection is a side-effect-free behavior preview; never an event roll.
    const content = params.dryRun ? buildGuidance(settings, null)
        : active?.id === params.continuityId ? active.guidance : "";
    if (!content) return;
    const existing = params.systemPrompt?.active ? String(params.systemPrompt.content || "") : "";
    return { systemPrompt: { active: true, content: existing + (existing ? "\n\n" : "") + content } };
});

api.v1.hooks.register("onContextBuilt", (params     ) => {
    if (params.inlineGeneration || !Array.isArray(params.messages)) return;
    const content = params.dryRun ? buildGuidance(settings, null)
        : active?.id === params.continuityId ? active.guidance : "";
    if (!content) return;
    const guidanceAlreadyPresent = params.messages.some((message     ) =>
        message.role === "system" && String(message.content || "").includes(MARKER));
    const run = !params.dryRun && active?.id === params.continuityId ? active : null;
    const config = run?.settings ?? settings;
    const messages = params.messages.map((message     ) => ({
        ...message,
        content: run?.scene && message.role !== "system" && typeof message.content === "string"
            ? omitOldBookkeeping(message.content) : message.content
    }));
    const prose = messages.filter((message     ) => message.role !== "system" && typeof message.content === "string")
        .slice(-12).map((message     ) => message.content).join("\n").slice(-16000);
    let sceneHint = "";
    if (run?.scene) {
        if (!run.scene.place && run.scene.cast.length < run.settings.sceneFocus) {
            run.scene = readSceneProse(run.scene, prose, run.settings);
        }
        if (run.settings.realism || run.settings.livingWorld) run.focus = selectFocus(run.scene, run.settings, skipFocus);
        if (!params.messages.some((message     ) => message.role === "system" &&
            String(message.content || "").includes("[GROUNDED_SCENE_STATE]"))) {
            sceneHint = sceneGuidance(run.scene, run.settings, run.focus);
        }
    }
    const acousticAlreadyPresent = params.messages.some((message     ) =>
        message.role === "system" && String(message.content || "").includes(ACOUSTIC_BOUNDARY));
    const acousticHint = config.knowledgeBoundaries && !acousticAlreadyPresent ? acousticBoundaryGuidance(prose) : "";
    const handoffAlreadyPresent = params.messages.some((message     ) =>
        message.role === "system" && String(message.content || "").includes(PLAYER_HANDOFF));
    const handoff = !handoffAlreadyPresent && (config.realism || config.events || config.livingWorld)
        ? playerHandoff() : "";
    const addition = [guidanceAlreadyPresent ? "" : content, sceneHint, acousticHint, handoff].filter(Boolean).join("\n\n");
    if (!addition) {
        if (messages.some((message     , index        ) => message.content !== params.messages[index].content)) return { messages };
        return;
    }
    const system = messages.find((message     ) => message.role === "system");
    if (system) system.content = String(system.content || "") + "\n\n" + addition;
    else messages.unshift({ role: "system", content: addition });
    return { messages };
});

api.v1.hooks.register("onResponse", (params     ) => {
    if (!active || active.id !== params.continuityId || active.settled) return;
    const chunks = Array.isArray(params.text) ? params.text : [params.text];
    const text = chunks.filter((chunk         ) => typeof chunk === "string").join("");
    const prose = active.scene ? omitOldBookkeeping(separateSceneReport(active.stream, text, params.final === true)) : text;
    active.stream.prose = (active.stream.prose + prose).slice(-20000);
    active.sawText ||= !!prose.trim();
    if (params.final) active.final = true;
    if (prose !== text) return { text: prose ? [prose] : [] };
});

api.v1.hooks.register("onGenerationEnd", async (params     ) => {
    const run = active;
    if (!run || run.id !== params.continuityId || run.settled) return;
    run.settled = true;
    active = null;
    if (!run.final || !run.sawText) {
        await showStatus("No completed response detected; the event interval was not advanced.");
        return;
    }
    if (run.scene) {
        const updated = readSceneReport(run.scene, run.stream.report, run.stream.prose, run.settings.knowledgeBoundaries);
        const fallback = updated ?? readSceneProse(run.scene, run.stream.prose, run.settings);
        const scene = { ...fallback, focus: run.focus, turn: run.scene.turn + 1 };
        try {
            await api.v1.historyStorage.set(SCENE_KEY, scene);
            currentScene = scene;
            skipFocus = false;
            await showScene(scene);
            await showStatus(updated ? "Scene state updated." : scene.cast.length
                ? "Scene state inferred from visible story text." : "No complete scene update received. Previous state kept.");
        } catch (error) {
            api.v1.log("[Grounded] Scene state unavailable: " + errorText(error));
        }
    }
    if (!run.settings.events) return;
    const state               = {
        turn: run.state.turn + 1,
        quiet: run.cue ? 0 : run.state.quiet + 1,
        recent: run.cue ? [...run.state.recent, run.cue.id].slice(-3) : [...run.state.recent],
        lastCue: run.cue?.title || run.state.lastCue
    };
    try {
        await api.v1.historyStorage.set(HISTORY_KEY, state);
        await api.v1.tempStorage.set("grounded.last-cue", state.lastCue || "No event suggestion yet.");
        if (run.cue) await showStatus("Event suggestion supplied. Its use depends on the scene.");
        else if (!run.scene) await showStatus("Behavior guidance active.");
    } catch (error) {
        api.v1.log("[Grounded] Event interval could not be saved: " + errorText(error));
        await showStatus("The response completed, but the event interval could not be saved.");
    }
});

api.v1.hooks.register("onHistoryNavigated", async () => {
    active = null;
    try {
        const state = cleanHistory(await api.v1.historyStorage.get(HISTORY_KEY));
        currentScene = cleanScene(await api.v1.historyStorage.get(SCENE_KEY));
        skipFocus = false;
        await showScene(currentScene);
        await api.v1.tempStorage.set("grounded.last-cue", state.lastCue || "No event suggestion yet.");
        await showStatus("Event interval follows the restored story history.");
    } catch (error) { api.v1.log("[Grounded] History refresh failed: " + errorText(error)); }
});

api.v1.log(`[Grounded ${VERSION}] Ready. Settings are story-specific.`);


// # PolyForm Noncommercial License 1.0.0
//
// <https://polyformproject.org/licenses/noncommercial/1.0.0>
//
// ## Acceptance
//
// In order to get any license under these terms, you must agree
// to them as both strict obligations and conditions to all
// your licenses.
// ## Copyright License
//
// The licensor grants you a copyright license for the
// software to do everything you might do with the software
// that would otherwise infringe the licensor's copyright
// in it for any permitted purpose.  However, you may
// only distribute the software according to [Distribution
// License](#distribution-license) and make changes or new works
// based on the software according to [Changes and New Works
// License](#changes-and-new-works-license).
// ## Distribution License
//
// The licensor grants you an additional copyright license
// to distribute copies of the software.  Your license
// to distribute covers distributing the software with
// changes and new works permitted by [Changes and New Works
// License](#changes-and-new-works-license).
// ## Notices
//
// You must ensure that anyone who gets a copy of any part of
// the software from you also gets a copy of these terms or the
// URL for them above, as well as copies of any plain-text lines
// beginning with `Required Notice:` that the licensor provided
// with the software.  For example:
//
// > Required Notice: Copyright Yoyodyne, Inc. (http://example.com)
// ## Changes and New Works License
//
// The licensor grants you an additional copyright license to
// make changes and new works based on the software for any
// permitted purpose.
//
// ## Patent License
//
// The licensor grants you a patent license for the software that
// covers patent claims the licensor can license, or becomes able
// to license, that you would infringe by using the software.
//
// ## Noncommercial Purposes
//
// Any noncommercial purpose is a permitted purpose.
// ## Personal Uses
//
// Personal use for research, experiment, and testing for
// the benefit of public knowledge, personal study, private
// entertainment, hobby projects, amateur pursuits, or religious
// observance, without any anticipated commercial application,
// is use for a permitted purpose.
// ## Noncommercial Organizations
//
// Use by any charitable organization, educational institution,
// public research organization, public safety or health
// organization, environmental protection organization,
// or government institution is use for a permitted purpose
// regardless of the source of funding or obligations resulting
// from the funding.
//
// ## Fair Use
//
// You may have "fair use" rights for the software under the
// law. These terms do not limit them.
// ## No Other Rights
//
// These terms do not allow you to sublicense or transfer any of
// your licenses to anyone else, or prevent the licensor from
// granting licenses to anyone else.  These terms do not imply
// any other licenses.
// ## Patent Defense
//
// If you make any written claim that the software infringes or
// contributes to infringement of any patent, your patent license
// for the software granted under these terms ends immediately. If
// your company makes such a claim, your patent license ends
// immediately for work on behalf of your company.
// ## Violations
//
// The first time you are notified in writing that you have
// violated any of these terms, or done anything with the software
// not covered by your licenses, your licenses can nonetheless
// continue if you come into full compliance with these terms,
// and take practical steps to correct past violations, within
// 32 days of receiving notice.  Otherwise, all your licenses
// end immediately.
// ## No Liability
//
// ***As far as the law allows, the software comes as is, without
// any warranty or condition, and the licensor will not be liable
// to you for any damages arising out of these terms or the use
// or nature of the software, under any kind of legal claim.***
// ## Definitions
//
// The **licensor** is the individual or entity offering these
// terms, and the **software** is the software the licensor makes
// available under these terms.
//
// **You** refers to the individual or entity agreeing to these
// terms.
// **Your company** is any legal entity, sole proprietorship,
// or other kind of organization that you work for, plus all
// organizations that have control over, are under the control of,
// or are under common control with that organization.  **Control**
// means ownership of substantially all the assets of an entity,
// or the power to direct its management and policies by vote,
// contract, or otherwise.  Control can be direct or indirect.
// **Your licenses** are all the licenses granted to you for the
// software under these terms.
//
// **Use** means anything you do with the software requiring one
// of your licenses.

// GROUNDED_FULL_SOURCE_END: 0.3.7-alpha
