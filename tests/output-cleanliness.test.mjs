import assert from 'node:assert/strict';
import {open} from './runtime.mjs';
const failures=[];
async function check(name,run){try{await run();console.log('PASS: '+name);}catch(error){failures.push(name);console.error('FAIL: '+name+'\n'+error.stack);}}
async function stream(parts,final=true,settings={},source='Mira waits.'){
    const app=await open(['[Location: Deck]',source],{settings});
    await app.hooks.get('onGenerationRequested')({continuityId:'clean'});
    const output=[];
    for(let i=0;i<parts.length;i++){
        const params={continuityId:'clean',text:[parts[i]],final:final&&i===parts.length-1,tokenIds:[[i]],logprobs:[[{}]]};
        const result=await app.hooks.get('onResponse')(params);
        if(result){assert.equal(result.text.length,1);assert.equal(result.seenData,1);assert.equal(result.tokenIds.length,1);}
        output.push((result?.text||params.text).join(''));
    }
    return {app,output:output.join('')};
}
await check('a generated standalone Style header is removed at every streamed split without losing surrounding prose',async()=>{
    const raw='Mira waits.\n\n[ Style: next turn, player, prose, long, complex ]\n\nNora checks a clock.';
    const expected='Mira waits.\n\n\nNora checks a clock.';
    for(let at=1;at<raw.length;at++)assert.equal((await stream([raw.slice(0,at),raw.slice(at)])).output,expected,'split '+at);
    assert.equal((await stream([...raw])).output,expected);
});
await check('location headers inline brackets and quoted multiline metadata remain unchanged',async()=>{
    for(const text of ['[Location: Deck]\nMira waits.','Mira reads [Style: formal] on the card.',
        'Mira says, "The card reads:\n[Style: formal]\nThat is all."',
        'Mira says, “The card reads:\n[Style: formal]\nThat is all.”'])assert.equal((await stream([...text])).output,text);
    const continuation='[Style: formal]\nThat is all."';
    assert.equal((await stream([...continuation],true,{},'Mira says, "The card reads:\n')).output,continuation);
});
await check('incomplete oversized and prose-adjacent candidates fail open rather than deleting uncertain text',async()=>{
    for(const text of ['Mira [','[ Sty','[ Style: unfinished','[Style: formal] is printed on the card.',
        '[Style: '+ 'x'.repeat(700)+']\nMira waits.'])assert.equal((await stream([...text])).output,text);
    const partial=await stream(['Mira waits.\n[ Sty'],false);
    const result=await partial.app.hooks.get('onResponse')({continuityId:'clean',text:[],final:true});
    assert.equal(partial.output+(result?.text||[]).join(''),'Mira waits.\n[ Sty');
});
await check('filtering preserves stream slots and token metadata and affects only a new active response',async()=>{
    const app=await open(['[Style: user-authored]\nMira waits.']);
    await app.hooks.get('onGenerationRequested')({continuityId:'clean'});
    const params={continuityId:'clean',text:['Mira waits.\n','[Style: prose]\n','Nora checks tickets.'],final:true,tokenIds:[[1],[2],[3]],logprobs:[[{}],[{}],[{}]]};
    const result=await app.hooks.get('onResponse')(params);
    assert.deepEqual(result.text,['Mira waits.\n','','Nora checks tickets.']);
    assert.equal(result.seenData,3);assert.deepEqual(result.tokenIds,[[1],[],[3]]);
    assert.equal(await app.hooks.get('onResponse')({...params,continuityId:'other'}),undefined);
    await app.hooks.get('onGenerationEnd')({continuityId:'clean'});
    assert.ok(app.logs.some(line=>line.includes('Removed 1 generated style header(s)')));
    const paused=await stream(['[Style: prose]\nMira waits.'],true,{paused:true});
    assert.equal(paused.output,'[Style: prose]\nMira waits.');
});
if(failures.length)throw Error(failures.length+' output-cleanliness checks failed');
