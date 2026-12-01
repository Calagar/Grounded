// Grounded — NPC Behavior & Events
// Version: 0.5.0-alpha
// Author: Adam Sas
// Copyright (c) 2026 Adam Sas. All rights reserved.
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0

const VERSION = "0.5.0-alpha";
const PANEL = "grounded.panel";
const SETTINGS_KEY = "grounded.settings.v1";
const HISTORY_KEY = "grounded.history.v1";
const SEED_KEY = "grounded.seed.v1";
const MARKER = "[GROUNDED_DIRECTOR_V1]";
const SCENE_KEY = "grounded.scene.v1";
const CLOCK_KEY = "grounded.clock.v1";
const SCENE_BEGIN = "[[GROUNDED_STATE]]";
const SCENE_END = "[[/GROUNDED_STATE]]";
const RECENT_SCENE_CHARS = 12000;
const PLAYER_HANDOFF = "[GROUNDED_PLAYER_HANDOFF]";
const ACOUSTIC_BOUNDARY = "[GROUNDED_ACOUSTIC_BOUNDARY]";
const NON_ACTOR_WORDS = new Set([
    "you",
    "the",
    "she",
    "they",
    "he",
    "it",
    "we",
    "someone",
    "anyone",
    "nobody",
    "everyone",
    "one",
    "later",
    "then",
    "meanwhile",
    "neither",
    "either",
    "both",
    "other",
    "each",
    "another",
    "i",
    "his",
    "her",
    "their",
    "your",
    "this",
    "that",
    "here",
    "there",
    "no",
    "yes",
    "not",
    "none",
    "nothing",
    "something",
    "all",
    "some",
    "only",
    "festival",
    "museum",
    "hall",
    "street",
    "city",
    "morning",
    "evening",
    "night"
]);
const DEFAULTS = {
    paused: false,
    sceneFocus: 8,
    realism: true,
    gradualRomance: true,
    adultThemes: true,
    knowledgeBoundaries: true,
    livingWorld: true,
    initiative: 2,
    events: true,
    chance: 30,
    quietTurns: 3,
    intensity: 2,
    violence: 2,
    lethal: true,
    environment: true,
    social: true,
    opportunity: true,
    complication: true,
    crime: true,
    playerName: "",
    notes: "",
    knowledgeNotes: "",
    activityNotes: "",
    npcLorebook: false,
    poiTracking: false,
    poiLorebook: false
};
const WORLD_PROFILES = [
    {
        label: "Quiet",
        initiative: 0,
        chance: 10,
        quietTurns: 6,
        intensity: 0
    },
    {
        label: "Balanced",
        initiative: 2,
        chance: 30,
        quietTurns: 3,
        intensity: 2
    },
    {
        label: "Active",
        initiative: 2,
        chance: 45,
        quietTurns: 2,
        intensity: 2
    },
    {
        label: "Busy",
        initiative: 3,
        chance: 60,
        quietTurns: 1,
        intensity: 2
    }
];
const CUES = [
    {
        id: "ambient",
        category: "environment",
        title: "A small change nearby",
        direction: "An ordinary sound, movement or change in the surroundings briefly becomes noticeable. Match the established location and conditions."
    },
    {
        id: "routine",
        category: "environment",
        title: "Life carries on",
        direction: "An established routine continues or changes nearby, independently of the player. Use existing local activity rather than a convenient plot device."
    },
    {
        id: "conditions",
        category: "environment",
        title: "Changing conditions",
        direction: "Introduce one small, plausible change in light, air, noise or foot traffic. Respect indoors/outdoors, weather and elapsed time; no sudden storm or time jump."
    },
    {
        id: "practical",
        category: "environment",
        title: "An everyday detail",
        direction: "An already plausible object or practical detail needs a little attention. Avoid damage, danger or invented possessions unless established by the scene."
    },
    {
        id: "shift-change",
        category: "environment",
        title: "A shift changes over",
        direction: "If the location has an established routine, its workers or attendants hand off a task and mention any unfinished work."
    },
    {
        id: "soundscape",
        category: "environment",
        title: "The soundscape shifts",
        direction: "Nearby activity briefly changes what can be heard, without revealing a private conversation or introducing danger."
    },
    {
        id: "closing-time",
        category: "environment",
        title: "A place is winding down",
        direction: "If enough story time has passed, an established venue begins winding down and the people still there decide what to finish."
    },
    {
        id: "own-task",
        category: "social",
        title: "Someone has their own plans",
        direction: "A present NPC turns some attention to their own task or obligation. Their life continues independently of the player without implying hostility."
    },
    {
        id: "interruption",
        category: "social",
        title: "A plausible interruption",
        direction: "A present or credibly nearby person briefly interrupts for their own ordinary reason. Do not summon a famous character or a stranger into a private location."
    },
    {
        id: "clarification",
        category: "social",
        title: "A point needs clarification",
        direction: "An NPC naturally asks about or clarifies something actually said or done in this scene. No invented misunderstanding, accusation or automatic suspicion."
    },
    {
        id: "boundary",
        category: "social",
        title: "An independent preference",
        direction: "A present NPC expresses a relevant preference, limit or different opinion rooted in their established personality. Agreement and polite refusal are both possible; do not fabricate an offense."
    },
    {
        id: "side-exchange",
        category: "social",
        title: "A smaller conversation",
        direction: "Two nearby NPCs briefly pursue their own topic. Only the people within perceptual reach can follow it."
    },
    {
        id: "reply-arrives",
        category: "social",
        title: "A reply arrives",
        direction: "An earlier request or message receives a plausible reply if the sender had time and access. Limit the reply to what its source could know."
    },
    {
        id: "check-in",
        category: "social",
        title: "Someone checks in",
        direction: "An NPC follows up on another person's established obligation or concern, without presuming their location or private circumstances."
    },
    {
        id: "information",
        category: "opportunity",
        title: "A useful detail",
        direction: "An observable detail or credible information source offers a small lead relevant to the scene. Reveal only what that source could actually know."
    },
    {
        id: "offer",
        category: "opportunity",
        title: "A modest opportunity",
        direction: "A plausible optional chance to help, learn, trade or earn something appears with ordinary costs or obligations. No free rescue, guaranteed reward or automatic benefactor."
    },
    {
        id: "shared-interest",
        category: "opportunity",
        title: "A point of common ground",
        direction: "A genuine shared interest can become apparent through established details. This permits conversation, not instant trust, attraction or a new relationship."
    },
    {
        id: "progress",
        category: "opportunity",
        title: "An opening in the situation",
        direction: "A small, credible opening becomes available in an existing task or situation. Present the option and leave the player free to ignore it."
    },
    {
        id: "available-source",
        category: "opportunity",
        title: "A source is available",
        direction: "An established witness, record or contact becomes reachable. Access is an opportunity to ask or look, not automatic confirmation."
    },
    {
        id: "paired-work",
        category: "opportunity",
        title: "A chance to cooperate",
        direction: "Two people with compatible goals can share some work if circumstances allow. Preserve their independent reasons and willingness."
    },
    {
        id: "unexpected-window",
        category: "opportunity",
        title: "A short opening",
        direction: "A small amount of time or space becomes available during an established routine. Leave the choice to use it open."
    },
    {
        id: "delay",
        category: "complication",
        title: "A minor delay",
        direction: "An ordinary logistical delay or competing obligation complicates an existing plan. Keep the cause proportionate and unrelated to punishing the player."
    },
    {
        id: "tradeoff",
        category: "complication",
        title: "A realistic trade-off",
        direction: "A current choice has a plausible cost, limitation or competing interest. Show it without deciding the player's choice or retroactively changing established facts."
    },
    {
        id: "disagreement",
        category: "complication",
        title: "Conflicting interests",
        direction: "A genuine conflict between existing goals becomes visible. Let personalities and stakes determine the response; disagreement need not become aggression."
    },
    {
        id: "resource",
        category: "complication",
        title: "An everyday constraint",
        direction: "A credible limit on time, access, supplies or attention becomes relevant. Do not arbitrarily remove the player's established possessions, abilities or progress."
    },
    {
        id: "missed-contact",
        category: "complication",
        title: "A contact attempt misses",
        direction: "A plausible message or visit goes unanswered for an ordinary reason. Keep sender and recipient knowledge distinct."
    },
    {
        id: "stale-lead",
        category: "complication",
        title: "A lead has gone stale",
        direction: "An ongoing search reaches a place or person that was once a sensible lead, but supplies only credible partial information."
    },
    {
        id: "split-priorities",
        category: "complication",
        title: "Duties pull people apart",
        direction: "Existing obligations divide attention or split a group into smaller conversations or tasks. Maintain who stayed, left, or can still hear."
    },
    {
        id: "crime-threat",
        category: "crime",
        title: "A credible criminal threat",
        minViolence: 1,
        minIntensity: 1,
        direction: "A person with a plausible motive and opportunity may intimidate, extort or attempt a theft. Match the location, witnesses and world; do not invent universal hostility or target the player just because they are the protagonist."
    },
    {
        id: "crime-assault",
        category: "crime",
        title: "An assault or violent confrontation",
        minViolence: 1,
        minIntensity: 2,
        direction: "An existing or credibly present person's motives can lead to a physical attack or fight. Apply established abilities, injuries, timing and the violence settings. Do not ensure every attack misses or invent an automatic rescue; do not manufacture an attack without a credible cause."
    },
    {
        id: "crime-aftermath",
        category: "crime",
        title: "The aftermath of a crime",
        minViolence: 1,
        minIntensity: 1,
        direction: "Credible signs or consequences of a crime become relevant: an injured person, stolen property, frightened witnesses or disrupted local activity. Use only information and evidence this scene could reveal; keep harm within the violence settings."
    },
    {
        id: "crime-murder",
        category: "crime",
        title: "A murder comes to light",
        minViolence: 2,
        minIntensity: 2,
        requiresDeath: true,
        direction: "A plausible discovery, witness or report brings a murder into the current scene. Let the death have credible consequences. Do not invent who is guilty without evidence, force the player to investigate, or give NPCs knowledge they could not possess."
    },
    {
        id: "crime-lethal",
        category: "crime",
        title: "A potentially lethal conflict",
        minViolence: 2,
        minIntensity: 2,
        requiresDeath: true,
        direction: "A credible conflict may involve someone willing and able to use lethal violence, including murder. Establish motive and opportunity consistently with the scene. Injury or death may follow actual capabilities and circumstances; the suggestion itself does not determine a victim or guarantee a fatal outcome."
    },
    {
        id: "crime-betrayal",
        category: "crime",
        title: "A consequential betrayal",
        minViolence: 2,
        minIntensity: 2,
        direction: "An established conflict of loyalty, fear, revenge or self-interest can motivate a harmful betrayal. Respect character history and what the person could know; do not turn a loyal character treacherous merely to supply a twist. Consequences may be serious within the selected violence settings."
    },
    {
        id: "crime-witnesses",
        category: "crime",
        title: "Witnesses respond to wrongdoing",
        minViolence: 1,
        minIntensity: 1,
        direction: "People who can actually witness established wrongdoing may flee, intervene, seek help, exploit it or contact relevant authorities according to their character. Neither universal indifference nor instant effective rescue is guaranteed."
    }
];
let settings = {
    ...DEFAULTS
};
let active = null;
let currentScene = {
    place: "",
    cast: [],
    focus: [],
    turn: 0
};
let currentClock = {
    base: emptyStoryTime(),
    records: []
};
const clockDraft = {
    date: "",
    time: "",
    offset: "",
    zone: ""
};
let skipFocus = false;
let saveQueue = Promise.resolve();
function integer(value, fallback, min, max) {
    return typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback;
}
function cleanSettings(value) {
    const raw = value && typeof value === "object" ? value : {};
    const output = {
        ...DEFAULTS
    };
    for (const key of [
        "paused",
        "realism",
        "gradualRomance",
        "adultThemes",
        "knowledgeBoundaries",
        "livingWorld",
        "events",
        "lethal",
        "environment",
        "social",
        "opportunity",
        "complication",
        "crime",
        "npcLorebook",
        "poiTracking",
        "poiLorebook"
    ]){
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
function cleanHistory(value) {
    return {
        turn: integer(value?.turn, 0, 0, 1000000000),
        quiet: integer(value?.quiet, 0, 0, 1000000000),
        recent: Array.isArray(value?.recent) ? value.recent.filter((id)=>typeof id === "string" && CUES.some((cue)=>cue.id === id)).slice(-3) : [],
        lastCue: typeof value?.lastCue === "string" ? value.lastCue.slice(0, 200) : ""
    };
}
function sceneField(value, limit) {
    return typeof value === "string" ? value.replace(/[\r\n|<>\[\]{}]/g, " ").trim().slice(0, limit) : "";
}
function actorKey(name) {
    return name.normalize("NFKC").toLowerCase();
}
function playerKeys(config) {
    const names = config.playerName.split(/[,;]/).map((name)=>actorKey(name.trim())).filter(Boolean);
    return new Set(names.flatMap((name)=>[
            name,
            name.split(/\s+/)[0]
        ]));
}
function emptyStoryTime() {
    return {
        date: "",
        day: null,
        minute: null,
        offset: null,
        zone: "",
        elapsed: 0,
        period: "",
        calendarMonths: 0,
        lastTransition: ""
    };
}
function validStoryDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const stamp = Date.parse(value + "T00:00:00Z");
    return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0, 10) === value;
}
function cleanStoryTime(value) {
    return {
        date: typeof value?.date === "string" && validStoryDate(value.date) ? value.date : "",
        day: Number.isInteger(value?.day) && value.day >= 1 && value.day <= 1000000 ? value.day : null,
        minute: Number.isInteger(value?.minute) && value.minute >= 0 && value.minute < 1440 ? value.minute : null,
        offset: Number.isInteger(value?.offset) && Math.abs(value.offset) <= 840 ? value.offset : null,
        zone: sceneField(value?.zone, 60),
        elapsed: typeof value?.elapsed === "number" && Number.isFinite(value.elapsed) && value.elapsed >= 0 ? value.elapsed : 0,
        period: sceneField(value?.period, 30),
        calendarMonths: Number.isSafeInteger(value?.calendarMonths) && value.calendarMonths >= 0 && value.calendarMonths <= 120000 ? value.calendarMonths : 0,
        lastTransition: sceneField(value?.lastTransition, 160)
    };
}
function cleanClock(value) {
    const records = [];
    for (const row of Array.isArray(value?.records) ? value.records.slice(-40) : []){
        if (!Number.isSafeInteger(row?.id) || typeof row.text !== "string") continue;
        records.push({
            id: row.id,
            text: row.text.slice(-12000),
            before: cleanStoryTime(row.before),
            after: cleanStoryTime(row.after)
        });
    }
    return {
        base: cleanStoryTime(value?.base),
        records
    };
}
function advanceStoryTime(value, minutes) {
    const next = {
        ...value,
        elapsed: value.elapsed + minutes
    };
    if (value.minute === null) {
        if (value.day !== null && minutes % 1440 === 0) next.day = value.day + minutes / 1440;
        if (value.date && minutes % 1440 === 0) next.date = new Date(Date.parse(value.date + "T00:00:00Z") + minutes * 60000).toISOString().slice(0, 10);
        return {
            ...next,
            period: minutes ? "" : value.period
        };
    }
    const total = value.minute + minutes;
    next.minute = (total % 1440 + 1440) % 1440;
    next.period = "";
    if (value.day !== null) next.day = value.day + Math.floor(total / 1440);
    if (value.date) {
        const stamp = Date.parse(value.date + "T00:00:00Z") + Math.floor(total / 1440) * 86400000;
        next.date = new Date(stamp).toISOString().slice(0, 10);
    }
    return next;
}
function parseUtcOffset(value) {
    if (value === "Z") return 0;
    const match = /^(?:UTC|GMT)?([+-])(\d{1,2})(?::?(\d{2}))?$/i.exec(value.trim());
    if (!match) return null;
    const hours = Number(match[2]);
    const minutes = Number(match[3] || 0);
    if (hours > 14 || minutes > 59 || hours === 14 && minutes > 0) return null;
    return (match[1] === "-" ? -1 : 1) * (hours * 60 + minutes);
}
function advanceCalendarTime(value, months) {
    if (!value.date) return value.calendarMonths + months <= 120000 ? {
        ...value,
        day: null,
        calendarMonths: value.calendarMonths + months
    } : value;
    const [year, month, day] = value.date.split("-").map(Number);
    const target = new Date(Date.UTC(year, month - 1 + months, 1));
    if (year < 100) target.setUTCFullYear(year, month - 1 + months, 1);
    const lastDay = new Date(target.getTime());
    lastDay.setUTCMonth(lastDay.getUTCMonth() + 1, 0);
    target.setUTCDate(Math.min(day, lastDay.getUTCDate()));
    const date = target.toISOString().slice(0, 10);
    if (!validStoryDate(date)) return value;
    return advanceStoryTime(value, (target.getTime() - Date.parse(value.date + "T00:00:00Z")) / 60000);
}
function elapsedStoryTime(time) {
    const parts = [];
    if (time.calendarMonths) {
        const years = Math.floor(time.calendarMonths / 12);
        const months = time.calendarMonths % 12;
        if (years) parts.push(`${years} calendar year${years === 1 ? "" : "s"}`);
        if (months) parts.push(`${months} calendar month${months === 1 ? "" : "s"}`);
    }
    const days = Math.floor(time.elapsed / 1440);
    const hours = Math.floor(time.elapsed % 1440 / 60);
    const minutes = time.elapsed % 60;
    if (days) parts.push(`${days} day${days === 1 ? "" : "s"}`);
    if (hours) parts.push(`${hours} hour${hours === 1 ? "" : "s"}`);
    if (minutes || !parts.length) parts.push(`${minutes} minutes`);
    return "Explicit elapsed time: " + parts.join(" + ") + (time.calendarMonths ? " (calendar duration retained; exact days unknown)" : "");
}
function readTimeBlock(value, prose) {
    let next = {
        ...value
    };
    const numbers = {
        a: 1,
        an: 1,
        one: 1,
        two: 2,
        three: 3,
        four: 4,
        five: 5,
        six: 6,
        seven: 7,
        eight: 8,
        nine: 9,
        ten: 10,
        fifteen: 15,
        twenty: 20,
        thirty: 30,
        sixty: 60
    };
    const heading = /^\s*\[([^\]\n]{1,500})\]/.exec(prose)?.[1];
    const amountPattern = "(?:\\d+(?:\\.\\d+)?|half (?:a|an)|a|an|one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|sixty)";
    const durationPattern = `${amountPattern}\\s+(?:minutes?|hours?|days?|weeks?|months?|years?)`;
    const durationList = `${durationPattern}(?:\\s+(?:and\\s+)?${durationPattern}){0,3}`;
    const explicitSkip = heading && /^(?:time\s*(?:skip|jump)|elapsed)\s*:/i.test(heading);
    const narrative = heading ? prose.slice(prose.indexOf("]") + 1).trimStart() : prose.trimStart();
    if (heading && !explicitSkip && narrative) {
        return readTimeBlock(readTimeBlock(value, "[" + heading + "]"), narrative);
    }
    const directive = explicitSkip ? heading.replace(/^[^:]+:\s*/, "").trim() : "";
    const transition = new RegExp(`^(?:(${durationList})\\s+(?:later|pass(?:es|ed)?|(?:has|have|had) passed)\\b|after\\s+(${durationList})\\b|the next (morning|day|evening)\\b|a moment later\\b)`, "i").exec(narrative);
    const bareSkip = directive ? new RegExp(`^(${durationList})(?:\\s+later)?$`, "i").exec(directive)?.[1] : heading ? new RegExp(`^(${durationList})\\s+later$`, "i").exec(heading)?.[1] : undefined;
    const future = transition && /^\s*[,.:]?\s*(?:I|we|you|he|she|they)\s+(?:will|would|might|could|plan|hope|expect)\b/i.test(narrative.slice(transition[0].length));
    const duration = bareSkip || !future && (transition?.[1] || transition?.[2]);
    if (duration) {
        const steps = [];
        const token = new RegExp(`(${amountPattern})\\s+(minutes?|hours?|days?|weeks?|months?|years?)`, "gi");
        for (const match of duration.matchAll(token)){
            const text = match[1].toLowerCase();
            const number = Number(text);
            const amount = text.startsWith("half ") ? 0.5 : Number.isFinite(number) ? number : numbers[text];
            const unit = match[2].toLowerCase().replace(/s$/, "");
            steps.push({
                amount,
                unit
            });
        }
        const valid = steps.length && steps.every(({ amount, unit })=>Number.isFinite(amount) && amount >= 0 && amount <= 10000 && (!/^(?:year|month)$/.test(unit) || Number.isInteger(amount * (unit === "year" ? 12 : 1))));
        if (valid) {
            for (const { amount, unit } of steps){
                if (unit === "year" || unit === "month") {
                    const advanced = advanceCalendarTime(next, amount * (unit === "year" ? 12 : 1));
                    if (amount && advanced === next) return value;
                    next = advanced;
                } else next = advanceStoryTime(next, Math.round(amount * (({
                    minute: 1,
                    hour: 60,
                    day: 1440,
                    week: 10080
                })[unit] || 1)));
            }
            next.lastTransition = steps.map(({ amount, unit })=>`${amount} ${unit}${amount === 1 ? "" : "s"}`).join(" + ");
        }
    } else if (!future && transition?.[3]) {
        next = advanceStoryTime(next, 1440);
        next.minute = null;
        next.period = transition[3].toLowerCase();
        next.lastTransition = "the next " + next.period;
    }
    if (heading && !explicitSkip && !bareSkip) {
        const date = /\b\d{4}-\d{2}-\d{2}\b/.exec(heading)?.[0];
        const day = /\bDay\s+(\d{1,6})\b/i.exec(heading);
        const offsetText = /\b(?:UTC|GMT)[+-]\d{1,2}(?::?\d{2})?\b/i.exec(heading)?.[0];
        const time = /\b([01]?\d|2[0-3]):([0-5]\d)\s*(am|pm)?\b/i.exec(offsetText ? heading.replace(offsetText, "") : heading);
        const offset = offsetText ? parseUtcOffset(offsetText) : null;
        if (offset !== null && next.offset !== null && !time && !date) {
            const elapsed = next.elapsed;
            next = advanceStoryTime(next, offset - next.offset);
            next.elapsed = elapsed;
        }
        if (offset !== null) {
            next.offset = offset;
            next.zone = offsetText;
        }
        if (date && validStoryDate(date)) next.date = date;
        if (day && Number(day[1]) >= 1) next.day = Number(day[1]);
        if (time) {
            let hour = Number(time[1]);
            if (time[3] && (hour === 0 || hour > 12)) return next;
            if (time[3]) hour = hour % 12 + (time[3].toLowerCase() === "pm" ? 12 : 0);
            next.minute = hour * 60 + Number(time[2]);
            next.period = "";
        } else {
            const period = /\b(early morning|late morning|morning|afternoon|evening|midnight|noon|night)\b/i.exec(heading)?.[1];
            if (period) {
                next.period = period.toLowerCase();
                next.minute = null;
            }
        }
    }
    return next;
}
function readTimeEvidence(value, prose) {
    let next = {
        ...value
    };
    let quoted = false;
    for (const line of prose.split(/\r?\n/)){
        const beforeQuote = quoted;
        for (const character of line){
            if (character === '"' || character === "“" || character === "”") quoted = !quoted;
        }
        if (!beforeQuote && !/^\s*[>"“]/.test(line)) next = readTimeBlock(next, line);
    }
    return next;
}
function replayClock(clock, sections) {
    if (!sections.length) return clock;
    const first = clock.records.find((row)=>row.id === sections[0].sectionId);
    let time = first?.before ?? clock.records[clock.records.length - 1]?.after ?? clock.base;
    const base = {
        ...time
    };
    const records = [];
    for (const { sectionId, section } of sections){
        const text = section.text.slice(-12000);
        const cached = clock.records.find((row)=>row.id === sectionId && row.text === text && JSON.stringify(row.before) === JSON.stringify(time));
        const after = cached ? cached.after : readTimeEvidence(time, text);
        records.push({
            id: sectionId,
            text,
            before: {
                ...time
            },
            after: {
                ...after
            }
        });
        time = after;
    }
    return {
        base,
        records
    };
}
function storyClockTime(clock) {
    return clock.records[clock.records.length - 1]?.after ?? clock.base;
}
function formatStoryTime(time) {
    const hhmm = time.minute === null ? time.period || "Time unspecified" : String(Math.floor(time.minute / 60)).padStart(2, "0") + ":" + String(time.minute % 60).padStart(2, "0");
    const offset = time.offset === null ? "UTC offset unspecified" : "UTC" + (time.offset < 0 ? "-" : "+") + String(Math.floor(Math.abs(time.offset) / 60)).padStart(2, "0") + ":" + String(Math.abs(time.offset) % 60).padStart(2, "0");
    return [
        time.date || (time.day === null ? "Date unspecified" : "Day " + time.day),
        hhmm,
        time.zone,
        offset
    ].filter(Boolean).join(" · ");
}
async function scanStoryTime(clock) {
    try {
        const ids = await api.v1.document.sectionIds();
        if (!ids.length) return clock;
        if (!clock.records.length && ids.length > 40) {
            const earlier = await api.v1.document.scan(undefined, {
                to: ids[ids.length - 41]
            });
            let time = clock.base;
            for (const { section } of earlier){
                if (typeof section.text === "string") time = readTimeEvidence(time, section.text.slice(-12000));
            }
            clock = {
                base: time,
                records: []
            };
        }
        const rows = await api.v1.document.scan(undefined, {
            from: ids[Math.max(0, ids.length - 40)]
        });
        const replayed = replayClock(clock, rows);
        const records = replayed.records.slice(-40);
        return {
            base: records[0]?.before ?? replayed.base,
            records
        };
    } catch (error) {
        api.v1.log("[Grounded] Story time unavailable: " + errorText(error));
        return clock;
    }
}
async function showStoryTime(clock) {
    const time = storyClockTime(clock);
    await api.v1.tempStorage.set("grounded.story-time", formatStoryTime(time));
    await api.v1.tempStorage.set("grounded.elapsed-time", elapsedStoryTime(time));
    await api.v1.tempStorage.set("grounded.last-time-transition", time.lastTransition ? "Latest time transition: " + time.lastTransition : "No explicit time transition yet.");
}
async function refreshStoryClock(rebuild = false) {
    if (active) {
        await showStatus("Wait for the continuation to finish before changing the story clock.");
        return;
    }
    const clock = await scanStoryTime(rebuild ? {
        base: emptyStoryTime(),
        records: []
    } : currentClock);
    try {
        await api.v1.historyStorage.set(CLOCK_KEY, clock);
    } catch (error) {
        await showStatus("Could not save story time: " + errorText(error));
        return;
    }
    currentClock = clock;
    await showStoryTime(clock);
    await showStatus(rebuild ? "Story clock rebuilt from narrative text. Previous manual anchors were replaced." : "Story clock refreshed and saved.");
}
async function setStoryTime() {
    if (active) {
        await showStatus("Wait for the current continuation to finish before changing the story clock.");
        return;
    }
    const date = clockDraft.date.trim();
    const wall = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(clockDraft.time.trim());
    const offset = clockDraft.offset.trim() ? parseUtcOffset(clockDraft.offset) : null;
    if (date && !validStoryDate(date) || clockDraft.time.trim() && !wall || clockDraft.offset.trim() && offset === null) {
        await showStatus("Use date YYYY-MM-DD, time HH:mm and offset such as +02:00.");
        return;
    }
    const time = {
        ...emptyStoryTime(),
        date,
        day: null,
        minute: wall ? Number(wall[1]) * 60 + Number(wall[2]) : null,
        offset,
        zone: sceneField(clockDraft.zone, 60),
        elapsed: 0,
        period: ""
    };
    const observed = await scanStoryTime(currentClock);
    currentClock = {
        base: time,
        records: observed.records.map((row)=>({
                ...row,
                before: {
                    ...time
                },
                after: {
                    ...time
                }
            }))
    };
    await api.v1.historyStorage.set(CLOCK_KEY, currentClock);
    await showStoryTime(currentClock);
    await showStatus("Story time anchor saved for this point in history.");
}
function cleanScene(value) {
    const cast = new Map();
    for (const raw of Array.isArray(value?.cast) ? value.cast.slice(-256) : []){
        const name = sceneField(raw?.name, 60);
        if (!name || NON_ACTOR_WORDS.has(actorKey(name))) continue;
        cast.set(actorKey(name), {
            name,
            present: raw.present === true,
            group: sceneField(raw.group, 48),
            activity: sceneField(raw.activity, 100),
            knowledge: Array.isArray(raw.knowledge) ? raw.knowledge.map((item)=>sceneField(item, 140)).filter(Boolean).slice(-6) : []
        });
    }
    return {
        place: sceneField(value?.place, 80),
        cast: [
            ...cast.values()
        ],
        focus: Array.isArray(value?.focus) ? value.focus.map((name)=>sceneField(name, 60)).filter(Boolean).slice(0, 2) : [],
        turn: integer(value?.turn, 0, 0, 1000000000),
        skipBootstrap: value?.skipBootstrap === true
    };
}
function readSceneReport(scene, report, prose, trackKnowledge) {
    const end = report.indexOf(SCENE_END);
    if (end < 0) return null;
    const rows = report.slice(0, end).trim().split(/\r?\n/).map((line)=>line.split("|").map((field)=>field.trim()));
    const place = sceneField(rows.find((row)=>row[0] === "S" && row.length === 2)?.[1], 80) || scene.place;
    const changedPlace = !!scene.place && actorKey(place) !== actorKey(scene.place);
    const cast = new Map(scene.cast.map((actor)=>[
            actorKey(actor.name),
            {
                ...actor,
                present: changedPlace ? false : actor.present,
                group: changedPlace ? "" : actor.group,
                knowledge: [
                    ...actor.knowledge
                ]
            }
        ]));
    let valid = false;
    for (const [kind, rawName, presence, group, activity, ...extra] of rows){
        if (kind !== "A" || extra.length || activity === undefined || ![
            "here",
            "away"
        ].includes(presence)) continue;
        const name = sceneField(rawName, 60);
        const key = actorKey(name);
        if (!name || NON_ACTOR_WORDS.has(key) || !cast.has(key) && cast.size >= 24) continue;
        const old = cast.get(key);
        cast.set(key, {
            name: old?.name ?? name,
            present: presence === "here",
            group: presence === "here" ? sceneField(group, 48) : "",
            activity: sceneField(activity, 100) || old?.activity || "",
            knowledge: old?.knowledge ?? []
        });
        valid = true;
    }
    for (const [kind, rawName, rawSource, rawFact, evidence, ...extra] of rows){
        if (!trackKnowledge || kind !== "K" || extra.length || !evidence || evidence.length < 10 || !prose.includes(evidence)) continue;
        const actor = cast.get(actorKey(sceneField(rawName, 60)));
        const source = sceneField(rawSource, 45);
        const fact = sceneField(rawFact, 90);
        const proof = actorKey(evidence);
        if (!actor || !source || !fact || !proof.includes(actorKey(actor.name)) || !proof.includes(actorKey(fact))) continue;
        const known = `${source}: ${fact}`;
        actor.knowledge = [
            ...new Set([
                ...actor.knowledge,
                known
            ])
        ].slice(-6);
        valid = true;
    }
    return valid ? {
        ...scene,
        place,
        cast: [
            ...cast.values()
        ]
    } : null;
}
function readSceneProse(scene, prose, config) {
    const segments = prose.split(/(\[\s*(?:Location|Place|Scene)\s*:[^\]\n]{1,300}\])/gi);
    if (segments.length > 1) {
        let next = scene;
        for (const segment of segments){
            const heading = /^\[\s*(?:Location|Place|Scene)\s*:\s*([^\]|]+)/i.exec(segment);
            if (heading) {
                const place = sceneField(heading[1], 80);
                const changed = !!next.place && actorKey(next.place) !== actorKey(place);
                next = {
                    ...next,
                    place,
                    cast: next.cast.map((actor)=>changed ? {
                            ...actor,
                            present: false,
                            group: ""
                        } : actor)
                };
            } else if (segment.trim()) next = readSceneProse(next, segment, config);
        }
        return next;
    }
    const recent = prose.slice(-RECENT_SCENE_CHARS);
    const player = playerKeys(config);
    const places = new Set(scene.place.split(/\s*[,|]\s*/).filter(Boolean).map(actorKey));
    const cast = new Map(scene.cast.filter((actor)=>!player.has(actorKey(actor.name))).map((actor)=>[
            actorKey(actor.name),
            {
                ...actor,
                knowledge: [
                    ...actor.knowledge
                ]
            }
        ]));
    const word = "\\p{Lu}(?:[\\p{Ll}\\p{M}-]|['’](?!s\\b)){1,24}";
    const namePattern = word + "(?:\\s+" + word + "){0,2}";
    const actionPattern = [
        "(?:ask|answer|whisper|greet|call|check|count|scan|secure|adjust|repair|sort|wait|look|step|return|move|walk|pick|knock|test|open|close|fetch|approach|watch|turn|arrive|smile|pause|flinch|speak|stand|raise|lean)(?:s|es|ed|d)?",
        "said|says?|told|tells?|repl(?:ies|ied)|go(?:es)?|went|leaves?|left|nod(?:s|ded)?|holds?|held|takes?|took|brings?|brought|sets?|carr(?:ies|ied)|stepped|scanned|spoke|stood|sat|sits?|enter(?:s|ed)?|glares?|stares?|stared"
    ].join("|");
    const actorAction = new RegExp(`(?:^|[^\\p{L}])(${namePattern})(?:\\s+and\\s+(${namePattern}))?(?:,\\s*(?:however|meanwhile|too|instead),)?\\s+(${actionPattern})\\b`, "gu");
    const visibleReaction = new RegExp(`(?:^|[^\\p{L}])(${namePattern})['’]s\\s+((?:eyes|gaze|brow|expression|face|hands|shoulders|head|speech)\\s+[^.!?;"“\\n]{1,70})`, "gu");
    const neighbor = new RegExp(`^([^.!?]{0,48}?)\\b(?:to|beside|with)\\s+(${namePattern})(?=[^\\p{L}]|$)`, "u");
    const getActor = (name)=>{
        if (!name) return;
        const key = actorKey(name);
        if (NON_ACTOR_WORDS.has(key) || NON_ACTOR_WORDS.has(key.split(/\s+/)[0]) || player.has(key) || places.has(key)) return;
        let actor = cast.get(key);
        if (!actor && cast.size < 256) {
            actor = {
                name,
                present: true,
                group: "",
                activity: "",
                knowledge: []
            };
            cast.set(key, actor);
        }
        if (actor) {
            cast.delete(key);
            cast.set(key, actor);
        }
        return actor;
    };
    for (const match of recent.matchAll(actorAction)){
        const [, name, companion, action] = match;
        const after = recent.slice((match.index ?? 0) + match[0].length);
        const actor = getActor(name);
        if (!actor) continue;
        const leaves = /^(?:leaves?|left)$/.test(action) && /^\s*(?:(?:the|this)\s+(?:hall|room|scene|museum)\b|[.!?]|$)/i.test(after) || /^(?:steps?|stepped)$/.test(action) && /^\s+out(?:side)?\b/i.test(after);
        if (leaves) {
            actor.present = false;
            actor.group = "";
        } else {
            actor.present = true;
        }
        const task = after.split(/[.!?;"“\n]/, 1)[0].split(/,|\b(?:and|while|but|beside|with|to)\b/, 1)[0].trim();
        if (!/^(?:tells?|told|whispers?|whispered|says?|said|answers?|answered|repl(?:ies|ied))$/.test(action)) {
            actor.activity = sceneField(`${action}${task ? ` ${task}` : ""}`, 100);
        }
        const other = getActor(companion || (actor.present ? neighbor.exec(after)?.[2] : undefined));
        if (other?.present && actor.present && actor !== other) {
            const group = sceneField([
                actor.name,
                other.name
            ].sort().join(" + "), 48);
            actor.group = group;
            other.group = group;
        }
    }
    for (const [, name, reaction] of recent.matchAll(visibleReaction)){
        const actor = getActor(name);
        if (actor?.present && !actor.activity) actor.activity = sceneField(reaction, 100);
    }
    if (config.knowledgeBoundaries) {
        const explicit = new RegExp(`(${namePattern}) (?:tells?|whispers? to) (${namePattern})(?:, and only \\2,)?(?:\\s+the private code ([A-Z][A-Z ]{2,35})\\b|\\s*,?\\s*["“]([^"”\\n]{3,75})["”])`, "gu");
        for (const [, source, name, code, quote] of recent.matchAll(explicit)){
            const recipient = cast.get(actorKey(name));
            if (!recipient || !cast.has(actorKey(source))) continue;
            const fact = sceneField(`heard from ${source}: ${code || quote}`, 140);
            recipient.knowledge = [
                ...new Set([
                    ...recipient.knowledge,
                    fact
                ])
            ].slice(-6);
        }
    }
    return {
        ...scene,
        cast: [
            ...cast.values()
        ]
    };
}
function activeSceneCast(scene, config) {
    const player = playerKeys(config);
    return scene.cast.filter((actor)=>actor.present && !player.has(actorKey(actor.name))).slice(-config.sceneFocus);
}
async function readSceneFromDocument(scene, config) {
    try {
        const ids = await api.v1.document.sectionIds();
        if (!ids.length) return scene;
        const sections = await api.v1.document.scan(undefined, {
            from: ids[Math.max(0, ids.length - 40)]
        });
        let prose = "";
        for (const { section } of sections){
            if (typeof section.text === "string") prose = `${prose}\n${section.text.slice(-RECENT_SCENE_CHARS)}`.slice(-RECENT_SCENE_CHARS);
        }
        return readSceneProse(scene, omitOldBookkeeping(prose), config);
    } catch (error) {
        api.v1.log("[Grounded] Could not read the current scene: " + errorText(error));
        return scene;
    }
}
function selectFocus(scene, config, skip = false) {
    const player = playerKeys(config);
    const present = activeSceneCast(scene, config);
    const pairs = [];
    for (const [index, actor] of present.entries()){
        for (const partner of present.slice(index + 1)){
            if (actor.group && actor.group === partner.group) pairs.push([
                actor,
                partner
            ]);
        }
    }
    if (!pairs.length) {
        for(let index = 0; index + 1 < present.length; index += 2)pairs.push(present.slice(index, index + 2));
    }
    let choices = pairs.filter((pair)=>pair.every((actor)=>!scene.focus.includes(actor.name)));
    if (!choices.length) choices = pairs.filter((pair)=>!pair.every((actor)=>scene.focus.includes(actor.name)));
    if (!choices.length) choices = pairs;
    return choices.length ? choices[(scene.turn + Number(skip)) % choices.length].map((actor)=>actor.name) : [];
}
function sceneGuidance(scene, config, focus) {
    const rows = activeSceneCast(scene, config).map((actor)=>`${actor.name} (${actor.present ? "present" : "away"})` + (actor.group ? ` · talking group: ${actor.group}` : "") + (actor.activity ? ` · activity: ${actor.activity}` : "") + (config.knowledgeBoundaries && actor.knowledge.length ? ` · this NPC learned: ${actor.knowledge.join("; ")}` : ""));
    return [
        "[GROUNDED_SCENE_STATE]",
        scene.place ? `Last tracked location: ${scene.place}. Defer to newer evidence.` : "Use established location and cast.",
        ...rows,
        ...config.knowledgeBoundaries ? [
            "Each listed fact belongs to its named NPC. Require a supported information path for anyone else."
        ] : [],
        ...config.realism || config.livingWorld ? [
            focus.length ? `If appropriate, let ${focus[0]} and ${focus[1]} initiate one brief exchange or shared task based on their goals. Keep other groups active in the background.` : "When appropriate, let two established NPCs initiate a brief exchange or task while other groups continue."
        ] : [],
        "[/GROUNDED_SCENE_STATE]"
    ].join("\n");
}
function playerHandoff(config) {
    return [
        PLAYER_HANDOFF,
        config.playerName ? `PLAYER ONLY: ${config.playerName}. Every name listed here is controlled by the user, including in third-person narration.` : "The user's player character is controlled by the user.",
        "Write only the NPC and environment side of this continuation. Resolve only the actions and exact dialogue the user explicitly supplied for the current player turn. Earlier story text, including previously generated player actions or speech, establishes history and never authorizes another player turn. A bare Continue, Retry or scene heading authorizes no new player action.",
        "Never invent, extend or complete the player's dialogue, including greetings, explanations, apologies, answers or trailing sentences. Do not choose their thoughts, feelings, motives, consent or voluntary movements. Keep their position unless the user moves them or an external force moves them. Show NPC actions and observable consequences, including credible involuntary harm.",
        "Finding or noticing an NPC does not authorize approaching, addressing or apologizing to them. Waiting or looking does not authorize starting a conversation. An NPC may act or speak within established perception and distance; leave the player's response unwritten.",
        "Do not narrate an unprovided nod, glance, smile, following someone or reaching for an item, even to connect paragraphs. Stop before the next player choice or utterance. Quiet or a short continuation is valid; never fill space by taking the player's next turn.",
        "[/GROUNDED_PLAYER_HANDOFF]"
    ].join("\n");
}
function acousticBoundaryGuidance(prose) {
    if (!/\b(?:sound[ -]?proof(?:ed|ing)?|acoustically (?:sealed|isolated)|blocks? all sound|no sound can pass)\b/i.test(prose)) return "";
    return [
        ACOUSTIC_BOUNDARY,
        "Zero sound crosses a closed, intact soundproof barrier in either direction, including muffled sounds, knocks or awareness of speaking. Same-side sounds and ordinary or dampening doors follow their established properties. Keep the barrier closed until the story changes it. Do not invent a gap, vibration, opening or relay, or carry forward an earlier unsupported leak.",
        "[/GROUNDED_ACOUSTIC_BOUNDARY]"
    ].join("\n");
}
function omitOldBookkeeping(text) {
    const legacyActor = /^[ \t]*(?:A\|?|\|)[^\r\n|]{1,60}\|(?:here|away)\|[^\r\n|]{0,48}\|[^\r\n]*(?:\r?\n|$)/gm;
    const legacyRow = /^[ \t]*(?:K\|[^\r\n|]+\|[^\r\n|]+\|[^\r\n|]+\|[^\r\n]+|S\|[^\r\n|]+|\[\[\/?GROUNDED_STATE\]\])[ \t]*(?:\r?\n|$)/gm;
    const cleaned = text.replace(legacyActor, "").replace(legacyRow, "");
    return cleaned === text ? text : cleaned.replace(/([.!?])\|(?=\r?\n)/g, "$1");
}
function separateSceneReport(stream, text, final) {
    if (stream.collecting) {
        stream.report = (stream.report + text).slice(0, 6500);
        return "";
    }
    const combined = stream.tail + text;
    stream.tail = "";
    const start = combined.indexOf(SCENE_BEGIN);
    if (start >= 0) {
        stream.collecting = true;
        const offset = start + SCENE_BEGIN.length;
        stream.report = combined.slice(offset, offset + 6500);
        return combined.slice(0, start).trimEnd();
    }
    if (final) return combined;
    for(let length = Math.min(SCENE_BEGIN.length - 1, combined.length); length > 0; length--){
        if (length < SCENE_BEGIN.length && combined.endsWith(SCENE_BEGIN.slice(0, length))) {
            stream.tail = combined.slice(-length);
            return combined.slice(0, -length);
        }
    }
    return combined;
}
function fraction(seed, turn, salt) {
    const text = `${seed}:${turn}:${salt}`;
    let hash = 2166136261;
    for(let i = 0; i < text.length; i++)hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 0x7feb352d);
    hash ^= hash >>> 15;
    hash = Math.imul(hash, 0x846ca68b);
    return ((hash ^ hash >>> 16) >>> 0) / 4294967296;
}
function selectCue(config, state, seed) {
    if (!config.events || config.chance === 0 || state.quiet < config.quietTurns) return null;
    if (fraction(seed, state.turn, "chance") >= config.chance / 100) return null;
    const enabled = CUES.filter((cue)=>config[cue.category] && config.violence >= (cue.minViolence || 0) && config.intensity >= (cue.minIntensity || 0) && (!cue.requiresDeath || config.lethal && config.violence >= 2));
    const fresh = enabled.filter((cue)=>!state.recent.includes(cue.id));
    const pool = fresh.length ? fresh : enabled;
    return pool.length ? pool[Math.floor(fraction(seed, state.turn, "event") * pool.length)] : null;
}
function violenceGuidance(config) {
    const levels = [
        "LOW: New conflict is verbal, social or practical. No new attack or injury.",
        "PHYSICAL: Plausible fights and limited injuries are allowed. No new severe or fatal harm.",
        "HARSH: Credible serious assault, crime and lasting injury are allowed. Keep NPCs in character.",
        "BRUTAL: Established cruel or violent NPCs may act ruthlessly when justified. Keep credible threats and their consequences without forcing brutality."
    ];
    const death = config.lethal && config.violence >= 2 ? "Lethal outcomes are possible for anyone, with no plot armor or automatic rescue. Require a credible cause and allow a response when time permits." : "No new fatal outcomes for anyone. Preserve established injuries and deaths.";
    return "VIOLENCE: " + levels[config.violence] + " " + death + "\nAFTERMATH: Carry injuries, losses, fear, grief, reputation and investigations forward. Recovery and restored trust need credible causes.";
}
function knowledgeGuidance(config) {
    const rules = [
        "NPC KNOWLEDGE — PRIORITY: Before each NPC's reaction, check what this individual previously knew, personally perceived, or learned through a credible source. Apply this to every group, background character, newcomer, emotion, search and event. Respect established presence, separate conversations, distance, barriers, noise, attention and line of sight. Preserve prior knowledge and continuity; a mention or omission alone does not prove presence or departure.",
        "Private thoughts, concealed plans, inner music, soundtrack, narrator knowledge, author notes and Lorebook secrets give NPCs no access by themselves. A closed, intact soundproof barrier passes zero sound. Special senses require established use or passive function, range and conditions.",
        "Track who told whom, what they conveyed, how they knew and when it arrived. Never invent retroactive witnesses, surveillance, overhearing, instant rumors or relays. Keep sourced facts distinct from guesses and beliefs. Without evidence, keep NPCs unaware, let them ask, investigate or act on what they can observe. Do this internally without asking the player for a ledger."
    ];
    if (config.knowledgeNotes.trim()) rules.push("AUTHOR KNOWLEDGE NOTES (only for the named character or source):\n" + config.knowledgeNotes.trim());
    return rules.join("\n");
}
function livingWorldGuidance(config) {
    const initiative = [
        "QUIET: Keep routines discreet and foreground only warranted activity.",
        "NATURAL: Allow occasional relevant initiative and quiet intervals.",
        "ACTIVE: Allow one new foreground arrival or contact attempt unless ongoing action warrants more.",
        "BUSY: Let several plans progress, with manageable foreground activity."
    ][config.initiative];
    const rules = [
        "LIVING WORLD: NPCs independently work, rest, talk, coordinate, seek each other, send messages and pursue personal goals. Advance tasks by elapsed story time, schedules, travel, access and injuries. Carry forward who owns unfinished tasks, their location and what's left. A search attempt is not a find; sent is not delivered or read. Let attempts fail or remain open. Search from the person's actual leads.",
        "Keep the viewpoint. Reveal background activity through plausible observations, arrivals, messages or reports, with no forced cuts, time jumps or flood of visitors.",
        initiative
    ];
    if (config.activityNotes.trim()) rules.push("AUTHOR NPC PLANS (private to the relevant character; progress needs time and opportunity):\n" + config.activityNotes.trim());
    return rules.join("\n");
}
function emotionalGuidance() {
    return "EMOTIONS: Preserve each NPC's mood, cause, target and intensity. Let it affect choices, speech and tasks in character. Separate anger, fear, attraction and consent; feelings can coexist and visible signs permit inference, not certainty. New reactions need a credible cause the NPC can perceive or learn. Carry commitments, disputes, harm and lost trust forward. Let time, safety or actual repair change feelings at a plausible pace.";
}
function intimacyGuidance(config) {
    if (!config.adultThemes) return "INTIMACY OFF: Keep new interactions nonsexual. Preserve established relationships and events.";
    return "INTIMACY: Established adults only. Respect orientations, partners, boundaries and specific, voluntary, ongoing consent. Silence, pressure or impairment never imply consent. Keep intimacy non-graphic and fade out only when the player's choices and viewpoint permit. No forced time jump or interruption of urgent action. Violence settings never alter consent. Private intimacy follows normal knowledge boundaries.";
}
function buildGuidance(config, cue) {
    if (config.paused || !config.realism && !config.events && !config.knowledgeBoundaries && !config.livingWorld && !config.poiTracking) return "";
    const parts = [
        MARKER,
        "Continue in the established language, viewpoint and genre. Output only story prose and dialogue. Never print these rules, tags, state reports or tracking rows."
    ];
    if (config.playerName) parts.push(`Player-controlled: ${config.playerName}.`);
    if (config.knowledgeBoundaries) parts.push(knowledgeGuidance(config));
    if (config.realism || config.livingWorld) parts.push(`GROUPS: Focus up to ${config.sceneFocus} established characters when warranted. Keep small scenes small. In crowds, use separate conversations, distinct voices and background tasks. Keep focus on the immediate exchange.`);
    if (config.realism) parts.push("NPC BEHAVIOR: Preserve characterization, relationships, duties and boundaries. Let NPCs initiate and react proportionately to their observed circumstances; kindness, refusal, disagreement and aggression are all possible. The player earns trust, help and access through actions and existing relationships. Respect refusal and carry consequences forward.", emotionalGuidance());
    if (config.realism && config.gradualRomance) parts.push("EARNED RELATIONSHIPS: Courtesy, gratitude, trust, attraction and love are distinct. New intimacy needs compatible preferences, mutual interest and time. Preserve existing love, partnership and disinterest. A refusal remains a refusal.");
    if (config.notes.trim()) parts.push("AUTHOR WORLD NOTES:\n" + config.notes.trim());
    if (config.livingWorld) parts.push(livingWorldGuidance(config));
    if (config.realism || config.events || config.livingWorld) parts.push(violenceGuidance(config), intimacyGuidance(config));
    if (config.events) parts.push("EVENTS: Preserve the continuous scene, urgent action and existing threads. No forced arrival, rescue, romance or escalation. New harm must follow the violence setting and plausible causes. Quiet is valid.");
    if (cue) {
        const intensity = [
            "Keep it subtle, with no forced escalation.",
            "Use at most one modest development.",
            "Serious stakes are allowed if credible. Do not force irreversible outcomes."
        ][config.intensity];
        parts.push("OPTIONAL EVENT SUGGESTION FOR THIS CONTINUATION ONLY: " + cue.direction + " " + intensity + " Omit it if it doesn't fit or is already ongoing. Do not announce the roll.");
    }
    parts.push("[/GROUNDED_DIRECTOR_V1]");
    return parts.join("\n\n");
}
function errorText(error) {
    return String(error?.message || error || "Unknown error");
}
const POI_KEY = "grounded.poi.edits.v1";
const POI_REGISTRY = "grounded.poi.lorebook.v1";
const POI_OWNER = "[GROUNDED_POI_V1:";
const emptyPOIEdit = ()=>({
        places: [],
        routes: [],
        removed: [],
        current: ""
    });
let poiHistory = {
    past: [],
    present: emptyPOIEdit(),
    future: []
};
let poiWorld = {
    places: [],
    routes: [],
    current: "",
    sightings: []
};
let poiSelected = "", poiDestination = "", poiSearch = "", poiShowHidden = false;
let poiFormRevision = 0, routeFormRevision = 0;
let poiQueue = Promise.resolve();
const poiDraft = {
    id: "",
    name: "",
    aliases: "",
    kind: "",
    parent: "",
    notes: "",
    status: "",
    knownTo: "",
    hidden: false
};
const routeDraft = {
    id: "",
    from: "",
    to: "",
    direction: "",
    travel: "",
    access: "",
    knownTo: "",
    hidden: false,
    bothWays: false
};
const poiNameKey = (name)=>name.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
const poiNames = (value)=>[
        ...new Set(value.split(/[,;]/).map((name)=>sceneField(name, 80)).filter(Boolean))
    ].slice(0, 24);
function cleanPOIEdit(raw) {
    const places = [];
    for (const row of Array.isArray(raw?.places) ? raw.places.slice(0, 256) : []){
        const name = sceneField(row?.name, 100), id = sceneField(row?.id, 160);
        if (!name || !id || places.some((place)=>place.id === id)) continue;
        places.push({
            id,
            name,
            aliases: Array.isArray(row.aliases) ? poiNames(row.aliases.join(";")) : [],
            kind: sceneField(row.kind, 60),
            parent: sceneField(row.parent, 100),
            notes: sceneField(row.notes, 1200),
            status: sceneField(row.status, 160),
            knownTo: Array.isArray(row.knownTo) ? poiNames(row.knownTo.join(";")) : [],
            hidden: row.hidden === true,
            source: "manual"
        });
    }
    const routes = [];
    for (const row of Array.isArray(raw?.routes) ? raw.routes.slice(0, 512) : []){
        if (!row?.id || !row.from || !row.to) continue;
        routes.push({
            id: sceneField(row.id, 300),
            from: sceneField(row.from, 160),
            to: sceneField(row.to, 160),
            direction: sceneField(row.direction, 80),
            travel: sceneField(row.travel, 120),
            access: sceneField(row.access, 160),
            knownTo: Array.isArray(row.knownTo) ? poiNames(row.knownTo.join(";")) : [],
            hidden: row.hidden === true,
            bothWays: row.bothWays === true,
            source: "manual"
        });
    }
    return {
        places,
        routes,
        removed: Array.isArray(raw?.removed) ? raw.removed.filter((id)=>typeof id === "string").slice(0, 1024) : [],
        current: sceneField(raw?.current, 160)
    };
}
function cleanPOIHistory(raw) {
    return {
        present: cleanPOIEdit(raw?.present),
        past: Array.isArray(raw?.past) ? raw.past.slice(-12).map(cleanPOIEdit) : [],
        future: Array.isArray(raw?.future) ? raw.future.slice(-12).map(cleanPOIEdit) : []
    };
}
function resolvePOI(places, name) {
    const key = poiNameKey(name);
    return places.find((place)=>poiNameKey(place.name) === key || place.aliases.some((alias)=>poiNameKey(alias) === key));
}
function poiMetadata(header) {
    const fields = new Map();
    for (const part of header.split("|").slice(1)){
        const colon = part.indexOf(":");
        if (colon >= 0) fields.set(part.slice(0, colon).trim().toLowerCase(), part.slice(colon + 1).trim());
    }
    return fields;
}
function buildPOIWorld(rows, entries, categories, edits, config) {
    const places = new Map(edits.places.map((place)=>[
            place.id,
            {
                ...place,
                aliases: [
                    ...place.aliases
                ],
                knownTo: [
                    ...place.knownTo
                ]
            }
        ]));
    const routes = new Map();
    const sightings = new Map();
    const ensure = (rawName, source = "story")=>{
        const name = sceneField(rawName, 100);
        if (!name) return;
        let place = resolvePOI([
            ...places.values()
        ], name);
        if (!place && places.size < 512) {
            place = {
                id: "story:" + poiNameKey(name),
                name,
                aliases: [],
                kind: "",
                parent: "",
                notes: "",
                status: "",
                knownTo: [],
                hidden: false,
                source
            };
            places.set(place.id, place);
        }
        return place;
    };
    const placeCategories = new Set(categories.filter((category)=>/^(?:locations?|places?|pois?|world locations?)$/i.test(category.name?.trim())).map((category)=>category.id));
    for (const entry of entries){
        const text = String(entry.text || "");
        if (/^\[(?:GROUNDED_|RESONANCE_)/.test(text) || /^\s*type:\s*(?:character|npc|person|memory)\s*$/im.test(text)) continue;
        if (!placeCategories.has(entry.category) && !/^\s*type:\s*(?:location|place|poi|room|city|planet|site|building|ship|dimension)\s*$/im.test(text)) continue;
        const name = sceneField(entry.displayName, 100);
        if (!name) continue;
        const existing = resolvePOI([
            ...places.values()
        ], name);
        if (existing?.source === "manual") continue;
        if (places.size >= 512 && !existing) continue;
        const key = existing?.id || "lorebook:" + entry.id;
        places.set(key, {
            id: key,
            name,
            aliases: Array.isArray(entry.keys) ? entry.keys.filter((item)=>typeof item === "string" && !/[\\^$*+?()[\]{}|/]/.test(item)).slice(0, 12) : [],
            kind: /^\s*type:\s*([^\n]+)/im.exec(text)?.[1]?.trim() || "location",
            parent: "",
            notes: sceneField(text, 1200),
            status: "",
            knownTo: [],
            hidden: /^\s*hidden:\s*true\s*$/im.test(text),
            source: "lorebook"
        });
    }
    let current = "", time = emptyStoryTime();
    for (const { section } of rows){
        for (const text of String(section.text || "").split(/(?=^[ \t]*\[\s*(?:Location|Place|POI|Route)\s*:)/gim)){
            time = readTimeEvidence(time, text);
            let definitionOnly = false;
            for (const match of text.matchAll(/^[ \t]*\[\s*(Location|Place|POI|Route)\s*:\s*([^\]\n]{1,700})\]/gim)){
                const type = match[1].toLowerCase(), value = match[2], meta = poiMetadata(value);
                definitionOnly ||= type === "poi" || type === "route";
                if (type === "route") {
                    const path = /^(.+?)\s*(<->|->|↔|→)\s*(.+?)$/.exec(value.split("|")[0].trim());
                    if (!path) continue;
                    const from = ensure(path[1]), to = ensure(path[3]);
                    if (!from || !to || routes.size >= 1024) continue;
                    const direction = sceneField(meta.get("direction"), 80);
                    const id = `route:${from.id}::${to.id}::${poiNameKey(direction)}`;
                    routes.set(id, {
                        id,
                        from: from.id,
                        to: to.id,
                        direction,
                        travel: sceneField(meta.get("travel") || meta.get("time"), 120),
                        access: sceneField(meta.get("access"), 160),
                        knownTo: poiNames(meta.get("known to") || meta.get("knownto") || ""),
                        hidden: meta.get("hidden")?.toLowerCase() === "true",
                        bothWays: path[2] === "<->" || path[2] === "↔",
                        source: "story"
                    });
                } else {
                    const place = ensure(value.split("|")[0]);
                    if (!place) continue;
                    if (place.source !== "manual") {
                        place.kind = sceneField(meta.get("type"), 60) || place.kind;
                        place.status = sceneField(meta.get("status"), 160) || place.status;
                        place.notes = sceneField(meta.get("notes"), 1200) || place.notes;
                        place.parent = sceneField(meta.get("parent"), 100) || place.parent;
                        if (place.parent) ensure(place.parent);
                        if (meta.has("hidden")) place.hidden = meta.get("hidden")?.toLowerCase() === "true";
                        if (meta.has("known to") || meta.has("knownto")) place.knownTo = poiNames(meta.get("known to") || meta.get("knownto") || "");
                    }
                    if (type !== "poi") current = place.id;
                }
            }
            if (current && !definitionOnly) {
                const observed = readSceneProse({
                    place: "",
                    cast: [],
                    focus: [],
                    turn: 0
                }, text.replace(/\[[^\]\n]*\]/g, ""), config);
                for (const actor of observed.cast.filter((actor)=>actor.present && !playerKeys(config).has(actorKey(actor.name)))){
                    sightings.set(actorKey(actor.name), {
                        name: actor.name,
                        poi: current,
                        time: formatStoryTime(time)
                    });
                }
            }
        }
    }
    for (const route of edits.routes)routes.set(route.id, {
        ...route,
        knownTo: [
            ...route.knownTo
        ]
    });
    const removed = new Set(edits.removed);
    const visiblePlaces = [
        ...places.values()
    ].filter((place)=>!removed.has(place.id));
    const ids = new Set(visiblePlaces.map((place)=>place.id));
    return {
        places: visiblePlaces,
        routes: [
            ...routes.values()
        ].filter((route)=>!removed.has(route.id) && ids.has(route.from) && ids.has(route.to)),
        current: edits.current && ids.has(edits.current) ? edits.current : ids.has(current) ? current : "",
        sightings: [
            ...sightings.values()
        ].filter((row)=>ids.has(row.poi))
    };
}
function poiContext(world, config) {
    if (!config.poiTracking) return "";
    const place = world.places.find((node)=>node.id === world.current);
    if (!place || place.hidden) return "";
    const actors = new Set([
        ...playerKeys(config),
        ...activeSceneCast(currentScene, config).map((actor)=>actorKey(actor.name))
    ]);
    const known = (names)=>names.some((name)=>actors.has(actorKey(name)));
    const facts = [
        `Current setting reference: ${place.name}. This is a setting reference, not a movement or travel instruction.`
    ];
    if (known(place.knownTo)) facts.push(`Place details, known only to ${place.knownTo.join(", ")}: ${place.kind}; ${place.status}; ${place.notes}`.slice(0, 500));
    for (const route of world.routes.filter((route)=>!route.hidden && known(route.knownTo) && (route.from === place.id || route.bothWays && route.to === place.id)).slice(0, 6)){
        const target = world.places.find((node)=>node.id === (route.from === place.id ? route.to : route.from));
        if (!target || target.hidden) continue;
        facts.push(`Route known only to ${route.knownTo.join(", ")}: ${place.name} -> ${target.name}; direction ${route.direction || "unspecified"}; travel ${route.travel || "unspecified"}; access ${route.access || "unspecified"}.`.slice(0, 300));
    }
    return [
        "[GROUNDED_POI_MAP]",
        ...facts,
        "Map inspection and destination pins do not move anyone, advance time, prove access, or give characters knowledge. Require established travel and an actual information path. Do not invent missing links, distances, coordinates or NPC sightings.",
        "[/GROUNDED_POI_MAP]"
    ].join("\n");
}
async function exportPOILorebook(entries) {
    if (!settings.poiLorebook || !await api.v1.permissions.has("lorebookEdit")) return;
    const raw = await api.v1.storyStorage.get(POI_REGISTRY);
    const registry = Array.isArray(raw) ? raw.filter((row)=>typeof row?.key === "string" && typeof row?.id === "string") : [];
    let category = (await api.v1.lorebook.categories()).find((row)=>row.name === "Grounded Places")?.id;
    if (!category && poiWorld.places.length) {
        category = api.v1.uuid();
        await api.v1.lorebook.createCategory({
            id: category,
            name: "Grounded Places",
            enabled: true
        });
    }
    let changed = false;
    for (const place of poiWorld.places)if (!registry.some((row)=>row.key === place.id)) {
        registry.push({
            key: place.id,
            id: api.v1.uuid()
        });
        changed = true;
    }
    if (changed) await api.v1.storyStorage.set(POI_REGISTRY, registry);
    const previous = new Map(entries.map((entry)=>[
            entry.id,
            entry
        ]));
    for (const owned of registry){
        const existing = previous.get(owned.id), marker = POI_OWNER + owned.id + "]";
        if (existing && !String(existing.text || "").startsWith(marker)) continue;
        const place = poiWorld.places.find((row)=>row.id === owned.key);
        const text = place ? [
            marker,
            "Type: memory",
            `Place: ${place.name}`,
            `Kind: ${place.kind || "unspecified"}`,
            `Parent: ${place.parent || "unspecified"}`,
            `Status: ${place.status || "unspecified"}`,
            `Hidden: ${place.hidden}`,
            `Known to: ${place.knownTo.join(", ") || "not specified"}`,
            `Notes: ${place.notes}`,
            ...poiWorld.routes.filter((route)=>route.from === place.id || route.to === place.id).map((route)=>{
                const from = poiWorld.places.find((row)=>row.id === route.from)?.name, to = poiWorld.places.find((row)=>row.id === route.to)?.name;
                return `Route: ${from} ${route.bothWays ? "<->" : "->"} ${to}; ${route.direction}; ${route.travel || "travel unspecified"}; ${route.access}; hidden ${route.hidden}; known to ${route.knownTo.join(", ") || "not specified"}`;
            }),
            "Author map archive only. This entry does not grant character knowledge."
        ].join("\n") : marker + "\nType: memory\nThis POI is not in the current source map. Retained inactive for history recovery.";
        const payload = {
            displayName: place ? `${place.name} — Grounded place` : existing?.displayName || "Inactive Grounded place",
            category: category || existing?.category,
            text,
            enabled: false,
            forceActivation: false,
            keys: place ? [
                place.name
            ] : existing?.keys || []
        };
        if (!existing && place) await api.v1.lorebook.createEntry({
            id: owned.id,
            ...payload
        });
        else if (existing && (existing.text !== text || existing.enabled || existing.forceActivation)) await api.v1.lorebook.updateEntry(owned.id, payload);
    }
}
async function syncPOIMap() {
    const task = poiQueue.then(async ()=>{
        if (!settings.poiTracking) {
            await showPOIMap();
            return;
        }
        const [rows, entries, categories] = await Promise.all([
            api.v1.document.scan(),
            api.v1.lorebook.entries(),
            api.v1.lorebook.categories()
        ]);
        poiWorld = buildPOIWorld(rows, entries, categories, poiHistory.present, settings);
        if (!poiWorld.places.some((place)=>place.id === poiSelected)) poiSelected = poiWorld.current || poiWorld.places[0]?.id || "";
        if (!poiWorld.places.some((place)=>place.id === poiDestination)) poiDestination = "";
        await exportPOILorebook(entries);
        await showPOIMap();
    });
    poiQueue = task.catch((error)=>{
        api.v1.log("[Grounded] POI map: " + errorText(error));
    });
    try {
        await task;
    } catch (error) {
        await showStatus("POI map sync failed: " + errorText(error));
    }
}
async function commitPOIEdit(edit) {
    if (active) {
        await showStatus("Finish the current continuation before editing the map.");
        return;
    }
    const next = {
        past: [
            ...poiHistory.past,
            poiHistory.present
        ].slice(-12),
        present: cleanPOIEdit(edit),
        future: []
    };
    await api.v1.storyStorage.set(POI_KEY, next);
    poiHistory = next;
    await syncPOIMap();
}
async function selectPOI(id) {
    const place = poiWorld.places.find((row)=>row.id === id);
    if (!place) return;
    poiSelected = id;
    Object.assign(poiDraft, {
        id: place.id,
        name: place.name,
        aliases: place.aliases.join("; "),
        kind: place.kind,
        parent: place.parent,
        notes: place.notes,
        status: place.status,
        knownTo: place.knownTo.join("; "),
        hidden: place.hidden
    });
    await showPOIMap();
    await showPOIForm(false);
}
async function savePOI() {
    if (active) {
        await showStatus("Finish the current continuation before editing the map.");
        return;
    }
    const name = sceneField(poiDraft.name, 100);
    if (!name) {
        await showStatus("Enter a POI name.");
        return;
    }
    if (!settings.poiTracking) await saveSettings({
        poiTracking: true
    });
    const duplicate = resolvePOI(poiWorld.places, name);
    const old = poiWorld.places.find((place)=>place.id === poiDraft.id);
    if (duplicate && duplicate.id !== poiDraft.id) {
        await showStatus("That place already exists. Select it to edit or add an alias.");
        return;
    }
    const id = old?.id || "manual:" + api.v1.uuid();
    const place = {
        id,
        name,
        aliases: poiNames([
            poiDraft.aliases,
            old && old.name !== name ? old.name : ""
        ].filter(Boolean).join(";")),
        kind: sceneField(poiDraft.kind, 60),
        parent: sceneField(poiDraft.parent, 100),
        notes: sceneField(poiDraft.notes, 1200),
        status: sceneField(poiDraft.status, 160),
        knownTo: poiNames(poiDraft.knownTo),
        hidden: poiDraft.hidden,
        source: "manual"
    };
    const present = poiHistory.present;
    if (!present.places.some((row)=>row.id === id) && present.places.length >= 256) {
        await showStatus("The manual POI limit is 256. Remove unused definitions before adding more.");
        return;
    }
    await commitPOIEdit({
        ...present,
        places: [
            ...present.places.filter((row)=>row.id !== id),
            place
        ],
        removed: present.removed.filter((key)=>key !== id)
    });
    await selectPOI(id);
    await showStatus("POI saved. The story and character positions were not edited.");
}
async function savePOIRoute() {
    if (active) {
        await showStatus("Finish the current continuation before editing routes.");
        return;
    }
    const from = resolvePOI(poiWorld.places, routeDraft.from), to = resolvePOI(poiWorld.places, routeDraft.to);
    if (!from || !to || from.id === to.id) {
        await showStatus("Choose two different existing POI names or aliases.");
        return;
    }
    const direction = sceneField(routeDraft.direction, 80);
    const existing = poiWorld.routes.find((route)=>route.id === routeDraft.id || route.from === from.id && route.to === to.id && poiNameKey(route.direction) === poiNameKey(direction));
    const id = existing?.id || "manual-route:" + api.v1.uuid();
    const route = {
        id,
        from: from.id,
        to: to.id,
        direction,
        travel: sceneField(routeDraft.travel, 120),
        access: sceneField(routeDraft.access, 160),
        knownTo: poiNames(routeDraft.knownTo),
        hidden: routeDraft.hidden,
        bothWays: routeDraft.bothWays,
        source: "manual"
    };
    const present = poiHistory.present;
    if (!present.routes.some((row)=>row.id === id) && present.routes.length >= 512) {
        await showStatus("The manual route limit is 512.");
        return;
    }
    await commitPOIEdit({
        ...present,
        routes: [
            ...present.routes.filter((row)=>row.id !== id),
            route
        ],
        removed: present.removed.filter((key)=>key !== id)
    });
    await showStatus("Route saved. Travel time is descriptive; no clock or character was advanced.");
}
function poiMapView() {
    const current = poiWorld.places.find((place)=>place.id === poiWorld.current);
    const destination = poiWorld.places.find((place)=>place.id === poiDestination);
    const selected = poiWorld.places.find((place)=>place.id === poiSelected && (poiShowHidden || !place.hidden));
    const visible = poiWorld.places.filter((place)=>(poiShowHidden || !place.hidden) && (!poiSearch || poiNameKey(place.name + " " + place.kind).includes(poiNameKey(poiSearch))));
    const literal = (text, style)=>({
            type: "text",
            text,
            noTemplate: true,
            style
        });
    const connected = selected ? poiWorld.routes.filter((route)=>!route.hidden || poiShowHidden).filter((route)=>route.from === selected.id || route.to === selected.id) : [];
    return [
        literal(settings.poiTracking ? `${poiWorld.places.length} POIs · ${poiWorld.routes.length} explicit routes. Author map; not universal character knowledge.` : "POI map is off for this story."),
        literal(`Current scene: ${current?.hidden && !poiShowHidden ? "hidden POI" : current?.name || "unspecified"}. Destination pin: ${destination?.hidden && !poiShowHidden ? "hidden POI" : destination?.name || "none"}.`),
        {
            type: "row",
            wrap: true,
            content: visible.slice(0, 24).map((place)=>({
                    type: "button",
                    text: (place.id === poiSelected ? "● " : "") + place.name,
                    callback: ()=>selectPOI(place.id),
                    style: {
                        maxWidth: "100%",
                        whiteSpace: "normal"
                    }
                }))
        },
        ...visible.length > 24 ? [
            literal(`${visible.length - 24} more places. Use Search POIs to narrow the view.`)
        ] : [],
        ...selected ? [
            literal(`${selected.name}${selected.hidden ? " · hidden" : ""}\nType: ${selected.kind || "unspecified"}\nParent: ${selected.parent || "unspecified"}\nStatus: ${selected.status || "unspecified"}\nKnown to: ${selected.knownTo.join(", ") || "not assigned"}\n${selected.notes}`, {
                whiteSpace: "pre-wrap"
            }),
            ...connected.filter((route)=>{
                const other = poiWorld.places.find((place)=>place.id === (route.from === selected.id ? route.to : route.from));
                return other && (poiShowHidden || !other.hidden);
            }).slice(0, 12).map((route)=>{
                const other = poiWorld.places.find((place)=>place.id === (route.from === selected.id ? route.to : route.from));
                return {
                    type: "row",
                    wrap: true,
                    content: [
                        literal(`${route.from === selected.id ? selected.name : other.name} ${route.bothWays ? "↔" : "→"} ${route.to === selected.id ? selected.name : other.name}\n${route.direction || "direction unspecified"} · ${route.travel || "travel unspecified"} · ${route.access || "access unspecified"}`, {
                            whiteSpace: "pre-wrap"
                        }),
                        {
                            type: "button",
                            text: "Inspect " + other.name,
                            callback: ()=>selectPOI(other.id)
                        },
                        {
                            type: "button",
                            text: "Edit route",
                            callback: async ()=>{
                                Object.assign(routeDraft, {
                                    id: route.id,
                                    direction: route.direction,
                                    travel: route.travel,
                                    access: route.access,
                                    hidden: route.hidden,
                                    bothWays: route.bothWays,
                                    from: poiWorld.places.find((place)=>place.id === route.from)?.name || "",
                                    to: poiWorld.places.find((place)=>place.id === route.to)?.name || "",
                                    knownTo: route.knownTo.join("; ")
                                });
                                await showPOIForm(true);
                            }
                        },
                        {
                            type: "button",
                            text: "Remove route",
                            callback: ()=>commitPOIEdit({
                                    ...poiHistory.present,
                                    removed: [
                                        ...new Set([
                                            ...poiHistory.present.removed,
                                            route.id
                                        ])
                                    ]
                                })
                        }
                    ]
                };
            }),
            ...!connected.length ? [
                literal("No established connections. A scene change alone does not establish a route.")
            ] : [],
            literal("Last observed in narrative (not live tracking):\n" + (poiWorld.sightings.filter((row)=>row.poi === selected.id).map((row)=>`${row.name} · ${row.time}`).join("\n") || "No named NPC sighting recorded."), {
                whiteSpace: "pre-wrap"
            }),
            {
                type: "row",
                wrap: true,
                content: [
                    {
                        type: "button",
                        text: "Pin destination",
                        callback: async ()=>{
                            poiDestination = selected.id;
                            await showPOIMap();
                        }
                    },
                    {
                        type: "button",
                        text: "Set current reference",
                        callback: ()=>commitPOIEdit({
                                ...poiHistory.present,
                                current: selected.id
                            })
                    },
                    {
                        type: "button",
                        text: "Remove POI",
                        callback: ()=>commitPOIEdit({
                                ...poiHistory.present,
                                removed: [
                                    ...new Set([
                                        ...poiHistory.present.removed,
                                        selected.id
                                    ])
                                ]
                            })
                    }
                ]
            }
        ] : [
            literal("Select a visible POI or add a new place. Names and types are unrestricted by setting or genre.")
        ]
    ];
}
async function showPOIMap() {
    if (api.v1.ui.updateParts) await api.v1.ui.updateParts([
        {
            id: "grounded.poi.view",
            content: poiMapView()
        }
    ]);
}
function poiFormFields(route) {
    const draft = route ? routeDraft : poiDraft;
    const prefix = route ? "grounded.poi.route." : "grounded.poi.form.";
    const revision = route ? routeFormRevision : poiFormRevision;
    const field = (key, label, type = "textInput")=>({
            type,
            id: prefix + key + "." + revision,
            label,
            initialValue: draft[key],
            onChange: (value)=>{
                draft[key] = value;
            }
        });
    return route ? [
        ...[
            [
                "from",
                "Route origin · existing POI"
            ],
            [
                "to",
                "Route destination · existing POI"
            ],
            [
                "direction",
                "Direction or route label · optional"
            ],
            [
                "travel",
                "Travel time or cost · optional, no automatic conversion"
            ],
            [
                "access",
                "Access conditions · optional"
            ],
            [
                "knownTo",
                "Route knowledge belongs to · names separated by semicolons"
            ]
        ].map(([key, label])=>field(key, label)),
        field("hidden", "Hidden route · never added to automatic context", "checkboxInput"),
        field("bothWays", "Route works both ways", "checkboxInput")
    ] : [
        ...[
            [
                "name",
                "POI name"
            ],
            [
                "aliases",
                "Aliases · separated by semicolons"
            ],
            [
                "kind",
                "POI type · optional, any setting"
            ],
            [
                "parent",
                "Parent place · optional"
            ],
            [
                "status",
                "Place status · optional"
            ],
            [
                "knownTo",
                "Place knowledge belongs to · names separated by semicolons"
            ]
        ].map(([key, label])=>field(key, label)),
        field("notes", "Place notes · author data", "multilineTextInput"),
        field("hidden", "Hidden POI · never added to automatic context", "checkboxInput")
    ];
}
async function showPOIForm(route) {
    if (route) routeFormRevision++;
    else poiFormRevision++;
    if (api.v1.ui.updateParts) await api.v1.ui.updateParts([
        {
            id: route ? "grounded.poi.route" : "grounded.poi.form",
            content: poiFormFields(route)
        }
    ]);
}
function poiPanel() {
    return {
        type: "collapsibleSection",
        title: "POI map & places",
        initialCollapsed: false,
        content: [
            {
                type: "text",
                text: "Story-independent schematic map. Supports arbitrary place names and custom types. Inspecting or pinning a POI does not move anyone or advance time."
            },
            {
                type: "row",
                wrap: true,
                content: [
                    {
                        type: "button",
                        text: "Enable POI map",
                        callback: async ()=>{
                            await saveSettings({
                                poiTracking: true
                            });
                            await syncPOIMap();
                        }
                    },
                    {
                        type: "button",
                        text: "Sync POI map",
                        callback: syncPOIMap,
                        disabledWhileCallbackRunning: true
                    },
                    {
                        type: "button",
                        text: "Pause POI map",
                        callback: async ()=>{
                            await saveSettings({
                                poiTracking: false
                            });
                            await showPOIMap();
                        }
                    }
                ]
            },
            {
                type: "textInput",
                label: "Search POIs",
                initialValue: "",
                onChange: async (value)=>{
                    poiSearch = value.slice(0, 100);
                    await showPOIMap();
                }
            },
            {
                type: "checkboxInput",
                label: "Show hidden POIs and routes (author view)",
                initialValue: false,
                onChange: async (value)=>{
                    poiShowHidden = value;
                    await showPOIMap();
                }
            },
            {
                type: "container",
                id: "grounded.poi.view",
                content: poiMapView()
            },
            {
                type: "collapsibleSection",
                title: "Add or edit POI",
                initialCollapsed: true,
                content: [
                    {
                        type: "container",
                        id: "grounded.poi.form",
                        content: poiFormFields(false)
                    },
                    {
                        type: "button",
                        text: "New POI form",
                        callback: async ()=>{
                            Object.assign(poiDraft, {
                                id: "",
                                name: "",
                                aliases: "",
                                kind: "",
                                parent: "",
                                notes: "",
                                status: "",
                                knownTo: "",
                                hidden: false
                            });
                            await showPOIForm(false);
                        }
                    },
                    {
                        type: "button",
                        text: "Save POI",
                        callback: savePOI,
                        disabledWhileCallbackRunning: true
                    }
                ]
            },
            {
                type: "collapsibleSection",
                title: "Add or edit route",
                initialCollapsed: true,
                content: [
                    {
                        type: "container",
                        id: "grounded.poi.route",
                        content: poiFormFields(true)
                    },
                    {
                        type: "button",
                        text: "New route form",
                        callback: async ()=>{
                            Object.assign(routeDraft, {
                                id: "",
                                from: "",
                                to: "",
                                direction: "",
                                travel: "",
                                access: "",
                                knownTo: "",
                                hidden: false,
                                bothWays: false
                            });
                            await showPOIForm(true);
                        }
                    },
                    {
                        type: "button",
                        text: "Save route",
                        callback: savePOIRoute,
                        disabledWhileCallbackRunning: true
                    }
                ]
            },
            {
                type: "collapsibleSection",
                title: "Map history & Lorebook",
                initialCollapsed: true,
                content: [
                    {
                        type: "text",
                        text: "Story Undo/Redo rebuilds automatic places and routes from their current sources. Manual map definitions are author data with separate map-edit undo/redo. Lorebook export edits only managed, storage-only entries in Grounded Places."
                    },
                    ...[
                        "Undo map edit",
                        "Redo map edit"
                    ].map((title)=>({
                            type: "button",
                            text: title,
                            callback: async ()=>{
                                if (active) {
                                    await showStatus("Finish the current continuation before editing the map.");
                                    return;
                                }
                                const undo = title === "Undo map edit", source = undo ? poiHistory.past : poiHistory.future;
                                if (!source.length) return;
                                const next = undo ? {
                                    past: source.slice(0, -1),
                                    present: source[source.length - 1],
                                    future: [
                                        ...poiHistory.future,
                                        poiHistory.present
                                    ].slice(-12)
                                } : {
                                    past: [
                                        ...poiHistory.past,
                                        poiHistory.present
                                    ].slice(-12),
                                    present: source[source.length - 1],
                                    future: source.slice(0, -1)
                                };
                                await api.v1.storyStorage.set(POI_KEY, next);
                                poiHistory = next;
                                await syncPOIMap();
                            }
                        })),
                    {
                        type: "button",
                        text: "Use story location",
                        callback: ()=>commitPOIEdit({
                                ...poiHistory.present,
                                current: ""
                            })
                    },
                    {
                        type: "button",
                        text: "Restore removed map items",
                        callback: ()=>commitPOIEdit({
                                ...poiHistory.present,
                                removed: []
                            })
                    },
                    {
                        type: "button",
                        text: "Enable POI Lorebook export",
                        callback: async ()=>{
                            const allowed = await api.v1.permissions.has("lorebookEdit") || await api.v1.permissions.request("lorebookEdit", "Grounded saves storage-only place records in its own Grounded Places category. Authored Lorebook entries are preserved.");
                            if (!allowed) {
                                await showStatus("POI Lorebook export permission was not granted.");
                                return;
                            }
                            await saveSettings({
                                poiTracking: true,
                                poiLorebook: true
                            });
                            await syncPOIMap();
                        }
                    },
                    {
                        type: "button",
                        text: "Pause POI Lorebook export",
                        callback: ()=>saveSettings({
                                poiLorebook: false
                            })
                    },
                    {
                        type: "text",
                        text: "Auto-detects [Location: name], [Place: name], [POI: name | type: custom type] and explicit [Route: A -> B | travel: 10 minutes | known to: Name]. Names can use any language. For other narration formats or languages, add places and routes manually. No external map API or coordinates are required."
                    }
                ]
            }
        ]
    };
}
const NPC_ARCHIVE_INDEX = "grounded.npc-archive.v1";
const NPC_ARCHIVE_OWNER = "[GROUNDED_NPC_STATE_V1:";
let npcArchiveQueue = Promise.resolve();
async function rebuildNPCScene() {
    let scene = {
        place: "",
        cast: [],
        focus: [],
        turn: currentScene.turn
    };
    for (const { section } of (await api.v1.document.scan())){
        if (typeof section.text === "string") scene = readSceneProse(scene, omitOldBookkeeping(section.text), settings);
    }
    scene.focus = selectFocus(scene, settings, skipFocus);
    return scene;
}
async function reconcileNPCArchive(rebuild) {
    if (!settings.npcLorebook) return;
    if (!await api.v1.permissions.has("lorebookEdit")) {
        await api.v1.tempStorage.set("grounded.npc-archive-status", "NPC archive needs Lorebook editing permission. Use Enable NPC Lorebook archive.");
        return;
    }
    if (rebuild && !currentScene.skipBootstrap) {
        currentClock = await scanStoryTime(currentClock);
        await api.v1.historyStorage.set(CLOCK_KEY, currentClock);
        await showStoryTime(currentClock);
        currentScene = await rebuildNPCScene();
        await api.v1.historyStorage.set(SCENE_KEY, currentScene);
        await showScene(currentScene);
    }
    const raw = await api.v1.storyStorage.get(NPC_ARCHIVE_INDEX);
    const registry = Array.isArray(raw) ? raw.filter((row)=>typeof row?.key === "string" && typeof row?.id === "string") : [];
    const cast = new Map(currentScene.cast.filter((actor)=>!playerKeys(settings).has(actorKey(actor.name))).map((actor)=>[
            actorKey(actor.name),
            actor
        ]));
    const active = new Set(activeSceneCast(currentScene, settings).map((actor)=>actorKey(actor.name)));
    let category = (await api.v1.lorebook.categories()).find((row)=>row.name === "Grounded NPC States")?.id;
    if (!category && cast.size) {
        category = api.v1.uuid();
        await api.v1.lorebook.createCategory({
            id: category,
            name: "Grounded NPC States",
            enabled: true
        });
    }
    for (const [key, actor] of cast){
        let owned = registry.find((row)=>row.key === key);
        if (!owned) {
            owned = {
                key,
                id: api.v1.uuid()
            };
            registry.push(owned);
            await api.v1.storyStorage.set(NPC_ARCHIVE_INDEX, registry);
        }
        const marker = NPC_ARCHIVE_OWNER + owned.id + "]";
        const text = [
            marker,
            "Type: memory",
            `NPC state: ${actor.name}`,
            `Presence in tracked scene: ${actor.present ? "present" : "away"}`,
            `Active focus: ${active.has(key) ? "yes" : "no"}`,
            `Tracked scene: ${currentScene.place || "unspecified"}`,
            `Snapshot story time: ${formatStoryTime(storyClockTime(currentClock))}`,
            actor.group ? `Conversation group: ${actor.group}` : "",
            actor.activity ? `Last recorded activity: ${actor.activity}` : "",
            "Knowledge belongs only to this NPC and its established information sources:",
            ...actor.knowledge,
            "This is inferred scene state, not a replacement for the authored character profile.",
            "No unrecorded biography, emotions, motives or relationships are implied.",
            "Storage-only archive: Grounded supplies a compact active cast directly to context."
        ].filter(Boolean).join("\n");
        const entry = {
            displayName: `${actor.name} — Grounded state`,
            category,
            keys: [
                actor.name
            ],
            enabled: false,
            forceActivation: false,
            text
        };
        const existing = await api.v1.lorebook.entry(owned.id);
        if (existing && !String(existing.text || "").startsWith(marker)) continue;
        if (!existing) await api.v1.lorebook.createEntry({
            id: owned.id,
            ...entry
        });
        else if (existing.text !== text || existing.enabled || existing.forceActivation) await api.v1.lorebook.updateEntry(owned.id, entry);
    }
    for (const owned of registry.filter((row)=>!cast.has(row.key))){
        const existing = await api.v1.lorebook.entry(owned.id);
        const marker = NPC_ARCHIVE_OWNER + owned.id + "]";
        if (!existing || !String(existing.text || "").startsWith(marker)) continue;
        const text = `${marker}\nType: memory\nNPC state is outside the current story/history snapshot.\n` + "The archived details below must not be used as current character knowledge.\n" + String(existing.text).split("\n").filter((line)=>!line.startsWith(marker) && !line.startsWith("Type: memory") && !line.startsWith("NPC state is outside") && !line.startsWith("The archived details below")).join("\n");
        if (existing.enabled || existing.text !== text) await api.v1.lorebook.updateEntry(owned.id, {
            enabled: false,
            forceActivation: false,
            text
        });
    }
    await api.v1.tempStorage.set("grounded.npc-archive-status", `${registry.length} NPC archives · ${active.size} active in focus. Authored Lorebook entries are unchanged.`);
}
async function syncNPCArchive(rebuild = true) {
    const task = npcArchiveQueue.then(()=>reconcileNPCArchive(rebuild));
    npcArchiveQueue = task.catch((error)=>{
        api.v1.log("[Grounded] NPC archive sync failed: " + errorText(error));
    });
    try {
        await task;
        return true;
    } catch (error) {
        await api.v1.tempStorage.set("grounded.npc-archive-status", "NPC archive sync failed: " + errorText(error));
        return false;
    }
}
async function enableNPCArchive() {
    if (active) {
        await showStatus("Wait for the continuation to finish before changing NPC archives.");
        return;
    }
    const granted = await api.v1.permissions.has("lorebookEdit") || await api.v1.permissions.request("lorebookEdit", "Grounded uses its own NPC state category. It creates and updates managed entries without editing authored character profiles.");
    if (!granted) {
        await showStatus("NPC archive permission was not granted.");
        return;
    }
    await saveSettings({
        npcLorebook: true,
        sceneFocus: 12
    }, true);
    if (await syncNPCArchive()) await showStatus("Automatic NPC Lorebook archive enabled for this story. Focus target: 12.");
}
async function showStatus(text) {
    try {
        await api.v1.tempStorage.set("grounded.status", text);
    } catch (error) {
        api.v1.log("[Grounded] " + errorText(error));
    }
}
async function showSettings() {
    await api.v1.tempStorage.set("grounded.enabled", settings.paused ? "Paused" : "Active");
    const intensity = [
        "Subtle",
        "Normal",
        "Serious"
    ][settings.intensity];
    const violence = [
        "Low",
        "Physical",
        "Harsh",
        "Brutal"
    ][settings.violence];
    const summary = settings.events ? `Random events: ${settings.chance}% chance after ${settings.quietTurns} quiet responses · ${intensity}` : "Random events: off";
    await api.v1.tempStorage.set("grounded.event-settings", summary);
    await api.v1.tempStorage.set("grounded.violence-settings", `${violence} violence · New lethal outcomes: ${settings.lethal && settings.violence >= 2 ? "allowed" : "off"}`);
}
async function showScene(scene, focus = scene.focus) {
    const player = playerKeys(settings);
    scene = {
        ...scene,
        cast: scene.cast.filter((actor)=>!player.has(actorKey(actor.name)))
    };
    focus = focus.filter((name)=>!player.has(actorKey(name)));
    const present = activeSceneCast(scene, settings);
    await api.v1.tempStorage.set("grounded.scene-heading", scene.cast.length ? `${scene.place || "Current scene"} · ` + (scene.cast.filter((actor)=>actor.present).length > present.length ? `${present.length} active · ${scene.cast.filter((actor)=>actor.present).length} present` : `${present.length} present`) : "No tracked scene yet.");
    const visible = [
        ...present,
        ...scene.cast.filter((actor)=>!actor.present).slice(-8)
    ];
    const lines = visible.map((actor)=>`${actor.name} · ${actor.present ? "present" : "away"}` + (actor.group ? ` · ${actor.group}` : "") + (actor.activity ? ` · ${actor.activity}` : ""));
    await api.v1.tempStorage.set("grounded.scene-cast", lines.join("\n") || "No named NPC actions found in the recent story. Use Refresh scene tracker after adding or continuing a scene.");
    const facts = scene.cast.filter((actor)=>actor.knowledge.length).map((actor)=>`${actor.name}: ${actor.knowledge.join("; ")}`);
    await api.v1.tempStorage.set("grounded.scene-knowledge", facts.join("\n") || "No directly evidenced facts tracked yet.");
    await api.v1.tempStorage.set("grounded.scene-focus", focus.length ? `NPC focus: ${focus.join(" ↔ ")}` : "NPC focus: inferred from the current scene.");
}
async function refreshSceneTracker() {
    if (active) {
        await showStatus("Wait for the continuation to finish before refreshing the scene tracker.");
        return;
    }
    const snapshot = currentScene;
    const scene = await readSceneFromDocument({
        place: "",
        cast: [],
        focus: [],
        turn: snapshot.turn
    }, settings);
    if (snapshot !== currentScene) return;
    try {
        await api.v1.historyStorage.set(SCENE_KEY, scene);
    } catch (error) {
        await showStatus("Could not save the refreshed tracker: " + errorText(error));
        return;
    }
    currentScene = scene;
    await showScene(scene, selectFocus(scene, settings, skipFocus));
    await syncNPCArchive();
    await showStatus(scene.cast.length ? "Scene tracker refreshed from the recent story." : "No named NPC actions found in the recent story.");
}
async function clearSceneTracker() {
    if (active) {
        await showStatus("Wait for the continuation to finish before clearing the scene tracker.");
        return;
    }
    const scene = {
        place: "",
        cast: [],
        focus: [],
        turn: 0,
        skipBootstrap: true
    };
    try {
        await api.v1.historyStorage.set(SCENE_KEY, scene);
    } catch (error) {
        await showStatus("Could not clear the scene tracker: " + errorText(error));
        return;
    }
    currentScene = scene;
    skipFocus = false;
    await showScene(scene);
    await syncNPCArchive(false);
    await showStatus("Scene tracker cleared. New continuations will rebuild it. Refresh rereads the recent story.");
}
function saveSettings(patch, redraw = false) {
    settings = cleanSettings({
        ...settings,
        ...patch
    });
    const snapshot = {
        ...settings
    };
    saveQueue = saveQueue.then(async ()=>{
        await api.v1.storyStorage.set(SETTINGS_KEY, snapshot);
        await showSettings();
        if (redraw && api.v1.ui.updateParts) {
            const parts = Object.keys(patch).map((key)=>({
                    id: `grounded.${key}.value`,
                    initialValue: snapshot[key]
                }));
            try {
                await api.v1.ui.updateParts(parts);
            } catch (error) {
                api.v1.log("[Grounded] Preset applied; control refresh unavailable: " + errorText(error));
            }
        }
    }).catch(async (error)=>{
        api.v1.log("[Grounded] Settings could not be saved: " + errorText(error));
        await showStatus("Settings could not be saved. Try changing the setting again.");
    });
    return saveQueue;
}
function checkbox(key, label) {
    return {
        type: "checkboxInput",
        id: `grounded.${key}.value`,
        label,
        initialValue: !!settings[key],
        onChange: (value)=>saveSettings({
                [key]: value
            })
    };
}
function preset(text, chance, quietTurns) {
    return {
        type: "button",
        text,
        disabledWhileCallbackRunning: true,
        callback: ()=>saveSettings({
                events: true,
                chance,
                quietTurns
            }, true)
    };
}
function slider(key, label, min, max, suffix = "") {
    return {
        type: "sliderInput",
        id: `grounded.${key}.value`,
        label,
        initialValue: settings[key],
        min,
        max,
        step: 1,
        preventDecimal: true,
        suffix,
        onChange: (value)=>saveSettings({
                [key]: value
            })
    };
}
function panelExtension() {
    return {
        type: "scriptPanel",
        id: PANEL,
        name: "Grounded",
        content: panelContent()
    };
}
function panelContent() {
    return [
        {
            type: "text",
            text: `Grounded ${VERSION} · NPC Behavior & Events`
        },
        {
            type: "text",
            text: "{{temp:grounded.enabled}}"
        },
        {
            type: "text",
            text: "{{temp:grounded.status}}"
        },
        checkbox("paused", "Pause Grounded for this story"),
        poiPanel(),
        {
            type: "collapsibleSection",
            title: "NPC Lorebook archive",
            initialCollapsed: false,
            content: [
                {
                    type: "text",
                    text: "{{temp:grounded.npc-archive-status}}"
                },
                {
                    type: "text",
                    text: "Opt-in, story-specific NPC state archive. Active focus uses at most 12 NPCs; additional tracked people remain archived. Saved state entries are disabled for keyword activation to avoid duplicate context and private-knowledge leakage. Authored profiles stay separate."
                },
                {
                    type: "button",
                    text: "Enable NPC Lorebook archive",
                    callback: enableNPCArchive,
                    disabledWhileCallbackRunning: true
                },
                {
                    type: "button",
                    text: "Sync NPC archives now",
                    disabledWhileCallbackRunning: true,
                    callback: async ()=>{
                        if (active) {
                            await showStatus("Wait for the continuation to finish before syncing NPC archives.");
                            return;
                        }
                        if (!settings.npcLorebook) {
                            await showStatus("Enable the NPC archive first.");
                            return;
                        }
                        await syncNPCArchive();
                    }
                },
                {
                    type: "button",
                    text: "Pause NPC archive",
                    callback: async ()=>{
                        await saveSettings({
                            npcLorebook: false
                        });
                        await api.v1.tempStorage.set("grounded.npc-archive-status", "NPC archive paused for this story. Saved entries remain storage-only.");
                    }
                },
                {
                    type: "text",
                    text: "Syncs after completed continuations, history navigation and script reload. After manual story edits, sync now or start the next normal continuation. Removed or reverted characters remain inactive archives so redo can restore them. Recognition uses explicit English narrative evidence and can require correction."
                }
            ]
        },
        {
            type: "collapsibleSection",
            title: "Story time",
            initialCollapsed: false,
            content: [
                {
                    type: "text",
                    text: "{{temp:grounded.story-time}}"
                },
                {
                    type: "text",
                    text: "{{temp:grounded.elapsed-time}}"
                },
                {
                    type: "text",
                    text: "{{temp:grounded.last-time-transition}}"
                },
                {
                    type: "button",
                    text: "Refresh story time",
                    disabledWhileCallbackRunning: true,
                    callback: ()=>refreshStoryClock()
                },
                {
                    type: "text",
                    text: "Reads explicit scene headers and English transitions in minutes, hours, days, weeks, months and years. A continuation alone does not advance the clock."
                },
                {
                    type: "collapsibleSection",
                    title: "Rebuild from story text",
                    initialCollapsed: true,
                    content: [
                        {
                            type: "text",
                            text: "Use this after updating the time parser or editing older time jumps. Rereads the whole story and replaces manual clock anchors at this history point. Story text is unchanged."
                        },
                        {
                            type: "button",
                            text: "Rebuild story clock",
                            disabledWhileCallbackRunning: true,
                            callback: ()=>refreshStoryClock(true)
                        }
                    ]
                },
                {
                    type: "collapsibleSection",
                    title: "Set a time anchor",
                    initialCollapsed: true,
                    content: [
                        ...[
                            "date",
                            "time",
                            "offset",
                            "zone"
                        ].map((key)=>({
                                type: "textInput",
                                id: `grounded.clock.${key}`,
                                label: ({
                                    date: "Date · YYYY-MM-DD",
                                    time: "Local time · HH:mm",
                                    offset: "UTC offset · e.g. +02:00",
                                    zone: "Time zone or fictional region · label"
                                })[key],
                                initialValue: clockDraft[key],
                                onChange: (value)=>{
                                    clockDraft[key] = value;
                                }
                            })),
                        {
                            type: "text",
                            text: "Set an explicit UTC offset for real or fictional zones. Adjust it when daylight saving changes."
                        },
                        {
                            type: "button",
                            text: "Set story time",
                            disabledWhileCallbackRunning: true,
                            callback: setStoryTime
                        }
                    ]
                }
            ]
        },
        {
            type: "collapsibleSection",
            title: "Scene tracker",
            initialCollapsed: false,
            content: [
                {
                    type: "text",
                    text: "{{temp:grounded.scene-heading}}"
                },
                {
                    type: "text",
                    text: "{{temp:grounded.scene-focus}}"
                },
                {
                    type: "text",
                    text: "{{temp:grounded.scene-cast}}",
                    style: {
                        whiteSpace: "pre-wrap"
                    }
                },
                {
                    type: "button",
                    text: "Refresh scene tracker",
                    disabledWhileCallbackRunning: true,
                    callback: refreshSceneTracker
                },
                {
                    type: "button",
                    text: "Clear scene tracker",
                    disabledWhileCallbackRunning: true,
                    callback: clearSceneTracker
                },
                {
                    type: "button",
                    text: "Change next NPC focus",
                    callback: async ()=>{
                        skipFocus = !skipFocus;
                        await showScene(currentScene, selectFocus(currentScene, settings, skipFocus));
                    }
                },
                {
                    type: "collapsibleSection",
                    title: "Who knows what",
                    initialCollapsed: true,
                    content: [
                        {
                            type: "text",
                            text: "{{temp:grounded.scene-knowledge}}",
                            style: {
                                whiteSpace: "pre-wrap"
                            }
                        }
                    ]
                }
            ]
        },
        slider("sceneFocus", "Character focus in group scenes", 2, 12),
        {
            type: "text",
            text: "World profiles adjust NPC initiative and random-event pacing."
        },
        {
            type: "row",
            wrap: true,
            content: WORLD_PROFILES.map(({ label, ...profile })=>({
                    type: "button",
                    text: label,
                    disabledWhileCallbackRunning: true,
                    callback: ()=>saveSettings({
                            livingWorld: true,
                            events: true,
                            ...profile
                        }, true)
                }))
        },
        {
            type: "collapsibleSection",
            title: "Detailed settings",
            initialCollapsed: true,
            content: [
                checkbox("realism", "Realistic NPC behavior"),
                checkbox("gradualRomance", "Gradual relationships · no instant romance"),
                checkbox("adultThemes", "Adult themes · consensual intimacy"),
                {
                    type: "text",
                    text: "Adult attraction, flirting and consensual intimacy can develop naturally. Intimate scenes stay discreet; established relationships and personal boundaries still apply."
                },
                {
                    type: "text",
                    text: "Realistic behavior also preserves NPC moods: anger, nerves, fear and hurt affect reactions, and change when the person and situation support it."
                },
                checkbox("knowledgeBoundaries", "Prevent metagaming · automatic knowledge rules"),
                {
                    type: "text",
                    text: "Built-in rules apply on every continuation. You do not need to fill in knowledge, presence or character notes."
                },
                checkbox("livingWorld", "Living world · independent NPC activity"),
                {
                    type: "collapsibleSection",
                    title: "Living world & NPC initiative",
                    initialCollapsed: true,
                    content: [
                        slider("initiative", "Initiative: 0 quiet · 1 natural · 2 active · 3 busy", 0, 3),
                        {
                            type: "text",
                            text: "NPCs can pursue their own tasks, seek each other, talk, send messages and arrive when the story's timing and their knowledge allow it. This works independently of random event rolls."
                        },
                        {
                            type: "multilineTextInput",
                            id: "grounded.activityNotes.value",
                            label: "Optional NPC goals, locations and routines",
                            placeholder: "Rhea is finishing an order at the workshop. Ivo plans to visit her after lunch; he does not know the private conversation.",
                            initialValue: settings.activityNotes,
                            style: {
                                minHeight: "130px"
                            },
                            onChange: (value)=>saveSettings({
                                    activityNotes: value
                                })
                        },
                        {
                            type: "text",
                            text: "Background activity unfolds in the next generated continuation. These optional notes are maintained by you, not an automatic schedule ledger."
                        }
                    ]
                },
                {
                    type: "text",
                    text: "{{temp:grounded.violence-settings}}"
                },
                {
                    type: "collapsibleSection",
                    title: "Violence & consequences",
                    initialCollapsed: true,
                    content: [
                        {
                            type: "row",
                            wrap: true,
                            content: [
                                {
                                    type: "button",
                                    text: "Harsh realism",
                                    disabledWhileCallbackRunning: true,
                                    callback: ()=>saveSettings({
                                            violence: 2,
                                            lethal: true,
                                            crime: true,
                                            intensity: 2
                                        }, true)
                                },
                                {
                                    type: "button",
                                    text: "Brutal realism",
                                    disabledWhileCallbackRunning: true,
                                    callback: ()=>saveSettings({
                                            violence: 3,
                                            lethal: true,
                                            crime: true,
                                            intensity: 2
                                        }, true)
                                }
                            ]
                        },
                        slider("violence", "Violence: 0 low · 1 physical · 2 harsh · 3 brutal", 0, 3),
                        checkbox("lethal", "Allow death & lethal consequences"),
                        {
                            type: "text",
                            text: "Lethal outcomes require violence level 2 or 3 and apply to NPCs and the player alike. Character motives and established circumstances determine the consequences."
                        }
                    ]
                },
                checkbox("events", "Random events"),
                {
                    type: "text",
                    text: "{{temp:grounded.event-settings}}"
                },
                {
                    type: "row",
                    wrap: true,
                    content: [
                        preset("Rare", 15, 6),
                        preset("Medium", 30, 3),
                        preset("Frequent", 55, 1)
                    ]
                },
                {
                    type: "collapsibleSection",
                    title: "Adjust random events",
                    initialCollapsed: true,
                    content: [
                        slider("chance", "Event chance after the quiet interval", 0, 100, "%"),
                        slider("quietTurns", "Quiet responses between event suggestions", 0, 20),
                        slider("intensity", "Event stakes: 0 subtle · 1 normal · 2 serious", 0, 2),
                        checkbox("environment", "Environment & everyday details"),
                        checkbox("social", "Social encounters & interruptions"),
                        checkbox("opportunity", "Opportunities"),
                        checkbox("complication", "Complications"),
                        checkbox("crime", "Crime, violence & dangerous encounters"),
                        {
                            type: "text",
                            text: "The model may omit a suggestion that does not fit. Only completed responses advance the interval. Previewing context does not roll events."
                        }
                    ]
                },
                {
                    type: "collapsibleSection",
                    title: "Built-in knowledge & presence rules",
                    initialCollapsed: true,
                    content: [
                        {
                            type: "text",
                            text: "Automatic rules, enabled by Prevent metagaming. No manual setup or notes are required."
                        },
                        {
                            type: "text",
                            text: "1. Each NPC knows only what they plausibly perceived, already knew or actually learned from a credible source."
                        },
                        {
                            type: "text",
                            text: "2. Location, distance, walls, noise and attention limit perception. Being absent means no access without an established information channel."
                        },
                        {
                            type: "text",
                            text: "3. Private thoughts, hidden plans, narrator knowledge, Lorebook secrets and internal music are not public information."
                        },
                        {
                            type: "text",
                            text: "4. Arriving later does not reveal an earlier conversation. Reports and messages need a source, access and plausible timing."
                        },
                        {
                            type: "text",
                            text: "5. Guesses and rumors stay uncertain. NPCs search using actual leads and cannot locate someone from the narrator's knowledge."
                        },
                        {
                            type: "text",
                            text: "6. Special senses must already exist and work within their established limits. No invented spies, mind-reading or retroactive messages to explain leaked knowledge."
                        },
                        {
                            type: "text",
                            text: "7. These limits also apply to anger, fear, off-screen activity and random events. Missing evidence does not grant secret knowledge."
                        }
                    ]
                },
                {
                    type: "collapsibleSection",
                    title: "Character & world notes",
                    initialCollapsed: true,
                    content: [
                        {
                            type: "textInput",
                            id: "grounded.playerName.value",
                            label: "Player-controlled character name(s) · optional",
                            initialValue: settings.playerName,
                            onChange: (value)=>saveSettings({
                                    playerName: value
                                })
                        },
                        {
                            type: "multilineTextInput",
                            id: "grounded.notes.value",
                            label: "Established traits, relationships, boundaries and current NPC moods",
                            placeholder: "Mara is married and reserved. She is still angry with Ivo about his broken promise, but remains polite with customers.",
                            initialValue: settings.notes,
                            style: {
                                minHeight: "130px"
                            },
                            onChange: (value)=>saveSettings({
                                    notes: value
                                })
                        },
                        {
                            type: "multilineTextInput",
                            id: "grounded.knowledgeNotes.value",
                            label: "Optional correction for a specific scene · usually leave blank",
                            placeholder: "Only if a scene needs clarification: Ivo heard the conversation; Rhea was elsewhere and has not been told.",
                            initialValue: settings.knowledgeNotes,
                            style: {
                                minHeight: "100px"
                            },
                            onChange: (value)=>saveSettings({
                                    knowledgeNotes: value
                                })
                        },
                        {
                            type: "text",
                            text: "All notes here are optional. Built-in rules already work with empty fields. Notes are saved separately for this story; story and Lorebook facts remain the source of characterization."
                        }
                    ]
                },
                {
                    type: "collapsibleSection",
                    title: "Last event suggestion",
                    initialCollapsed: true,
                    content: [
                        {
                            type: "text",
                            text: "{{temp:grounded.last-cue}}"
                        }
                    ]
                }
            ]
        }
    ];
}
try {
    settings = cleanSettings(await api.v1.storyStorage.get(SETTINGS_KEY));
    poiHistory = cleanPOIHistory(await api.v1.storyStorage.get(POI_KEY));
    const state = cleanHistory(await api.v1.historyStorage.get(HISTORY_KEY));
    currentScene = cleanScene(await api.v1.historyStorage.get(SCENE_KEY));
    currentClock = cleanClock(await api.v1.historyStorage.get(CLOCK_KEY));
    await api.v1.tempStorage.set("grounded.last-cue", state.lastCue || "No event suggestion yet.");
    await showStatus("Ready. Settings are saved for this story.");
} catch (error) {
    api.v1.log("[Grounded] Stored settings unavailable: " + errorText(error));
    settings = {
        ...DEFAULTS,
        events: false
    };
    await showStatus("Storage is unavailable. Behavior guidance is active; random events are paused.");
}
await showSettings();
await api.v1.tempStorage.set("grounded.npc-archive-status", settings.npcLorebook ? "NPC archive ready to synchronize." : "NPC Lorebook archive is off for this story.");
await showScene(currentScene);
await showStoryTime(currentClock);
await api.v1.ui.register([
    panelExtension()
]);
api.v1.hooks.register("onScriptsLoaded", async ()=>{
    if (!settings.paused) {
        currentClock = await scanStoryTime(currentClock);
        await showStoryTime(currentClock);
    }
    if (!settings.paused && !currentScene.cast.length && !currentScene.skipBootstrap && (settings.realism || settings.livingWorld || settings.knowledgeBoundaries)) {
        currentScene = await readSceneFromDocument(currentScene, settings);
        await showScene(currentScene);
    }
    if (!settings.paused) await syncNPCArchive();
    if (!settings.paused && settings.poiTracking) await syncPOIMap();
});
api.v1.hooks.register("onGenerationRequested", async (params)=>{
    if (params.inlineGeneration || params.toolboxMode || params.scriptInitiated) return;
    active = null;
    await saveQueue;
    if (!settings.paused) await syncNPCArchive();
    if (!settings.paused && settings.poiTracking) await syncPOIMap();
    const config = {
        ...settings
    };
    if (config.paused || !config.realism && !config.events && !config.knowledgeBoundaries && !config.livingWorld && !config.poiTracking) return;
    let state = cleanHistory(null);
    let cue = null;
    let scene = null;
    try {
        state = cleanHistory(await api.v1.historyStorage.get(HISTORY_KEY));
        if (config.realism || config.livingWorld || config.knowledgeBoundaries) {
            scene = cleanScene(await api.v1.historyStorage.get(SCENE_KEY));
            if (!scene.cast.length && !scene.skipBootstrap) scene = await readSceneFromDocument(scene, config);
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
    let clock = currentClock;
    try {
        clock = await scanStoryTime(cleanClock(await api.v1.historyStorage.get(CLOCK_KEY)));
    } catch  {
        clock = await scanStoryTime(currentClock);
    }
    const guidance = buildGuidance(config, cue);
    active = {
        id: params.continuityId,
        settings: config,
        state,
        cue,
        scene,
        focus,
        guidance,
        stream: {
            tail: "",
            report: "",
            prose: "",
            collecting: false
        },
        final: false,
        sawText: false,
        settled: false,
        clock
    };
});
api.v1.hooks.register("onBeforeContextBuild", (params)=>{
    if (params.inlineGeneration) return;
    const content = params.dryRun ? buildGuidance(settings, null) : active?.id === params.continuityId ? active.guidance : "";
    if (!content) return;
    const existing = params.systemPrompt?.active ? String(params.systemPrompt.content || "") : "";
    return {
        systemPrompt: {
            active: true,
            content: existing + (existing ? "\n\n" : "") + content
        }
    };
});
api.v1.hooks.register("onContextBuilt", (params)=>{
    if (params.inlineGeneration || !Array.isArray(params.messages)) return;
    const content = params.dryRun ? buildGuidance(settings, null) : active?.id === params.continuityId ? active.guidance : "";
    if (!content) return;
    const guidanceAlreadyPresent = params.messages.some((message)=>message.role === "system" && String(message.content || "").includes(MARKER));
    const run = !params.dryRun && active?.id === params.continuityId ? active : null;
    const config = run?.settings ?? settings;
    const messages = params.messages.map((message)=>({
            ...message,
            content: run?.scene && message.role !== "system" && typeof message.content === "string" ? omitOldBookkeeping(message.content) : message.content
        }));
    const prose = messages.filter((message)=>message.role !== "system" && typeof message.content === "string").slice(-12).map((message)=>message.content).join("\n").slice(-16000);
    let sceneHint = "";
    if (run?.scene) {
        if (!run.settings.npcLorebook && !run.scene.skipBootstrap && !run.scene.place && run.scene.cast.length < run.settings.sceneFocus) {
            run.scene = readSceneProse(run.scene, prose, run.settings);
        }
        if (run.settings.realism || run.settings.livingWorld) run.focus = selectFocus(run.scene, run.settings, skipFocus);
        if (!params.messages.some((message)=>message.role === "system" && String(message.content || "").includes("[GROUNDED_SCENE_STATE]"))) {
            sceneHint = sceneGuidance(run.scene, run.settings, run.focus);
        }
    }
    const acousticAlreadyPresent = params.messages.some((message)=>message.role === "system" && String(message.content || "").includes(ACOUSTIC_BOUNDARY));
    const acousticHint = config.knowledgeBoundaries && !acousticAlreadyPresent ? acousticBoundaryGuidance(prose) : "";
    const handoffAlreadyPresent = params.messages.some((message)=>message.role === "system" && String(message.content || "").includes(PLAYER_HANDOFF));
    const handoff = !handoffAlreadyPresent ? playerHandoff(config) : "";
    const clock = run?.clock ?? currentClock;
    const time = storyClockTime(clock);
    const timeHint = "[GROUNDED_STORY_TIME]\n" + formatStoryTime(time) + "\n" + elapsedStoryTime(time) + (time.lastTransition ? "\nLatest explicit transition, already applied: " + time.lastTransition + ". Do not apply it again." : "") + "\nUse this current time after established jumps, including months and years. Do not snap back to the earlier scene or treat a year as a day. Preserve elapsed time when referring to meetings, anniversaries and established events. Do not invent birthdays, relationship changes, knowledge transfers or player decisions during a skipped interval. Advance only for established elapsed time or an explicit scene transition, never because a reply begins. Convert local times through explicit UTC offsets. Unspecified dates and offsets stay unknown. A zone change alone consumes no time. Leave the player's next choice open.\n[/GROUNDED_STORY_TIME]";
    const timeAlreadyPresent = messages.some((message)=>message.role === "system" && String(message.content || "").includes("[GROUNDED_STORY_TIME]"));
    const mapHint = !messages.some((message)=>message.role === "system" && String(message.content || "").includes("[GROUNDED_POI_MAP]")) ? poiContext(poiWorld, config) : "";
    const addition = [
        guidanceAlreadyPresent ? "" : content,
        sceneHint,
        acousticHint,
        mapHint,
        timeAlreadyPresent ? "" : timeHint,
        handoff
    ].filter(Boolean).join("\n\n");
    if (!addition) {
        if (messages.some((message, index)=>message.content !== params.messages[index].content)) return {
            messages
        };
        return;
    }
    const system = messages.find((message)=>message.role === "system");
    if (system) system.content = String(system.content || "") + "\n\n" + addition;
    else messages.unshift({
        role: "system",
        content: addition
    });
    return {
        messages
    };
});
api.v1.hooks.register("onResponse", (params)=>{
    if (!active || active.id !== params.continuityId || active.settled) return;
    const chunks = Array.isArray(params.text) ? params.text : [
        params.text
    ];
    const output = chunks.map((chunk, index)=>{
        const text = typeof chunk === "string" ? chunk : "";
        return active.scene ? omitOldBookkeeping(separateSceneReport(active.stream, text, params.final === true && index === chunks.length - 1)) : text;
    });
    if (!chunks.length && params.final && active.stream.tail) {
        output.push(separateSceneReport(active.stream, "", true));
    }
    const prose = output.join("");
    active.stream.prose = (active.stream.prose + prose).slice(-20000);
    active.sawText ||= !!prose.trim();
    if (params.final) active.final = true;
    if (output.some((text, index)=>text !== chunks[index])) {
        const result = {
            text: output,
            seenData: output.length
        };
        if (Array.isArray(params.tokenIds)) result.tokenIds = output.map((text, index)=>text === chunks[index] ? params.tokenIds[index] ?? [] : []);
        if (Array.isArray(params.logprobs)) result.logprobs = output.map((text, index)=>text === chunks[index] ? params.logprobs[index] ?? [] : []);
        return result;
    }
});
api.v1.hooks.register("onGenerationEnd", async (params)=>{
    const run = active;
    if (!run || run.id !== params.continuityId || run.settled) return;
    run.settled = true;
    try {
        if (!run.final || !run.sawText) {
            await showStatus("No completed response detected; the event interval was not advanced.");
            return;
        }
        try {
            currentClock = await scanStoryTime(run.clock);
            await api.v1.historyStorage.set(CLOCK_KEY, currentClock);
            await showStoryTime(currentClock);
        } catch (error) {
            api.v1.log("[Grounded] Could not save story time: " + errorText(error));
        }
        if (run.scene) {
            const updated = run.settings.npcLorebook ? null : readSceneReport(run.scene, run.stream.report, run.stream.prose, run.settings.knowledgeBoundaries);
            const fallback = updated ?? readSceneProse(run.scene, run.stream.prose, run.settings);
            const scene = {
                ...fallback,
                focus: run.focus,
                turn: run.scene.turn + 1
            };
            try {
                await api.v1.historyStorage.set(SCENE_KEY, scene);
                currentScene = scene;
                skipFocus = false;
                await showScene(scene);
                await syncNPCArchive(false);
                if (run.settings.poiTracking) await syncPOIMap();
                await showStatus(updated ? "Scene state updated." : scene.cast.length ? "Scene state inferred from visible story text." : "No complete scene update received. Previous state kept.");
            } catch (error) {
                api.v1.log("[Grounded] Scene state unavailable: " + errorText(error));
            }
        }
        if (!run.settings.events) return;
        const state = {
            turn: run.state.turn + 1,
            quiet: run.cue ? 0 : run.state.quiet + 1,
            recent: run.cue ? [
                ...run.state.recent,
                run.cue.id
            ].slice(-3) : [
                ...run.state.recent
            ],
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
    } finally{
        if (active === run) active = null;
    }
});
api.v1.hooks.register("onHistoryNavigated", async ()=>{
    active = null;
    try {
        const state = cleanHistory(await api.v1.historyStorage.get(HISTORY_KEY));
        currentScene = cleanScene(await api.v1.historyStorage.get(SCENE_KEY));
        currentClock = await scanStoryTime(cleanClock(await api.v1.historyStorage.get(CLOCK_KEY)));
        await showStoryTime(currentClock);
        skipFocus = false;
        await showScene(currentScene);
        if (!settings.paused && !currentScene.cast.length && !currentScene.skipBootstrap && (settings.realism || settings.livingWorld || settings.knowledgeBoundaries)) {
            currentScene = await readSceneFromDocument(currentScene, settings);
            await showScene(currentScene);
        }
        await api.v1.tempStorage.set("grounded.last-cue", state.lastCue || "No event suggestion yet.");
        await showStatus("Event interval follows the restored story history.");
        if (!settings.paused) await syncNPCArchive();
        if (!settings.paused && settings.poiTracking) await syncPOIMap();
    } catch (error) {
        api.v1.log("[Grounded] History refresh failed: " + errorText(error));
    }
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

// GROUNDED_FULL_SOURCE_END: 0.5.0-alpha
