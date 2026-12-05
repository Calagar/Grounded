import assert from 'node:assert/strict';
import {open} from './runtime.mjs';
const failures=[];
async function check(name,run){try{await run();console.log('PASS: '+name);}catch(error){failures.push(name);console.error('FAIL: '+name+'\n'+error.stack);}}
const response=text=>({choices:[{text:JSON.stringify(text)}]});
async function prepare(options={}){
    const text=options.source||['[Location: Hotel Reception]','Mara waits beside Alex.'];
    const app=await open(text,{...options,settings:{knowledgeReview:true,...options.settings}});
    await app.hooks.get('onGenerationRequested')({continuityId:'review'});
    app.hooks.get('onTextAdventureInput')({continuityId:'review',mode:'dialogue',rawInputText:'I used to work in hospitality.'});
    const messages=[{role:'system',content:'Author biography: Alex was a chef and bodyguard. This was not disclosed to Mara.'},
        {role:'assistant',content:text.join('\n')},{role:'user',content:'You say "I used to work in hospitality."'},{role:'assistant',content:'<prefill>'}];
    app.hooks.get('onContextBuilt')({continuityId:'review',messages});
    return {app,text,messages};
}
const emit=(app,text,final)=>app.hooks.get('onResponse')({continuityId:'review',text,final,tokenIds:text.map(()=>[10]),logprobs:text.map(()=>[{}])});
await check('a streamed reply is withheld until one review completes, then released exactly once',async()=>{
    const {app,text}=await prepare();const before=structuredClone(text);
    assert.deepEqual((await emit(app,['Mara asks, '],false)).text,['']);assert.equal(app.reviewCalls.length,0);
    const done=await emit(app,['"What kind of hospitality work?"'],true);
    assert.deepEqual(done.text,['Mara asks, "What kind of hospitality work?"']);assert.deepEqual(done.tokenIds,[[]]);
    assert.equal(app.reviewCalls.length,1);assert.deepEqual(text,before,'No document editing API is used');
    assert.deepEqual((await emit(app,['"What kind of hospitality work?"'],true)).text,['']);assert.equal(app.reviewCalls.length,1);
});
await check('exact minimal replacements handle multiple domains without a hardcoded name or profession list',async()=>{
    for(const [claim,replacement] of [['You were a chef and a bodyguard.','What sort of hospitality work did you do?'],
        ['You have a secret diagnosis.','How have you been feeling?'],['You inherited three million.','What kind of work interests you?'],
        ['Your partner is planning to leave.','How are things at home?']]){
        const draft='Mara says, "'+claim+'" The music continues.';
        const {app}=await prepare({generate:async()=>response({decision:'repair',edits:[{before:claim,after:replacement,reason:'No supported disclosure or witness source.'}]})});
        const result=await emit(app,[draft],true);assert.equal(result.text[0],draft.replace(claim,replacement));
        assert.match(app.temp.get('grounded.knowledge-review'),/1 unsupported passage/);
    }
});
await check('the checker receives author canon separately from the actual current user input and tracked knowledge',async()=>{
    const {app,messages}=await prepare();const before=structuredClone(messages);
    await emit(app,['Mara asks what work Alex did.'],true);
    const [prompt,params]=app.reviewCalls[0];assert.equal(params.model,'glm-4-6');assert.equal(prompt[0].role,'system');
    assert.match(prompt[0].content,/broad disclosure does not establish a more specific private fact/);
    assert.match(prompt[1].content,/"mode":"dialogue"/);assert.match(prompt[1].content,/hospitality/);
    assert.match(prompt[1].content,/Author biography/);assert.deepEqual(messages,before);
});
await check('malformed, ambiguous, overlapping and unresolved results hold a recoverable draft without advancing events',async()=>{
    const drafts=[{decision:'repair',edits:[{before:'absent phrase',after:'',reason:'No source'}]},
        {decision:'repair',edits:[{before:'Mara',after:'',reason:'No source'},{before:'Mara says',after:'',reason:'No source'}]},
        {decision:'pass',edits:[{}]},{decision:'hold',edits:[]}];
    for(const value of drafts){
        const {app}=await prepare({settings:{events:true,chance:100,quietTurns:0},generate:async()=>response(value)});
        await app.click('Request event next');const state=structuredClone(app.history.get('grounded.history.v1'));
        const draft='Mara says, "You have a secret history."';assert.deepEqual((await emit(app,[draft],true)).text,['']);
        assert.equal(app.story.get('grounded.knowledge.held.v1').draft,draft);
        await app.hooks.get('onGenerationEnd')({continuityId:'review'});assert.deepEqual(app.history.get('grounded.history.v1'),state);
        await app.click('View held reply');assert.ok(app.modal().content.some(p=>p.initialValue===draft));
    }
});
await check('a missing model response or quota/storage error does not silently release the unchecked reply',async()=>{
    for(const generate of [async()=>{throw Error('Script token allowance exhausted');},async()=>({choices:[]}),async()=>({choices:[{text:'not JSON'}]})]){
        const {app}=await prepare({generate});const draft='Mara makes an unsupported assertion.';
        assert.deepEqual((await emit(app,[draft],true)).text,['']);assert.equal(app.story.get('grounded.knowledge.held.v1').draft,draft);
    }
});
await check('history navigation supersedes a pending review and never inserts its late result',async()=>{
    let release;const pending=new Promise(resolve=>release=resolve);const {app}=await prepare({generate:()=>pending});
    const result=emit(app,['Mara waits.'],true);await Promise.resolve();
    await app.hooks.get('onHistoryNavigated')();release(response({decision:'pass',edits:[]}));
    assert.deepEqual((await result).text,['']);assert.equal(app.story.has('grounded.knowledge.held.v1'),false);
});
await check('cancelled buffered prose is retained for author review without running the checker',async()=>{
    const {app}=await prepare();await emit(app,['Mara starts a sentence'],false);
    await app.hooks.get('onGenerationEnd')({continuityId:'review'});
    assert.equal(app.reviewCalls.length,0);assert.equal(app.story.get('grounded.knowledge.held.v1').draft,'Mara starts a sentence');
});
await check('control-only responses skip the checker, while disabling the gate restores ordinary streaming',async()=>{
    const {app}=await prepare();assert.deepEqual((await emit(app,['<|user|>'],true)).text,['<|user|>']);assert.equal(app.reviewCalls.length,0);
    const off=await prepare({settings:{knowledgeReview:false}});assert.equal(await emit(off.app,['Mara waits.'],true),undefined);assert.equal(off.app.reviewCalls.length,0);
});
await check('oversized proposed prose is retained in full instead of being silently truncated or released',async()=>{
    const {app}=await prepare();const draft='A'.repeat(31000);assert.deepEqual((await emit(app,[draft],true)).text,['']);
    assert.equal(app.story.get('grounded.knowledge.held.v1').draft,draft);assert.equal(app.reviewCalls.length,0);
});
await check('extra checks are opt-in after migration and disabling knowledge boundaries disables the extra model call',async()=>{
    const story=new Map([['grounded.settings.v1',{events:false,playerName:'Alex'}]]);
    const enabled=await prepare({story});await emit(enabled.app,['Mara waits.'],true);assert.equal(enabled.app.reviewCalls.length,0);
    const legacy=new Map([['grounded.settings.v1',{events:false,playerName:'Alex',knowledgeReview:true}]]);
    const migrated=await prepare({story:legacy});await emit(migrated.app,['Mara waits.'],true);assert.equal(migrated.app.reviewCalls.length,0);
    const off=await prepare({settings:{knowledgeBoundaries:false}});await emit(off.app,['Mara waits.'],true);assert.equal(off.app.reviewCalls.length,0);
});
await check('an empty final flush releases consumed streamed slots once and unrelated script hooks leave the run intact',async()=>{
    const {app}=await prepare();let inserted='';
    for(const chunk of ['Mara ','asks, ','"What work?"']){
        const reply=await emit(app,[chunk],false);assert.equal(reply.seenData,1);inserted+=reply.text.join('');
    }
    await app.hooks.get('onGenerationRequested')({continuityId:'other-script',scriptInitiated:true});
    await app.hooks.get('onGenerationEnd')({continuityId:'other-script'});
    const final=await emit(app,[],true);inserted+=final.text.join('');
    assert.equal(inserted,'Mara asks, "What work?"');assert.equal(app.reviewCalls.length,1);
    assert.equal((await emit(app,[],true)).text.join(''),'');
});
await check('failed status and persistent draft writes retain the latest session draft instead of an older saved one',async()=>{
    const story=new Map([['grounded.settings.v1',{knowledgeReview:true,knowledgeReviewVersion:2,events:false,playerName:'Alex'}],
        ['grounded.knowledge.held.v1',{draft:'Older draft',reason:'Old result',evidence:''}]]);
    const {app}=await prepare({story,failHeldWrites:true,failReviewStatus:true,generate:async()=>{throw Error('Unavailable');}});
    const draft='Mara mentions an unsupported private fact.';const result=await emit(app,[draft],true);
    assert.deepEqual(result.text,['']);await app.click('View held reply');
    assert.ok(app.modal().content.some(p=>p.initialValue===draft));assert.equal(story.get('grounded.knowledge.held.v1').draft,'Older draft');
});
await check('review uses a separate background request while the original editor request remains active',async()=>{
    const {app}=await prepare({generate:async(_messages,_params,_callback,behaviour)=>{
        if(behaviour==='blocking')throw Error('A generation is already in progress');
        assert.equal(behaviour,'background');return response({decision:'pass',edits:[]});
    }});
    assert.deepEqual((await emit(app,['Mara waits.'],true)).text,['Mara waits.']);
    assert.equal(app.story.has('grounded.knowledge.held.v1'),false);
});
await check('a repeated context hook does not duplicate identical guidance when account and story copies share an ID',async()=>{
    const {app}=await prepare();
    const first=app.hooks.get('onBeforeContextBuild')({continuityId:'review',systemPrompt:{active:true,content:'Original system prompt.'}});
    const again=app.hooks.get('onBeforeContextBuild')({continuityId:'review',systemPrompt:first.systemPrompt});
    assert.equal(again,undefined);assert.equal((first.systemPrompt.content.match(/\[GROUNDED_DIRECTOR_V1\]/g)||[]).length,1);
});
await check('a 27-token allowance stops strict mode before main generation, while economy mode remains usable',async()=>{
    const allowance={output:27,wait:180000};
    const app=await open(['[Location: Hall]','Mara waits.'],{settings:{knowledgeReview:true},allowance});
    assert.deepEqual(await app.hooks.get('onGenerationRequested')({continuityId:'low'}),{stopGeneration:true});
    assert.equal(app.reviewCalls.length,0);assert.match(app.temp.get('grounded.knowledge-review'),/27 output tokens/);
    assert.equal(app.toasts.length,1);assert.match(app.toasts[0].message,/did not start this generation/);
    assert.equal(app.toasts[0].options.autoClose,false);
    await app.set('Extra model checks · optional',false);
    assert.equal(await app.hooks.get('onGenerationRequested')({continuityId:'economy'}),undefined);
    assert.match(app.temp.get('grounded.review-mode'),/Economy/);
});
await check('strict checking fits its request to available output and preflights uncached input',async()=>{
    const allowance={output:400,input:10000,needed:1500};const {app}=await prepare({allowance});
    await emit(app,['Mara waits.'],true);assert.equal(app.reviewCalls[0][1].max_tokens,400);
    const other={output:2048,input:120,needed:500};const second=await prepare({allowance:other});
    assert.deepEqual((await emit(second.app,['Mara waits.'],true)).text,['Mara waits.'],'An allowance shortage releases the paid reply');
    assert.equal(second.app.reviewCalls.length,0);assert.equal(second.app.story.has('grounded.knowledge.held.v1'),false);
    assert.match(second.app.temp.get('grounded.knowledge-review'),/without the extra check.*500 new input tokens.*120 available/);
    assert.match(second.app.toasts.at(-1).message,/inserted this reply without the extra model check/);
});
await check('long evidence is shortened to fit the input allowance instead of skipping the check',async()=>{
    const canon='Author biography: Alex was a chef and bodyguard. '+'Background detail. '.repeat(1500);
    const history=Array.from({length:40},(_,i)=>'Paragraph '+i+': '+'Mara and Alex talk about the weather. '.repeat(40));
    const allowance={output:2048,input:6000,needed:messages=>Math.ceil(JSON.stringify(messages).length/4)};
    const app=await open(['[Location: Hall]','Mara waits.'],{settings:{knowledgeReview:true},allowance});
    await app.hooks.get('onGenerationRequested')({continuityId:'review'});
    app.hooks.get('onTextAdventureInput')({continuityId:'review',mode:'dialogue',rawInputText:'I used to work in hospitality.'});
    app.hooks.get('onContextBuilt')({continuityId:'review',messages:[{role:'system',content:canon},
        ...history.map(content=>({role:'assistant',content})),{role:'user',content:'You say "I used to work in hospitality."'}]});
    assert.deepEqual((await emit(app,['Mara nods.'],true)).text,['Mara nods.']);
    assert.equal(app.reviewCalls.length,1);const evidence=app.reviewCalls[0][0][1].content;
    assert.ok(JSON.stringify(app.reviewCalls[0][0]).length/4<=6000);
    assert.match(evidence,/omittedOrShortenedEarlierContext/);assert.match(evidence,/Author biography/);
    assert.match(evidence,/Paragraph 39/);assert.match(evidence,/hospitality/);
});
await check('allowance depletion during a response releases the reply with a warning instead of holding it',async()=>{
    const allowance={output:2048};const {app}=await prepare({allowance});allowance.output=27;
    const draft='Mara waits beside the window.';assert.deepEqual((await emit(app,[draft],true)).text,[draft]);
    assert.equal(app.reviewCalls.length,0);assert.equal(app.story.has('grounded.knowledge.held.v1'),false);
    assert.match(app.temp.get('grounded.knowledge-review'),/without the extra check/);
});
await check('a held reply can be checked again and inserted, inserted unchanged, or discarded',async()=>{
    const hold=async generate=>{const {app,text}=await prepare({generate});
        assert.deepEqual((await emit(app,['Mara says, "You were a chef."'],true)).text,['']);
        await app.hooks.get('onGenerationEnd')({continuityId:'review'});return {app,text};};
    let verdict={decision:'hold',edits:[]};
    const first=await hold(async()=>response(verdict));
    verdict={decision:'repair',edits:[{before:'You were a chef.',after:'What work did you do?',reason:'No disclosure.'}]};
    await first.app.click('View held reply');await first.app.click('Check again and insert');
    assert.deepEqual(first.app.appended,['Mara says, "What work did you do?"']);
    assert.equal(first.app.story.get('grounded.knowledge.held.v1'),null);assert.match(first.text.at(-1),/What work did you do/);
    const second=await hold(async()=>response({decision:'hold',edits:[]}));
    await second.app.click('View held reply');await second.app.click('Check again and insert');
    assert.deepEqual(second.app.appended,[]);assert.ok(second.app.story.get('grounded.knowledge.held.v1').draft);
    await second.app.click('Insert without checking');assert.deepEqual(second.app.appended,['Mara says, "You were a chef."']);
    const third=await hold(async()=>response({decision:'hold',edits:[]}));
    await third.app.click('View held reply');await third.app.click('Discard held reply');
    assert.deepEqual(third.app.appended,[]);assert.equal(third.app.story.get('grounded.knowledge.held.v1'),null);
    await third.app.click('View held reply');assert.ok(third.app.modal().content.some(p=>/No held reply/.test(p.text||'')));
});
await check('new strict-mode opt-in survives reload and older hosts without allowance APIs retain compatibility',async()=>{
    const text=['[Location: Hall]','Mara waits.'];const app=await open(text);
    await app.set('Extra model checks · optional',true);
    assert.equal(app.story.get('grounded.settings.v1').knowledgeReviewVersion,2);
    const reloaded=await prepare({story:app.story,noBudgetAPI:true});await emit(reloaded.app,['Mara waits.'],true);
    assert.equal(reloaded.app.reviewCalls.length,1);assert.equal(reloaded.app.reviewCalls[0][1].max_tokens,640);
});
await check('token estimation supplies the same explicit model and messages as the actual checker',async()=>{
    const {app}=await prepare();
    assert.deepEqual((await emit(app,['Mara waits by the desk.'],true)).text,['Mara waits by the desk.']);
    assert.equal(app.tokenCountCalls.length,1);
    assert.equal(app.tokenCountCalls[0].model,app.reviewCalls[0][1].model);
    assert.deepEqual(app.tokenCountCalls[0].messages,app.reviewCalls[0][0]);
});
await check('held replies show a persistent actionable notification and failed notifications cannot release prose',async()=>{
    for (const failToast of [false,true]) {
        const {app}=await prepare({failToast,generate:async()=>{throw new Error('Review service unavailable');}});
        assert.deepEqual((await emit(app,['Mara waits by the desk.'],true)).text,['']);
        assert.equal(app.story.get('grounded.knowledge.held.v1').draft,'Mara waits by the desk.');
        if (!failToast) {
            assert.match(app.toasts[0].message,/Review service unavailable.*View held reply/);
            assert.equal(app.toasts[0].options.autoClose,false);
        } else assert.match(app.logs.join('\n'),/Could not show review notification/);
    }
});
await check('context hooks without a current run or continuity ID do not throw',async()=>{
    const app=await open(['[Location: Hall]','Mara waits.']);
    assert.equal(app.hooks.get('onBeforeContextBuild')({}),undefined);
    assert.equal(app.hooks.get('onContextBuilt')({messages:[{role:'system',content:'x'}]}),undefined);
});
if(failures.length)throw Error(failures.length+' knowledge-review checks failed');
