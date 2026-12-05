import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const source = readFileSync(new URL('../grounded.ts', import.meta.url), 'utf8');
const block = source.slice(source.indexOf('function emptyStoryTime('), source.indexOf('function cleanScene('));
const clock = new Function('sceneField', stripTypeScriptTypes(block) +
    '\nreturn {emptyStoryTime,readTimeEvidence,replayClock,storyClockTime,cleanClock,formatStoryTime,parseUtcOffset,elapsedStoryTime,calendarStoryTime,wallStoryTime,utcStoryTime};')(
    (value, length) => typeof value === 'string' ? value.slice(0, length) : ''
);
const fresh = () => clock.emptyStoryTime();
const start = clock.readTimeEvidence(fresh(), '[Location: Depot | 2026-12-31 | 23:50 UTC+02:00]');
assert.equal(start.date, '2026-12-31');
assert.equal(start.minute, 1430);
assert.equal(start.offset, 120);
const midnight = clock.readTimeEvidence(start, 'Twenty minutes later, Mira returns.');
assert.equal(midnight.date, '2027-01-01');
assert.equal(midnight.minute, 10);
assert.equal(midnight.elapsed, 20);
const newZone = clock.readTimeEvidence(midnight, '[Time zone: UTC-05:00]');
assert.equal(newZone.date, '2026-12-31');
assert.equal(newZone.minute, 1030);
assert.equal(newZone.elapsed, 20);
assert.equal(newZone.offset, -300);
assert.deepEqual(clock.readTimeEvidence(start, '"Two hours later," she promises.'), start);
assert.deepEqual(clock.readTimeEvidence(start, 'Mira waits for your reply.'), start);
assert.equal(clock.readTimeEvidence(start, 'The next morning, Nora arrives.').minute, null);
assert.equal(clock.readTimeEvidence(start, 'The next morning, Nora arrives.').date, '2027-01-01');
assert.equal(clock.readTimeEvidence(fresh(), '[Festival | Day 2 | Morning]').day, 2);
assert.equal(clock.readTimeEvidence(clock.readTimeEvidence(fresh(), '[Day 2 | Morning]'), 'The next day arrives.').day, 3);
assert.equal(clock.readTimeEvidence(fresh(), '[Time: 12:05 am]').minute, 5);
assert.equal(clock.readTimeEvidence(fresh(), '[Time: 12:05 pm]').minute, 725);
assert.equal(clock.readTimeEvidence(start, '[Date: 2026-02-30]').date, start.date);
for (const bad of ['UTC+14:30', '+25:00', '+05:77', 'America/New_York', 'CST']) {
    assert.equal(clock.parseUtcOffset(bad), null);
}
assert.equal(clock.parseUtcOffset('+05:30'), 330);
assert.equal(clock.parseUtcOffset('UTC-03:30'), -210);
const rows = [
    { sectionId: 100, section: { text: '[2026-12-31 | 23:50 UTC+02:00]' } },
    { sectionId: 200, section: { text: 'Twenty minutes later, Mira returns.' } }
];
const once = clock.replayClock({ base: fresh(), records: [] }, rows);
assert.deepEqual(clock.replayClock(once, rows), once, 'Refreshing cannot count a duration twice');
assert.equal(clock.storyClockTime(clock.replayClock(once, rows.slice(1))).elapsed, 20);
const edited = clock.replayClock(once, [rows[0], { sectionId: 200, section: { text: 'Ten minutes later, Mira returns.' } }]);
assert.equal(clock.storyClockTime(edited).elapsed, 10, 'Editing a transition replaces its original duration');
const undone = clock.replayClock(once, rows.slice(0, 1));
assert.equal(clock.storyClockTime(undone).elapsed, 0, 'Undo removes the transition');
const manual = { ...start, minute: 600 };
const anchored = { base: manual, records: rows.map(row => ({
    id: row.sectionId, text: row.section.text, before: { ...manual }, after: { ...manual }
})) };
assert.equal(clock.storyClockTime(clock.replayClock(anchored, rows)).minute, 600, 'Manual anchor survives a refresh');
assert.deepEqual(clock.cleanClock(once), once);
assert.match(clock.formatStoryTime(newZone), /2026-12-31 · 17:10/);
assert.equal((clock.formatStoryTime(newZone).match(/UTC-05:00/g) || []).length, 1, 'The same UTC offset is displayed once');
assert.match(clock.formatStoryTime({...newZone, zone: 'Station Standard'}), /Station Standard · UTC-05:00/);
const anchoredDate = date => clock.readTimeEvidence(fresh(), `[Date: ${date} | 10:00 UTC+02:00]`);
assert.equal(clock.readTimeEvidence(anchoredDate('2024-02-29'), 'One year later, the festival returns.').date, '2025-02-28');
assert.equal(clock.readTimeEvidence(anchoredDate('2023-03-01'), 'A year has passed.').elapsed, 366 * 1440);
assert.equal(clock.readTimeEvidence(anchoredDate('2024-01-31'), 'One month later, Mira returns.').date, '2024-02-29');
assert.equal(clock.readTimeEvidence(anchoredDate('2025-01-31'), 'One month later, Mira returns.').date, '2025-02-28');
assert.equal(clock.readTimeEvidence(anchoredDate('2025-01-01'), 'Two weeks later, Mira returns.').date, '2025-01-15');
assert.equal(clock.readTimeEvidence(anchoredDate('2025-01-31'), 'Half a year later, Mira returns.').date, '2025-07-31');
assert.equal(clock.readTimeEvidence(anchoredDate('2025-01-01'), 'After a year and six months, the gates reopen.').date, '2026-07-01');
assert.equal(clock.readTimeEvidence(anchoredDate('2025-01-01'), '[Time skip: 1 year]').date, '2026-01-01');
assert.equal(clock.readTimeEvidence(anchoredDate('2025-01-01'), '[One year later]').date, '2026-01-01');
assert.equal(clock.readTimeEvidence(fresh(), '[Date: 2025-01-01] One year later, the gates reopen.').date, '2026-01-01');
const many = clock.readTimeEvidence(fresh(), '[Date: 2025-01-01]\nThe hall falls silent.\n\nOne year later, the gates reopen.\n\nTwo weeks later, Mira returns.');
assert.equal(many.date, '2026-01-15');
assert.equal(many.elapsed, 379 * 1440);
const unknownYear = clock.readTimeEvidence(fresh(), 'One year later, the festival returns.');
assert.equal(unknownYear.date, '');
assert.equal(unknownYear.calendarMonths, 12);
assert.equal(unknownYear.elapsed, 0);
assert.match(clock.elapsedStoryTime(unknownYear), /1 calendar year/);
assert.match(clock.elapsedStoryTime(unknownYear), /exact days unknown/);
assert.equal(clock.readTimeEvidence(clock.readTimeEvidence(fresh(), '[Day 2]'), 'One year later, Mira returns.').day, null);
for (const ignored of ['"One year later," Mira promises.', 'One year ago, Mira arrived.', 'In a year, Mira will return.',
    'After a year, I will return.', 'One year later, you would have a home.', 'Mira has lived here for one year.',
    '"Mira says,\nOne year later, I will return.\n"']) {
    assert.deepEqual(clock.readTimeEvidence(start, ignored), start, ignored);
}
const yearRows = [
    { sectionId: 1, section: { text: '[2024-02-29 | 10:00]' } },
    { sectionId: 2, section: { text: 'One year later, the festival returns.' } }
];
const yearOnce = clock.replayClock({ base: fresh(), records: [] }, yearRows);
assert.deepEqual(clock.replayClock(yearOnce, yearRows), yearOnce, 'Calendar jumps cannot repeat on refresh');
assert.equal(clock.storyClockTime(clock.replayClock(yearOnce, yearRows.slice(0, 1))).date, '2024-02-29');
const yearEdited = clock.replayClock(yearOnce, [yearRows[0], { sectionId: 2, section: { text: 'Two years later, the festival returns.' } }]);
assert.equal(clock.storyClockTime(yearEdited).date, '2026-02-28');
const oldStored = clock.cleanClock({ base: { elapsed: 0 }, records: [] });
assert.equal(oldStored.base.calendarMonths, 0);
assert.equal(oldStored.base.lastTransition, '');
assert.equal(clock.readTimeEvidence(anchoredDate('9999-12-31'), 'One year later, Mira returns.').date, '9999-12-31');
console.log('PASS: calendar years/months, leap days, month ends, weeks, compound durations, unknown-date years, headers, paragraph transitions, quote/future exclusion, repeat refresh, editing and undo.');
console.log('PASS: dates, midnight, year boundary, fixed UTC offsets, fictional days, unknown time, quiet turns, speech, repeated refresh, edited transitions, manual anchors and undo.');

