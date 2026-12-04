import assert from 'node:assert/strict';
import {open} from './runtime.mjs';
const failures=[];
async function check(name,run){try{await run();console.log('PASS: '+name);}catch(error){failures.push(name);console.error('FAIL: '+name+'\n'+error.stack);}}
const build=(app,id,messages,dryRun=false)=>app.hooks.get('onContextBuilt')({continuityId:id,messages,dryRun});
const request=(app,id)=>app.hooks.get('onGenerationRequested')({continuityId:id});
const messages=()=>[{role:'system',content:'Baseline'},{role:'user',content:'You wait.'},{role:'assistant',content:'<prefill>'}];
await check('a bounded final continuity cue preserves the submitted player turn and native assistant prefill',async()=>{
    const app=await open(['[Location: Atrium | 2026-12-31 | 23:50 UTC+02:00]','Lena waits. Soren sorts tickets.']);
    await request(app,'a');
    const input=messages(), original=structuredClone(input);
    const result=build(app,'a',input).messages;
    assert.deepEqual(input,original,'Context input objects are not mutated');
    assert.equal(result.at(-1).content,'<prefill>');assert.equal(result.at(-3).content,'You wait.');
    assert.match(result.at(-2).content,/GROUNDED_AUTHOR_CONTINUITY/);
    assert.equal(result.at(-2).role,'system','Ordinary continuity is not an extra user instruction to answer');
    assert.match(result.at(-2).content,/Lena, Soren/);
    assert.match(result.at(-2).content,/2026-12-31 21:50 UTC/);
    assert.ok(result.at(-2).content.length<1800,'The normal continuity cue remains bounded');
    const repeated=build(app,'a',result).messages;
    assert.equal(repeated.filter(row=>/GROUNDED_AUTHOR_(?:CONTINUITY|EVENT_CUE)/.test(row.content)).length,1);
    assert.deepEqual(repeated,result,'Rebuilding the same context does not duplicate or move the player turn');
});
await check('source edits update presence and clock; a separate story inherits neither',async()=>{
    const text=['[Location: Atrium | 2026-12-31 | 23:50 UTC+02:00]','Lena waits. Soren sorts tickets.'];
    const app=await open(text);await request(app,'before');
    text[0]='[Location: Garden | 2027-01-02 | 09:00 UTC-05:00]';text[1]='Nora waits.';
    await request(app,'after');const note=build(app,'after',messages()).messages.at(-2).content;
    assert.match(note,/Garden/);assert.match(note,/Nora/);assert.doesNotMatch(note,/Lena|Soren/);
    assert.match(note,/2027-01-02 14:00 UTC/);
    const separate=await open(['[Location: Library]','Mira waits.']);await request(separate,'new');
    const other=build(separate,'new',messages()).messages.at(-2).content;
    assert.doesNotMatch(other,/Lena|Soren|Nora|2027-01-02|14:00 UTC/);
});
await check('dry context previews, paused, inline and unrelated requests add no final author turn',async()=>{
    const app=await open(['Mira waits.']);await request(app,'real');
    for(const result of [build(app,'real',messages(),true),build(app,'unrelated',messages()),
        app.hooks.get('onContextBuilt')({continuityId:'real',messages:messages(),inlineGeneration:true})])
        assert.ok(!result||!result.messages.some(row=>/GROUNDED_AUTHOR_/.test(row.content)));
    const paused=await open(['Mira waits.'],{settings:{paused:true}});await request(paused,'paused');
    assert.equal(build(paused,'paused',messages()),undefined);
    assert.deepEqual(app.requests,[],'No new permissions or model calls are requested');
});
await check('a native control-only response, at every stream split, preserves the queued event and counters',async()=>{
    for(const raw of ['<|user|>',' \n<|assistant|><|im_end|>\n'])for(let at=1;at<raw.length;at++){
        const app=await open(['Mira waits.'],{settings:{events:true,chance:100,quietTurns:0}});
        await app.click('Request event next');const before=structuredClone(app.history.get('grounded.history.v1'));
        await request(app,'empty');
        let output='';
        for(const [index,text] of [raw.slice(0,at),raw.slice(at)].entries()){
            const result=app.hooks.get('onResponse')({continuityId:'empty',text:[text],final:index===1});
            output+=(result?.text||[text]).join('');
        }
        assert.equal(output,raw,'Literal output is not edited');
        await app.hooks.get('onGenerationEnd')({continuityId:'empty'});
        assert.deepEqual(app.history.get('grounded.history.v1'),before);
        assert.equal(app.history.get('grounded.scene.v1'),undefined);
    }
});
await check('actual prose containing a quoted control token still completes and advances once',async()=>{
    const app=await open(['Mira waits.'],{settings:{events:true,chance:0,quietTurns:0}});await request(app,'prose');
    app.hooks.get('onResponse')({continuityId:'prose',text:['Mira reads "<|user|>" from the card.'],final:true});
    await app.hooks.get('onGenerationEnd')({continuityId:'prose'});
    await app.hooks.get('onGenerationEnd')({continuityId:'prose'});
    assert.equal(app.history.get('grounded.history.v1').turn,1);
});
await check('a hypothetical or remembered disclosure cannot give an NPC a real private code',async()=>{
    for(const text of ['If Nora tells Ivo the private code ORCHID SEVEN, he could open the door.',
        'Unless Nora tells Ivo the private code ORCHID SEVEN, he will wait.',
        'Nora imagines Mira tells Ivo the private code ORCHID SEVEN.',
        'Nora remembers how Mira tells Ivo the private code ORCHID SEVEN.']){
        const app=await open(['[Location: Hall]','Nora waits. Mira waits. Ivo waits.',text]);
        assert.doesNotMatch(app.temp.get('grounded.scene-knowledge'),/ORCHID/,'No actual disclosure: '+text);
    }
    const actual=await open(['[Location: Hall]','Nora tells Ivo the private code ORCHID SEVEN.']);
    assert.match(actual.temp.get('grounded.scene-knowledge'),/Ivo: heard from Nora: ORCHID SEVEN/);
});
if(failures.length)throw Error(failures.length+' continuity checks failed');
