import assert from 'node:assert/strict';
import {open} from './runtime.mjs';
const key='grounded.history.v1';
const failures=[];
async function check(name,run){try{await run();console.log('PASS: '+name);}catch(error){failures.push(name);console.error('FAIL: '+name+'\n'+error.message);}}
async function request(app,id='event-test'){
    await app.hooks.get('onGenerationRequested')({continuityId:id});
    const before=await app.hooks.get('onBeforeContextBuild')({continuityId:id,systemPrompt:{active:true,content:'Baseline'}});
    return before?.systemPrompt.content||'';
}
async function complete(app,id='event-test'){
    await app.hooks.get('onResponse')({continuityId:id,text:['Nora waits.'],final:true});
    await app.hooks.get('onGenerationEnd')({continuityId:id});
}
await check('a selected event asks for an observable development rather than an optional suggestion',async()=>{
    const app=await open(['[Location: Atrium]','Nora waits.'],{settings:{events:true,chance:100,quietTurns:0}});
    const prompt=await request(app);
    assert.match(prompt,/EVENT DIRECTION FOR THIS CONTINUATION/);
    assert.doesNotMatch(prompt,/OPTIONAL EVENT SUGGESTION|Omit it if/);
});
await check('the anti-drought guard bounds eligible failed draws',async()=>{
    for(let seed=1;seed<=30;seed++){
        const app=await open(['Nora waits.'],{seed,settings:{events:true,chance:30,quietTurns:0,eventDroughtGuard:true}});
        let offered=false;
        for(let turn=0;turn<4;turn++){
            const prompt=await request(app,'turn-'+turn);
            offered ||= /EVENT DIRECTION FOR THIS CONTINUATION/.test(prompt);
            await complete(app,'turn-'+turn);
            if(offered)break;
        }
        assert.ok(offered,'An eligible event must be offered by attempt 4 for seed '+seed);
    }
});
await check('request event next bypasses cooldown without a background generation',async()=>{
    const app=await open(['Nora waits.'],{settings:{events:true,chance:0,quietTurns:20}});
    await app.click('Request event next');
    assert.equal(app.history.get(key).requestEvent,true);
    const prompt=await request(app);
    assert.match(prompt,/EVENT DIRECTION FOR THIS CONTINUATION/);
    await complete(app);
    assert.equal(app.history.get(key).requestEvent,false);
});
await check('the panel explains the cooldown',async()=>{
    const app=await open(['Nora waits.'],{settings:{events:true,chance:30,quietTurns:3}});
    assert.match(app.temp.get('grounded.event-state'),/3 completed continuations/);
});
await check('gradual romance remains active with realism and the other modules disabled',async()=>{
    const app=await open(['Nora waits.'],{settings:{realism:false,livingWorld:false,knowledgeBoundaries:false,events:false,poiTracking:false,gradualRomance:true}});
    assert.match(await request(app),/EARNED RELATIONSHIPS/);
});
await check('instant attraction from gifts, fame and performance is explicitly constrained',async()=>{
    const app=await open(['Nora waits.'],{settings:{realism:true,gradualRomance:true}});
    const prompt=await request(app);
    assert.match(prompt,/multiple voluntary encounters/);
    assert.match(prompt,/gifts|performance/);
    assert.match(prompt,/time skip.*romantic/i);
});
await check('established romance only is independent and preserves existing relationships',async()=>{
    const app=await open(['Nora waits.'],{settings:{realism:false,livingWorld:false,knowledgeBoundaries:false,events:false,gradualRomance:false,establishedRomanceOnly:true}});
    const prompt=await request(app);
    assert.match(prompt,/ESTABLISHED ROMANCE ONLY/);
    assert.match(prompt,/Preserve existing mutual relationships/);
});
await check('cooldown counts completed continuations and resets after a supplied direction',async()=>{
    const app=await open(['Nora waits.'],{settings:{events:true,chance:100,quietTurns:3}});
    for(let i=0;i<3;i++){assert.doesNotMatch(await request(app,'wait-'+i),/EVENT DIRECTION FOR THIS CONTINUATION/);await complete(app,'wait-'+i);}
    assert.match(await request(app,'due'),/EVENT DIRECTION FOR THIS CONTINUATION/);
    await complete(app,'due');
    assert.equal(app.history.get(key).quiet,0);
    assert.match(app.temp.get('grounded.event-state'),/3 completed continuations/);
});
await check('zero chance stays off automatically even with the drought guard',async()=>{
    const app=await open(['Nora waits.'],{settings:{events:true,chance:0,quietTurns:0,eventDroughtGuard:true}});
    for(let i=0;i<20;i++){assert.doesNotMatch(await request(app,'zero-'+i),/EVENT DIRECTION FOR THIS CONTINUATION/);await complete(app,'zero-'+i);}
    assert.equal(app.history.get(key).missed,0);
});
await check('cancelled and empty generations preserve a queued event and counters',async()=>{
    const app=await open(['Nora waits.'],{settings:{events:true,chance:30,quietTurns:3}});
    await app.click('Request event next');
    const before=structuredClone(app.history.get(key));
    const first=await request(app,'cancel');
    await app.hooks.get('onResponse')({continuityId:'cancel',text:['Partial text.'],final:false});
    await app.hooks.get('onGenerationEnd')({continuityId:'cancel'});
    assert.deepEqual(app.history.get(key),before);
    const retry=await request(app,'retry');
    assert.equal(retry,first);
    await app.hooks.get('onResponse')({continuityId:'retry',text:[],final:true});
    await app.hooks.get('onGenerationEnd')({continuityId:'retry'});
    assert.deepEqual(app.history.get(key),before);
});
await check('preview and inline/toolbox/background requests do not roll or consume an event',async()=>{
    const app=await open(['Nora waits.'],{settings:{events:true,chance:100,quietTurns:0}});
    await app.click('Request event next');
    const snapshot=structuredClone(app.history.get(key));
    assert.doesNotMatch((await app.hooks.get('onBeforeContextBuild')({dryRun:true,systemPrompt:{active:true,content:'Base'}})).systemPrompt.content,/EVENT DIRECTION FOR THIS CONTINUATION/);
    for(const mode of ['inlineGeneration','toolboxMode','scriptInitiated']){
        await app.hooks.get('onGenerationRequested')({continuityId:mode,[mode]:true});
        await app.hooks.get('onGenerationEnd')({continuityId:mode});
    }
    assert.deepEqual(app.history.get(key),snapshot);
    assert.equal(app.story.has('grounded.seed.v1'),false);
});
await check('all categories disabled and violence limits also apply to requested events',async()=>{
    for(const settings of [
        {environment:false,social:false,opportunity:false,complication:false,crime:false},
        {environment:false,social:false,opportunity:false,complication:false,crime:true,violence:0}
    ]){
        const app=await open(['Nora waits.'],{settings:{events:true,chance:100,quietTurns:0,...settings}});
        await app.click('Request event next');
        assert.match(app.temp.get('grounded.status'),/No eligible event templates/);
        assert.doesNotMatch(await request(app),/EVENT DIRECTION FOR THIS CONTINUATION/);
        assert.match(app.temp.get('grounded.event-state'),/No enabled templates match/);
    }
});
await check('independent chance mode permits a drought, but the guard caps the same seeds',async()=>{
    let found=false;
    for(let seed=1;seed<100&&!found;seed++){
        const app=await open(['Nora waits.'],{seed,settings:{events:true,chance:30,quietTurns:0,eventDroughtGuard:false}});
        let offered=false;
        for(let i=0;i<4;i++){offered ||= /EVENT DIRECTION FOR THIS CONTINUATION/.test(await request(app,'independent-'+i));await complete(app,'independent-'+i);}
        found=!offered;
    }
    assert.ok(found,'Unmodified independent chance remains available');
});
await check('history restoration repeats the same selection without losing pacing state',async()=>{
    const app=await open(['Nora waits.'],{settings:{events:true,chance:100,quietTurns:0}});
    const before=new Map(app.history);
    const prompt=await request(app,'first');await complete(app,'first');
    app.history.clear();for(const [k,v]of before)app.history.set(k,v);
    await app.hooks.get('onHistoryNavigated')();
    assert.equal(await request(app,'restored'),prompt);
});
await check('romance mode precedence and persistence do not silently disable the guard',async()=>{
    const app=await open(['Nora waits.'],{settings:{gradualRomance:true}});
    await app.set('Established romance only · no new romantic partners',true);
    await app.click('Busy');
    const reloaded=await open(['Nora waits.'],{story:app.story,history:app.history});
    const prompt=await request(reloaded);
    assert.match(prompt,/ESTABLISHED ROMANCE ONLY/);assert.doesNotMatch(prompt,/EARNED RELATIONSHIPS/);
    assert.equal(app.story.get('grounded.settings.v1').gradualRomance,true);
});
await check('romance-only mode still enforces the nonsexual setting when adult themes are off',async()=>{
    const app=await open(['Nora waits.'],{settings:{realism:false,livingWorld:false,knowledgeBoundaries:false,events:false,gradualRomance:true,adultThemes:false}});
    const prompt=await request(app);assert.match(prompt,/EARNED RELATIONSHIPS/);assert.match(prompt,/INTIMACY OFF/);
});
await check('an author can cancel a queued event without consuming the cooldown',async()=>{
    const app=await open(['Nora waits.'],{settings:{events:true,chance:100,quietTurns:3}});
    await app.click('Request event next');await app.click('Cancel event request');
    assert.equal(app.history.get(key).requestEvent,false);assert.equal(app.history.get(key).turn,0);
    assert.doesNotMatch(await request(app),/EVENT DIRECTION FOR THIS CONTINUATION/);
});
await check('Text Adventure DO/SAY and Storyteller inputs retain one final event direction after player boundaries',async()=>{
    for(const action of ['You wait beside the stage.','[ Do: You offer Lena a pendant and ask whether she loves you. ]','[ Say: "Do you love me?" ]']){
        const app=await open(['Nora waits. Lena waits.'],{settings:{events:true,chance:100,quietTurns:0}});
        const system=await request(app);
        const params={continuityId:'event-test',messages:[{role:'system',content:system},{role:'user',content:action}]};
        const first=await app.hooks.get('onContextBuilt')(params);
        const second=await app.hooks.get('onContextBuilt')({...params,messages:first.messages});
        const prompt=second.messages.find(row=>row.role==='system').content;
        assert.equal(second.messages.find(row=>row.role==='user').content,action);
        assert.equal((prompt.match(/\[GROUNDED_EVENT_DIRECTION\]/g)||[]).length,1);
        assert.ok(prompt.indexOf('[GROUNDED_EVENT_DIRECTION]')>prompt.indexOf('[/GROUNDED_PLAYER_HANDOFF]'));
        assert.match(prompt,/ordinary reply.*does not by itself fulfill/);
        assert.match(prompt,/For silence, waiting or Continue, OPEN with the concrete event/);
        const cueMessages=second.messages.filter(row=>row.content.startsWith('[GROUNDED_AUTHOR_EVENT_CUE]'));
        assert.equal(cueMessages.length,1);
        assert.match(cueMessages[0].content,/Author direction, not player speech or story history/);
    }
});
await check('a quiet hall does not draw unavailable-witness, reply, stale-search, shift or closing templates without their prerequisites',async()=>{
    const seen=new Set();
    for(let seed=1;seed<=60;seed++){
        const app=await open(['[Location: Community Hall]','Mira waits. Nora sorts tickets. Ivo waits.'],{seed,settings:{events:true,chance:100,quietTurns:0,crime:false}});
        await request(app);await complete(app);seen.add(app.history.get(key).lastCue);
    }
    for(const title of ['A source is available','A reply arrives','A contact attempt misses','A lead has gone stale','A shift changes over','A place is winding down'])assert.equal(seen.has(title),false,title);
    assert.ok(seen.size>5,'Compatible alternative templates remain available');
});
await check('an established unavailable witness can become an eligible source',async()=>{
    let seen=false;
    for(let seed=1;seed<=40&&!seen;seed++){
        const app=await open(['[Location: Hall]','Nora sorts records. A witness has been unreachable by phone.'],{seed,settings:{events:true,chance:100,quietTurns:0,environment:false,social:false,complication:false,crime:false}});
        await request(app);await complete(app);seen=app.history.get(key).lastCue==='A source is available';
    }
    assert.ok(seen);
});
await check('event direction uses an established local NPC activity as its anchor',async()=>{
    const app=await open(['[Location: Hall]','Nora sorts tickets.'],{settings:{events:true,chance:100,quietTurns:0}});
    assert.match(await request(app),/Scene anchor: Nora — last evidenced activity: sorts tickets at Hall/);
    assert.match(await request(app),/do not restart a task already completed/);
    assert.match(await request(app),/do not replace it with an uneventful recap or skip ahead/);
});
await check('concrete practical events use present NPCs without assigning the player or an absent actor a task',async()=>{
    for(let seed=1;seed<=15;seed++){
        const app=await open(['[Location: Hall]','Ivo sorts programs. Nora checks tickets. Alex waits.','Mira leaves the Hall.'],{seed,settings:{playerName:'Alex',events:true,chance:100,quietTurns:0,environment:false,social:false,opportunity:false,complication:true,crime:false}});
        const prompt=await request(app);
        assert.match(prompt,/Concrete local beat to depict now:/);
        const beat=prompt.split('Concrete local beat to depict now:')[1].split(' Resolve the player')[0];
        assert.match(beat,/Ivo/);assert.match(beat,/Nora/);
        assert.doesNotMatch(beat,/Alex|Mira/);
        assert.match(beat,/not an instruction or decision for the player/);
    }
});
await check('an ephemeral author cue precedes the native assistant prefill without changing submitted actions or document text',async()=>{
    const text=['[Location: Hall]','Ivo sorts programs. Nora checks tickets.'];
    const app=await open(text,{settings:{events:true,chance:100,quietTurns:0}});
    const system=await request(app);
    const input=[{role:'system',content:system},{role:'user',content:'You wait silently.'},{role:'assistant',content:'Native adventure prefill'}];
    const result=await app.hooks.get('onContextBuilt')({continuityId:'event-test',messages:input});
    assert.equal(result.messages.at(-1).content,'Native adventure prefill');
    assert.match(result.messages.at(-2).content,/^\[GROUNDED_AUTHOR_EVENT_CUE\]/);
    assert.equal(result.messages.find(row=>row.content==='You wait silently.').role,'user');
    assert.deepEqual(text,['[Location: Hall]','Ivo sorts programs. Nora checks tickets.']);
    const dry=await app.hooks.get('onContextBuilt')({dryRun:true,messages:input});
    assert.equal(dry.messages.some(row=>row.content.startsWith('[GROUNDED_AUTHOR_EVENT_CUE]')),false);
});
await check('player handoff covers repeated speech and coercive invitations without changing the user turn',async()=>{
    const app=await open(['[Location: Grand Gate]',"Rimuru says, \"Help me clean it up. Consider this a non-negotiable invitation.\""],{settings:{playerName:'Adam',events:false,realism:false,livingWorld:false,knowledgeBoundaries:true}});
    const system=await request(app);
    for(const action of ['Continue.','You wait silently.','You say "Help you clean it up?"']){
        const result=await app.hooks.get('onContextBuilt')({continuityId:'event-test',messages:[{role:'system',content:system},{role:'user',content:action}]});
        const instruction=result.messages.find(row=>row.role==='system').content;
        assert.match(instruction,/PLAYER ONLY: Adam/);
        assert.match(instruction,/earlier player speech.*'you repeat'.*'you echo'/);
        assert.match(instruction,/submitted SAY is already the player's utterance/);
        assert.match(instruction,/NPC commands, threats.*do not authorize player agreement, obedience or a reply/);
        assert.match(instruction,/player's question is not an offer, promise or acceptance/);
        assert.match(instruction,/never describe an unanswered demand as an accepted deal/);
        assert.equal(result.messages.find(row=>row.role==='user').content,action);
    }
});
await check('a peaceful scene cannot request unsupported crime or violence even under Brutal settings',async()=>{
    const app=await open(['[Location: Atrium]','Mira sorts mugs. Ivo checks tickets.'],{settings:{events:true,chance:100,quietTurns:0,violence:3,intensity:2,lethal:true}});
    const eligible=app.eligibleEvents('[Location: Atrium]\nMira sorts mugs. Ivo checks tickets.');
    assert.equal(eligible.some(id=>id.startsWith('crime-')),false);
    assert.ok(eligible.includes('split-priorities'));
    const crimeOnly=await open(['[Location: Atrium]','Mira sorts mugs. Ivo checks tickets.'],{settings:{events:true,chance:100,quietTurns:0,violence:3,intensity:2,environment:false,social:false,opportunity:false,complication:false,crime:true}});
    await crimeOnly.click('Request event next');
    assert.doesNotMatch(await request(crimeOnly),/EVENT DIRECTION FOR THIS CONTINUATION/);
    await complete(crimeOnly);assert.equal(crimeOnly.history.get(key).requestEvent,true);
});
await check('current criminal threats enable proportionate events while lethal and betrayal prerequisites remain separate',async()=>{
    const app=await open(['[Location: Road]','Mira waits.'],{settings:{events:true,violence:3,intensity:2,lethal:true}});
    const intimidation=app.eligibleEvents('[Location: Road]\nA robber threatens Mira and demands her purse.');
    assert.ok(intimidation.includes('crime-threat'));assert.ok(intimidation.includes('crime-assault'));
    assert.equal(intimidation.includes('crime-lethal'),false);assert.equal(intimidation.includes('crime-betrayal'),false);
    const armed=app.eligibleEvents('[Location: Road]\nA bandit raises a knife and threatens Mira.');
    assert.ok(armed.includes('crime-lethal'));
    assert.ok(app.eligibleEvents('[Location: Hall]\nA messenger is blackmailing Mira over her divided loyalties.').includes('crime-betrayal'));
    assert.ok(app.eligibleEvents('[Location: Hall]\nMira finds the murdered witness.').includes('crime-murder'));
});
await check('negated quoted offscreen old and resolved threats do not license a new violent event',async()=>{
    const app=await open(['[Location: Atrium]','Mira sorts mugs.'],{settings:{events:true,violence:3,intensity:2,lethal:true}});
    for(const prose of [
        '[Location: Atrium]\nNobody threatens anyone. No bandits or robbers are present. There is no murder or injured witness.',
        '[Location: Atrium]\nMira says, "A bandit raises a knife and threatens Ivo."',
        '[Location: Road]\nA bandit raises a knife and threatens Mira.\n[Location: Atrium]\nMira sorts mugs.',
        '[Location: Road]\nA bandit raises a knife and threatens Mira.\nOne year later, Mira sorts mugs.',
        '[Location: Road]\nA bandit raises a knife and threatens Mira.\nThe conflict is resolved. Mira sorts mugs.',
        '[Location: Atrium]\nYears ago a robber attacked this hall. Mira sorts mugs.'
    ])assert.equal(app.eligibleEvents(prose).some(id=>id.startsWith('crime-')),false,prose);
});
await check('Will and May remain real actor names when evaluating present threats',async()=>{
    const app=await open(['[Location: Road]','Mira waits.'],{settings:{events:true,violence:3,intensity:2,lethal:true}});
    assert.ok(app.eligibleEvents('[Location: Road]\nWill attacks Mira with a knife.').includes('crime-assault'));
    assert.ok(app.eligibleEvents('[Location: Road]\nMay threatens Mira and demands her purse.').includes('crime-assault'));
    assert.equal(app.eligibleEvents('[Location: Road]\nWill may attack Mira tomorrow.').some(id=>id.startsWith('crime-')),false);
});
if(failures.length)throw new Error(failures.length+' event/relationship checks failed: '+failures.join('; '));