assert.equal(start.day,1);
assert.equal(midnight.day,2);
assert.match(clock.calendarStoryTime(start),/Thursday, 31 December 2026/);
assert.match(clock.calendarStoryTime(midnight),/Friday, 1 January 2027/);
assert.match(clock.wallStoryTime(midnight),/^Time: 00:10 · UTC\+02:00$/);
const following=clock.readTimeEvidence(start,'The following morning, Nora returns.');
assert.equal(following.date,'2027-01-01');assert.equal(following.day,2);
assert.equal(following.minute,null);assert.equal(following.period,'morning');
assert.equal(following.elapsed,0,'A next-morning cue does not assert exactly 24 elapsed hours');
assert.equal(following.dayTransitions,1);assert.match(clock.elapsedStoryTime(following),/day boundary.*exact duration unspecified/);
const overnight=clock.readTimeEvidence(start,'Overnight, the wind calms.');
assert.equal(overnight.day,2);assert.equal(overnight.minute,null);
const atMidnight=clock.readTimeEvidence(start,'At midnight, Nora opens the gate.');
assert.equal(atMidnight.date,'2027-01-01');assert.equal(atMidnight.minute,0);assert.equal(atMidnight.elapsed,10);
const natural=clock.readTimeEvidence(fresh(),'[Date: December 2nd, 2026 | 11 pm UTC+01:00]');
assert.equal(natural.date,'2026-12-02');assert.equal(natural.minute,1380);
assert.equal(clock.readTimeEvidence(fresh(),'[Date: 2 December 2026 | Noon]').minute,720);
const stamp=clock.readTimeEvidence(natural,'[Time: 12:10 am]');
assert.equal(stamp.date,'2026-12-03');assert.equal(stamp.day,2);assert.equal(stamp.elapsed,70);
assert.deepEqual(clock.readTimeEvidence(stamp,'[Time: 00:10]'),stamp,'A repeated clock stamp does not add time');
const absolute=clock.readTimeEvidence(stamp,'[Date: 2026-12-05 | 00:10 UTC+01:00]');
assert.equal(absolute.day,4);assert.equal(absolute.elapsed,70+2880);
const dateOnly=clock.readTimeEvidence(stamp,'[Date: 2026-12-05]');
assert.equal(dateOnly.day,4);assert.equal(dateOnly.minute,null);assert.equal(dateOnly.elapsed,70);assert.equal(dateOnly.dayTransitions,2);
const zoneBoundary=clock.readTimeEvidence(stamp,'[Time zone: UTC-05:00]');
assert.equal(zoneBoundary.date,'2026-12-02');assert.equal(zoneBoundary.day,2,'A zone conversion does not consume a story day');
assert.equal(zoneBoundary.elapsed,70);
const dateline=clock.readTimeEvidence(clock.readTimeEvidence(fresh(),'[Date: 2026-12-02 | 23:30 UTC-12:00]'),'[Date: 2026-12-04 | 01:30 UTC+14:00]');
assert.equal(dateline.elapsed,0);assert.equal(dateline.day,1,'An explicit same-instant dateline conversion cannot manufacture story days');
assert.deepEqual(clock.readTimeEvidence(start,'"The following morning, Nora returns."'),start);
assert.deepEqual(clock.readTimeEvidence(start,'The following morning, I will return.'),start);
assert.equal(clock.readTimeEvidence(anchoredDate('9999-12-31'),'One day later, Nora returns.').date,'9999-12-31');
console.log('PASS: readable calendar/year/month/weekday, relative story days, next/following/overnight transitions, midnight stamps, natural dates, AM/PM/noon, date-only uncertainty and zone-safe day counting.');

