import assert from 'node:assert/strict';
import {open} from './runtime.mjs';
const failures=[];
async function check(name,run){try{await run();console.log('PASS: '+name);}catch(error){failures.push(name);console.error('FAIL: '+name+'\n'+error.stack);}}
const clockKey='grounded.clock.v1';
await check('calendar, story day and clock appear before map/archive controls',async()=>{
    const app=await open(['[Location: Hall | December 31, 2026 | 11:50 pm UTC+02:00]','Nora waits.']);
    assert.equal(app.temp.get('grounded.clock-calendar'),'Calendar: Thursday, 31 December 2026');
    assert.equal(app.temp.get('grounded.clock-day'),'Story day: 1');
    assert.equal(app.temp.get('grounded.clock-face'),'Time: 23:50 · UTC+02:00');
    assert.ok(app.ui().findIndex(p=>p.title==='Story time')<app.ui().findIndex(p=>p.title==='NPC Lorebook archive'));
});
await check('midnight and next morning survive refresh, reload, edit, undo and redo without double counting',async()=>{
    const story=['[Location: Hall | 2026-12-31 | 23:50 UTC+02:00]','Twenty minutes later, Nora returns.'];
    const app=await open(story);await app.click('Refresh story time');
    assert.equal(app.temp.get('grounded.clock-day'),'Story day: 2');
    story.push('The following morning, Nora waits.');await app.click('Refresh story time');
    assert.equal(app.temp.get('grounded.clock-day'),'Story day: 3');
    assert.equal(app.history.get(clockKey).records.at(-1).after.elapsed,20);
    assert.match(app.temp.get('grounded.elapsed-time'),/1 additional day boundary/);
    const restored=await open(story,{story:app.story,history:app.history});await restored.click('Refresh story time');
    assert.equal(restored.temp.get('grounded.clock-calendar'),'Calendar: Saturday, 2 January 2027');
    story.pop();await restored.hooks.get('onHistoryNavigated')();
    assert.equal(restored.temp.get('grounded.clock-day'),'Story day: 2');
    story.push('The following morning, Nora waits.');await restored.hooks.get('onHistoryNavigated')();
    assert.equal(restored.temp.get('grounded.clock-day'),'Story day: 3');
    story[1]='Ten minutes later, Nora returns.';await restored.click('Refresh story time');
    assert.equal(restored.history.get(clockKey).records.at(-1).after.elapsed,10);
});
await check('manual story-day anchor advances across midnight and rebuild restores source without editing it',async()=>{
    const text=['[Location: Hall | 2026-12-02 | 10:00]','Nora waits.'];const app=await open(text);
    await app.set('Date · YYYY-MM-DD','2030-01-31');await app.set('Story day · optional, starts at 1','7');
    await app.set('Local time · HH:mm','23:55');await app.click('Set story time');
    text.push('Ten minutes later, Nora returns.');await app.click('Refresh story time');
    assert.equal(app.temp.get('grounded.clock-day'),'Story day: 8');
    assert.match(app.temp.get('grounded.clock-calendar'),/1 February 2030/);
    await app.click('Rebuild story clock');assert.equal(app.temp.get('grounded.clock-day'),'Story day: 1');
    assert.deepEqual(text,['[Location: Hall | 2026-12-02 | 10:00]','Nora waits.','Ten minutes later, Nora returns.']);
});
await check('fictional day counters work without inventing a calendar or exact morning time',async()=>{
    const app=await open(['[Location: Moon Keep | Day 12 | Evening]','The following morning, Nora waits.']);
    assert.equal(app.temp.get('grounded.clock-day'),'Story day: 13');
    assert.equal(app.temp.get('grounded.clock-calendar'),'Calendar date: unspecified');
    assert.match(app.temp.get('grounded.clock-face'),/morning/);
    const unanchored=await open(['One year later, Nora returns.']);
    assert.match(unanchored.temp.get('grounded.clock-day'),/unspecified/);
    assert.match(unanchored.temp.get('grounded.elapsed-time'),/1 calendar year/);
});
await check('failed or invalid clock saves preserve the previous visible clock',async()=>{
    const text=['[Date: 2026-12-02 | 10:00]','Nora waits.'];const app=await open(text,{failClockWrites:true});
    const before=app.temp.get('grounded.clock-calendar');
    await app.set('Date · YYYY-MM-DD','2030-01-01');await app.click('Set story time');
    assert.match(app.temp.get('grounded.status'),/Could not save story time/);
    assert.equal(app.temp.get('grounded.clock-calendar'),before);
    const valid=await open(text);await valid.set('Story day · optional, starts at 1','0');await valid.click('Set story time');
    assert.match(valid.temp.get('grounded.status'),/story day 1/);
    assert.equal(valid.temp.get('grounded.clock-day'),'Story day: 1');
});
await check('a partial manual correction retains the known date, local time and zone',async()=>{
    const app=await open(['[Date: 2026-12-02 | 10:00 UTC+02:00]','Nora waits.']);
    await app.set('Story day · optional, starts at 1','12');await app.click('Set story time');
    assert.equal(app.temp.get('grounded.clock-day'),'Story day: 12');
    assert.match(app.temp.get('grounded.clock-calendar'),/2 December 2026/);
    assert.equal(app.temp.get('grounded.clock-face'),'Time: 10:00 · UTC+02:00');
});
await check('ordinary, preview and empty continuations do not invent elapsed time or dates',async()=>{
    const app=await open(['Nora waits.']);const before=app.temp.get('grounded.clock-face');
    await app.hooks.get('onGenerationRequested')({continuityId:'clock'});
    await app.hooks.get('onBeforeContextBuild')({dryRun:true,systemPrompt:{active:true,content:'Base'}});
    await app.hooks.get('onResponse')({continuityId:'clock',text:[''],final:true});
    await app.hooks.get('onGenerationEnd')({continuityId:'clock'});
    assert.equal(app.temp.get('grounded.clock-face'),before);
    assert.equal(app.temp.get('grounded.clock-day'),'Story day: 1');
    assert.equal(app.temp.get('grounded.clock-calendar'),'Calendar date: unspecified');
});
if(failures.length)throw Error(failures.length+' clock UI checks failed');

{
    const app = await open(['[Location: Hall | 2026-05-10 | 20:00 UTC+02:00]', 'Mara waits.']);
    const shared = app.messages.filter(message => message.data.type === 'grounded.clock.v1').at(-1);
    assert.equal(shared.target, 'e3f3ec95-e408-4737-8432-b6479d1f9ec6');
    assert.equal(shared.data.time.date, '2026-05-10'); assert.equal(shared.data.time.minute, 1200);
    const missing = await open(['Mara waits.'], { failMessages: true });
    assert.match(missing.temp.get('grounded.story-time'), /Day 1/);
    console.log('PASS: the current story clock is shared with Resonance, and a missing Resonance script is harmless.');
}
