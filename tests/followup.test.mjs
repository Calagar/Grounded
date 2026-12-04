import assert from 'node:assert/strict';
import {open} from './runtime.mjs';

const failures=[];
async function check(name, run) {
    try {await run(); console.log('PASS: '+name);}
    catch(error) {failures.push(name); console.error('FAIL: '+name+'\n'+error.message);}
}
await check('a new interaction releases the previous partner',async()=>{
    const app=await open(['[Location: Atrium]','Mira speaks to Ivo.','Mira speaks to Nora.']);
    const rows=app.temp.get('grounded.scene-cast');
    assert.match(rows,/^Mira · present · Mira \+ Nora/m);
    assert.doesNotMatch(rows,/^Ivo ·[^\n]*Ivo \+ Mira/m);
});
await check('departure from the actual location clears presence and partner',async()=>{
    const app=await open(['[Location: Quiet Library]','Nora speaks to Ivo.','Nora leaves the library.']);
    assert.match(app.temp.get('grounded.scene-cast'),/^Nora · away/m);
    assert.doesNotMatch(app.temp.get('grounded.scene-cast'),/^Ivo ·[^\n]*Ivo \+ Nora/m);
});
await check('a quoted multiline location is not a scene transition',async()=>{
    const app=await open(['[Location: Atrium]','Mira says, "The old report reads:\n[Location: Vault]\nShion waits by the door." Ivo waits at the desk.']);
    assert.match(app.temp.get('grounded.scene-heading'),/^Atrium/);
    assert.doesNotMatch(app.temp.get('grounded.scene-cast'),/Shion/);
});
await check('deleting every paragraph clears the clock',async()=>{
    const story=['[Location: Atrium | 2024-02-29 | 10:00 UTC+02:00]','One year later, Nora returns.'];
    const app=await open(story);
    story.length=0;
    await app.hooks.get('onScriptsLoaded')();
    assert.doesNotMatch(app.temp.get('grounded.story-time'),/2025|10:00/);
    assert.equal(app.temp.get('grounded.elapsed-time'),'Explicit elapsed time: 0 minutes');
});
await check('editing a time jump older than forty paragraphs refreshes the clock',async()=>{
    const story=['[Date: 2024-02-29 | 10:00 UTC+02:00]','One year later, Nora arrives.',...Array(50).fill('Nora waits.')];
    const app=await open(story);
    story[1]='Two years later, Nora arrives.';
    await app.click('Refresh story time');
    assert.match(app.temp.get('grounded.story-time'),/^2026-02-28/);
});
await check('rewriting all paragraph identities does not count the same jump twice',async()=>{
    const story=['[Date: 2024-02-29 | 10:00 UTC+02:00]','One year later, Nora arrives.'];
    const app=await open(story);
    story.unshift('The station is quiet.');
    await app.click('Refresh story time');
    assert.match(app.temp.get('grounded.story-time'),/^2025-02-28/);
    assert.equal(app.temp.get('grounded.elapsed-time'),'Explicit elapsed time: 365 days');
});
await check('leaving an object does not establish a departure',async()=>{
    for (const text of ['Nora leaves the library card on the desk.','Nora left the office door open.']) {
        const app=await open(['[Location: Library]','Nora waits at the desk.',text]);
        assert.match(app.temp.get('grounded.scene-cast'),/^Nora · present/m);
    }
});
await check('an explicitly shared departure applies to both named actors',async()=>{
    const app=await open(['[Location: Quiet Library]','Nora speaks to Ivo.','Nora and Ivo leave the library.']);
    assert.match(app.temp.get('grounded.scene-cast'),/^Nora · away/m);
    assert.match(app.temp.get('grounded.scene-cast'),/^Ivo · away/m);
});
await check('quotes spanning paragraphs cannot create actors, time jumps or map places',async()=>{
    const app=await open(['[Location: Atrium | 2024-01-01 | 10:00]', 'Mira says, “The old report reads:',
        '[Location: Vault]', 'One year later, Shion waits by the door.', '[POI: Fake Secret]',
        'That is all.” Ivo waits at the desk.'],{settings:{poiTracking:true,npcLorebook:true}});
    assert.match(app.temp.get('grounded.scene-heading'),/^Atrium/);
    assert.doesNotMatch(app.temp.get('grounded.scene-cast'),/Shion/);
    assert.match(app.temp.get('grounded.story-time'),/^2024-01-01/);
    assert.equal(app.world().places.some(row=>row.name==='Vault'||row.name==='Fake Secret'),false);
});
await check('quoted emoji preserves later header positions',async()=>{
    const app=await open(['Mira says, "🧭 A map."\n[Location: Orbital Dock]\nIvo waits by the hatch.']);
    assert.match(app.temp.get('grounded.scene-heading'),/^Orbital Dock/);
});
await check('literal quoted values in unquoted map headers are preserved',async()=>{
    const app=await open(['[POI: Reading Room | notes: The sign says "Quiet, please." | known to: Alex]',
        '[Location: Reading Room]','Nora waits.'],{settings:{poiTracking:true}});
    assert.match(app.world().places.find(row=>row.name==='Reading Room').notes,/"Quiet, please\."/);
    assert.match(app.temp.get('grounded.scene-heading'),/^Reading Room/);
});
await check('a long skip inside one multi-paragraph section expires earlier tasks',async()=>{
    const app=await open(['[Location: Atrium]\nTavi repairs a lamp beside Esme.\n\nOne year later, Nora waits.']);
    assert.doesNotMatch(app.temp.get('grounded.scene-cast'),/repairs a lamp|Esme \+ Tavi/);
});
await check('manual clock anchors survive refresh, earlier edits, reload and later appended transitions',async()=>{
    const story=['[Date: 2020-01-01 | 10:00 UTC+02:00]','Nora waits.'];
    const app=await open(story);
    await app.set('Date · YYYY-MM-DD','2030-06-01');
    await app.set('Local time · HH:mm','14:00');
    await app.set('UTC offset · e.g. +02:00','+02:00');
    await app.click('Set story time');
    await app.click('Refresh story time');
    assert.match(app.temp.get('grounded.story-time'),/^2030-06-01 · 14:00/);
    story[0]='[Date: 2010-01-01 | 10:00 UTC+02:00]';
    await app.hooks.get('onScriptsLoaded')();
    assert.match(app.temp.get('grounded.story-time'),/^2030-06-01 · 14:00/);
    story[1]+='\nTwo hours later, Nora returns.';
    await app.click('Refresh story time');
    assert.match(app.temp.get('grounded.story-time'),/^2030-06-01 · 16:00/);
    await app.click('Refresh story time');
    assert.equal(app.temp.get('grounded.elapsed-time'),'Explicit elapsed time: 2 hours');
    const reloaded = await open(story,{history:app.history,story:app.story});
    assert.match(reloaded.temp.get('grounded.story-time'),/^2030-06-01 · 16:00/,'A new runtime restores the persisted manual anchor');
    await app.click('Rebuild story clock');
    assert.match(app.temp.get('grounded.story-time'),/^2010-01-01 · 12:00/);
});
await check('removing and restoring a source jump restores the clock without accumulation',async()=>{
    const story=['[Date: 2024-02-29 | 10:00]','One year later, Nora returns.'];
    const app=await open(story);
    await app.click('Refresh story time');
    const jump=story.pop();
    await app.hooks.get('onHistoryNavigated')();
    assert.match(app.temp.get('grounded.story-time'),/^2024-02-29/);
    story.push(jump);
    await app.hooks.get('onHistoryNavigated')();
    assert.match(app.temp.get('grounded.story-time'),/^2025-02-28/);
    assert.equal(app.temp.get('grounded.elapsed-time'),'Explicit elapsed time: 365 days');
});
if(failures.length) throw new Error(failures.length+' follow-up checks failed: '+failures.join('; '));