for(const zone of ['UTC','GMT','Z',' utc '])assert.equal(clock.parseUtcOffset(zone),0);
for(const zone of ['UTC','GMT']){
    const converted=clock.readTimeEvidence(start,`[Time zone: ${zone}]`);
    assert.equal(converted.minute,1310);assert.equal(converted.elapsed,0);assert.equal(converted.offset,0);
    const explicit=clock.readTimeEvidence(fresh(),`[Date: 2026-12-31 | 21:50 ${zone}]`);
    assert.equal(explicit.minute,1310);assert.equal(explicit.offset,0);
}
const cases=[
    ['2027-01-01',10,120,'2026-12-31 22:10 UTC'],
    ['2026-12-31',1430,-300,'2027-01-01 04:50 UTC'],
    ['2024-03-01',15,345,'2024-02-29 18:30 UTC'],
    ['',10,120,'previous local calendar date, 22:10 UTC']
];
for(const [date,minute,offset,expected] of cases){
    const time={...fresh(),date,minute,offset},before=structuredClone(time);
    assert.equal(clock.utcStoryTime(time),expected);assert.deepEqual(time,before);
}
assert.equal(clock.utcStoryTime({...fresh(),minute:10}), '');
assert.equal(clock.utcStoryTime({...fresh(),offset:0}), '');
assert.equal(clock.utcStoryTime({...fresh(),date:'0000-01-01',minute:0,offset:840}), '');
console.log('PASS: bare UTC/GMT anchors, zero-time zone conversion, UTC year/leap-day rollovers, fractional offsets and unknown-date/offset safety.');

