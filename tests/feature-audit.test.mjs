import assert from 'node:assert/strict';
import {open} from './runtime.mjs';
const failures=[];
async function check(name,run){try{await run();console.log('PASS: '+name);}catch(error){failures.push(name);console.error('FAIL: '+name+'\n'+error.stack);}}
const settingsKey='grounded.settings.v1', sceneKey='grounded.scene.v1';
const base=['[Location: Hall | 2026-12-02 | 23:00 UTC+01:00]','Mira tells Ivo the private code ORCHID SEVEN.','Tavi repairs a lamp beside Esme. Nora checks tickets. Lena waits. Bela counts programs. Oren checks a microphone.'];
async function context(app,action='You wait quietly.'){
    await app.hooks.get('onGenerationRequested')({continuityId:'audit'});
    const before=await app.hooks.get('onBeforeContextBuild')({continuityId:'audit',systemPrompt:{active:true,content:'Baseline'}});
    const built=await app.hooks.get('onContextBuilt')({continuityId:'audit',messages:[{role:'system',content:before?.systemPrompt.content||'Baseline'},{role:'user',content:action},{role:'assistant',content:'Native prefill'}]});
    return built?.messages||[];
}
await check('all-off and paused modes leave generation messages and archive stores alone',async()=>{
    for(const settings of [{realism:false,livingWorld:false,knowledgeBoundaries:false,events:false,gradualRomance:false,adultThemes:true},{paused:true,npcLorebook:true,poiTracking:true,poiLorebook:true}]){
        const app=await open(base,{settings});const stored=structuredClone([...app.history]);
        assert.deepEqual(await context(app),[]);assert.deepEqual([...app.history],stored);
        assert.equal(app.entries.size,0);assert.equal(app.story.has('grounded.seed.v1'),false);
    }
});
await check('world and brutal presets retain the mounted panel and independent relationship settings',async()=>{
    const app=await open(base,{settings:{establishedRomanceOnly:true,adultThemes:false}});
    const firstPanel=app.ui().find(part=>part.type==='text'&&part.text.startsWith('Grounded '));
    await app.click('Busy');await app.click('Brutal realism');
    assert.equal(app.story.get(settingsKey).violence,3);assert.equal(app.story.get(settingsKey).establishedRomanceOnly,true);
    assert.equal(app.story.get(settingsKey).adultThemes,false);
    assert.equal(app.ui().find(part=>part.type==='text'&&part.text.startsWith('Grounded ')),firstPanel);
    const prompt=(await context(app)).filter(row=>row.role==='system').map(row=>row.content).join('\n');
    assert.match(prompt,/ESTABLISHED ROMANCE ONLY/);assert.match(prompt,/INTIMACY OFF/);
});
await check('reactive controls follow presets and archive focus changes through current-value storage bindings',async()=>{
    const app=await open(base);
    for(const id of ['sceneFocus','violence','chance','quietTurns','events','lethal']){
        assert.equal(app.ui().find(p=>p.id==='grounded.'+id+'.value').storageKey,'temp:grounded.controls.'+id);
    }
    await app.click('Brutal realism');assert.equal(app.temp.get('grounded.controls.violence'),3);
    await app.click('Harsh realism');assert.equal(app.temp.get('grounded.controls.violence'),2);
    await app.click('Enable NPC Lorebook archive');assert.equal(app.temp.get('grounded.controls.sceneFocus'),12);
    await app.click('Quiet');assert.equal(app.temp.get('grounded.controls.chance'),10);assert.equal(app.temp.get('grounded.controls.quietTurns'),6);
    const reloaded=await open(base,{story:app.story,history:app.history,entries:app.entries,categories:app.categories});
    assert.equal(reloaded.temp.get('grounded.controls.sceneFocus'),12);assert.equal(reloaded.temp.get('grounded.controls.violence'),2);
});
await check('overnight expires old presence and tasks, retaining private archived knowledge without activating it',async()=>{
    const text=[...base,'The following morning, Nora waits by the desk.'];
    const app=await open(text,{settings:{npcLorebook:true}});
    assert.equal(app.temp.get('grounded.clock-day'),'Story day: 2');
    assert.match(app.temp.get('grounded.scene-cast'),/^Nora · present/m);
    assert.match(app.temp.get('grounded.scene-cast'),/^Tavi · away/m);
    assert.doesNotMatch(app.temp.get('grounded.scene-cast'),/repairs a lamp/);
    const ivo=[...app.entries.values()].find(e=>e.displayName.startsWith('Ivo '));
    assert.match(ivo.text,/ORCHID SEVEN/);assert.equal(ivo.enabled,false);assert.equal(ivo.forceActivation,false);
    const prompt=(await context(app)).filter(row=>row.role==='system').map(row=>row.content).join('\n');
    assert.doesNotMatch(prompt,/ORCHID SEVEN|Tavi \(present\)/);
});
await check('cleared tracker remains cleared with NPC archives after reload until an explicit refresh',async()=>{
    const app=await open(base,{settings:{npcLorebook:true}});await app.click('Clear scene tracker');
    assert.equal(app.history.get(sceneKey).skipBootstrap,true);
    const reloaded=await open(base,{story:app.story,history:app.history,entries:app.entries,categories:app.categories});
    assert.equal(reloaded.temp.get('grounded.scene-heading'),'No tracked scene yet.');
    const prompt=(await context(reloaded)).map(row=>row.content).join('\n');
    assert.doesNotMatch(prompt,/Mira \(present\)/);reloaded.finish();
    await reloaded.click('Refresh scene tracker');assert.match(reloaded.temp.get('grounded.scene-cast'),/^Mira · present/m);
});
await check('a cleared source stays cleared when native reload or Lorebook changes replace history storage',async()=>{
    const app=await open(base,{settings:{npcLorebook:true}});await app.click('Clear scene tracker');
    const lostHistory=await open(base,{story:app.story,history:new Map(),entries:app.entries,categories:app.categories});
    assert.equal(lostHistory.temp.get('grounded.scene-heading'),'No tracked scene yet.');
    assert.match(lostHistory.temp.get('grounded.npc-archive-status'),/0 active in focus/);
    await lostHistory.click('Refresh scene tracker');
    assert.match(lostHistory.temp.get('grounded.scene-cast'),/^Mira · present/m);
    const restored=await open(base,{story:app.story,history:new Map(),entries:app.entries,categories:app.categories});
    assert.match(restored.temp.get('grounded.scene-cast'),/^Mira · present/m);
});
await check('active generation blocks destructive tracker and clock controls',async()=>{
    const app=await open(base);await context(app);const state=structuredClone([...app.history]);
    await app.click('Clear scene tracker');await app.click('Rebuild story clock');await app.click('Set story time');
    assert.deepEqual([...app.history],state);assert.match(app.temp.get('grounded.status'),/Wait for/);
});
await check('map editing and history do not change manual clock anchors or player position',async()=>{
    const text=[...base,'[POI: Garden]'];const app=await open(text,{settings:{poiTracking:true}});
    await app.set('Date · YYYY-MM-DD','2030-01-01');await app.set('Story day · optional, starts at 1','9');await app.click('Set story time');
    const clock=structuredClone(app.history.get('grounded.clock.v1'));const original=structuredClone(text);
    await app.click('Add a place');await app.set('Place name','Harbor Workshop');await app.click('Add place');
    assert.deepEqual(app.history.get('grounded.clock.v1'),clock);assert.deepEqual(text,original);
    await app.hooks.get('onHistoryNavigated')();assert.equal(app.temp.get('grounded.clock-day'),'Story day: 9');
    assert.equal(app.world().places.find(p=>p.id===app.world().current).name,'Hall');
});
await check('story settings, secrets, clock anchors and maps are isolated between runtimes',async()=>{
    const a=await open(base,{settings:{poiTracking:true,npcLorebook:true,establishedRomanceOnly:true}});
    await a.set('Date · YYYY-MM-DD','2035-02-01');await a.click('Set story time');
    const b=await open(['[Location: Moon Keep | Day 4]','Lena waits.']);
    assert.equal(b.entries.size,0);assert.equal(b.world().places.length,0);
    assert.match(b.temp.get('grounded.clock-day'),/4/);assert.equal(b.temp.get('grounded.clock-calendar'),'Calendar date: unspecified');
    assert.doesNotMatch((await context(b)).map(row=>row.content).join('\n'),/ORCHID SEVEN|2035-02-01/);
});
if(failures.length)throw Error(failures.length+' cross-feature audit checks failed');