{
    const evening = clock.readTimeEvidence(fresh(), '[Location: Bar | 2026-05-10 | 20:00 UTC+02:00]');
    for (const place of ['[Location: Midnight Diner]', '[Location: Night Owl Club]', '[Place: Gate 3 pm]', '[Scene: Noon Street]']) {
        assert.deepEqual(clock.readTimeEvidence(evening, place), evening, 'A place name is not time evidence: ' + place);
    }
    const labelled = clock.readTimeEvidence(evening, '[Scene: Midnight Diner | 23:30]');
    assert.equal(labelled.minute, 1410); assert.equal(labelled.elapsed, 210);
    const late = clock.readTimeEvidence(fresh(), '[2026-03-01 | 23:00 UTC+01:00]');
    const morning = clock.readTimeEvidence(late, '[Time: 07:00]');
    assert.equal(morning.date, '2026-03-02'); assert.equal(morning.elapsed, 480);
    const earlier = clock.readTimeEvidence(late, '[Time: 22:00]');
    assert.equal(earlier.date, '2026-03-02'); assert.equal(earlier.elapsed, 1380, 'An earlier wall clock never moves time backwards');
    assert.equal(clock.readTimeEvidence(late, '[2026-03-01 | 22:00]').date, '2026-03-01', 'An explicit date still wins');
    for (const [phrase, minutes] of [['Twenty-five minutes later, Mira returns.', 25], ['An hour and a half later, Mira returns.', 90],
        ['Two and a half hours later, Mira returns.', 150], ['Forty-five minutes later, Mira returns.', 45]]) {
        assert.equal(clock.readTimeEvidence(evening, phrase).elapsed, minutes, phrase);
    }
}
console.log('PASS: place names are not clock evidence, earlier wall clocks advance to the next day, and spelled-out compound durations.');
