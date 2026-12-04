import assert from 'node:assert/strict';
import {open} from './runtime.mjs';
const failures=[];
async function check(name,run){try{await run();console.log('PASS: '+name);}catch(error){failures.push(name);console.error('FAIL: '+name+'\n'+error.stack);}}
await check('reported dialogue openers are not names, including curly apostrophes and old cached entries',async()=>{
    const text=['[Location: Hall]','Please wait. Just stood there. Got told the truth. We\'ll go. We’ll go.'];
    const app=await open(text);
    assert.doesNotMatch(app.temp.get('grounded.scene-cast'),/Please|Just|Got|We.ll/);
    app.history.set('grounded.scene.v1',{place:'Hall',cast:['Please','Just','Got','We’ll'].map(name=>({name,present:true,knowledge:[]})),turn:1,focus:[]});
    await app.hooks.get('onHistoryNavigated')();assert.doesNotMatch(app.temp.get('grounded.scene-cast'),/^(?:Please|Just|Got|We.ll) ·/m);
});
await check('explicit unnamed people receive temporary descriptive labels without guessing gender',async()=>{
    const app=await open(['[Location: Hall]','A stranger approaches. An unnamed man waits. An unfamiliar woman checks a bag. An unknown guard watches the entrance.']);
    const cast=app.temp.get('grounded.scene-cast');
    for(const label of ['Stranger 1','Unknown man 1','Unknown woman 1','Unknown guard 1'])assert.match(cast,new RegExp('^'+label+' · present','m'));
    assert.doesNotMatch(cast,/Please|Unknown man 2/);
});
await check('a definite reference updates one person and a clear second introduction remains distinct',async()=>{
    const app=await open(['[Location: Hall]','A stranger waits. The stranger checks a watch. Another stranger arrives.']);
    const cast=app.temp.get('grounded.scene-cast');
    assert.equal((cast.match(/^Stranger \d+ ·/gm)||[]).length,2);
    assert.match(cast,/Stranger 1 · present · checks a watch/);
    assert.match(cast,/Stranger 2 · present · arrives/);
});
await check('ambiguous references do not select a random person or merge strangers between places',async()=>{
    const app=await open(['[Location: Hall]','A man waits. Another man stands. The man leaves the hall.']);
    assert.equal((app.temp.get('grounded.scene-cast').match(/Unknown man \d+ · present/g)||[]).length,2);
    const moved=await open(['[Location: Hall]','A stranger waits.','[Location: Garden]','The stranger watches a bird.']);
    assert.match(moved.temp.get('grounded.scene-cast'),/Stranger 1 · away/);
    assert.match(moved.temp.get('grounded.scene-cast'),/Stranger 2 · present/);
});
await check('an attributed self-introduction replaces the temporary label without duplicating the person',async()=>{
    const app=await open(['[Location: Hall]','A stranger waits.','The stranger says, "My name is Elias."','The stranger checks the gate.']);
    const cast=app.temp.get('grounded.scene-cast');
    assert.match(cast,/^Elias · present · checks the gate/m);assert.doesNotMatch(cast,/Stranger 1/);
});
await check('introductions and later named actions follow their narrative order within one paragraph',async()=>{
    const app=await open(['[Location: Hall]','A stranger waits. The stranger says, "My name is Elias." Elias checks the gate.']);
    const cast=app.temp.get('grounded.scene-cast');
    assert.match(cast,/^Elias · present · checks the gate/m);assert.doesNotMatch(cast,/Stranger 1/);
    const departed=await open(['[Location: Hall]','An unnamed man waits. The man says, "Call me Tomas." Tomas leaves the hall.']);
    assert.match(departed.temp.get('grounded.scene-cast'),/^Tomas · away · leaves the hall/m);
    assert.doesNotMatch(departed.temp.get('grounded.scene-cast'),/Unknown man/);
});
await check('unattributed and quoted speech cannot create or rename an anonymous person',async()=>{
    const app=await open(['[Location: Hall]','Mira says, "A stranger approaches. Please wait. My name is Elias."','"Just stood there," the note reads.']);
    assert.doesNotMatch(app.temp.get('grounded.scene-cast'),/Stranger|Please|Just|Elias/);
    const ordinary=await open(['[Location: Hall]','A stranger waits.','The stranger says, "I am just tired."']);
    assert.match(ordinary.temp.get('grounded.scene-cast'),/Stranger 1/);assert.doesNotMatch(ordinary.temp.get('grounded.scene-cast'),/tired ·/);
});
await check('temporary labels are scene references, excluded from persistent identity archives and spoken-name directions',async()=>{
    const app=await open(['[Location: Hall]','A stranger waits. Mira checks tickets. Ivo sorts programs.'],{settings:{npcLorebook:true,events:true,chance:100,quietTurns:0}});
    assert.equal([...app.entries.values()].some(e=>e.displayName.startsWith('Stranger ')),false);
    await app.hooks.get('onGenerationRequested')({continuityId:'anonymous'});
    const before=await app.hooks.get('onBeforeContextBuild')({continuityId:'anonymous',systemPrompt:{active:true,content:'Base'}});
    const built=await app.hooks.get('onContextBuilt')({continuityId:'anonymous',messages:[{role:'system',content:before.systemPrompt.content},{role:'user',content:'You wait.'}]});
    assert.match(built.messages[0].content,/temporary label, not a personal name/);
    assert.match(built.messages[0].content,/never print a numbered tracker label/);
    const author=built.messages.find(row=>row.content.startsWith('[GROUNDED_AUTHOR_EVENT_CUE]'));
    assert.doesNotMatch(author.content,/Stranger 1 asks|Stranger 1 needs/);
});
await check('legitimate names that are also common words remain recognized',async()=>{
    const app=await open(['[Location: Hall]','Will waits. May checks a clock. Grace sorts tickets.']);
    for(const name of ['Will','May','Grace'])assert.match(app.temp.get('grounded.scene-cast'),new RegExp('^'+name+' · present','m'));
});
if(failures.length)throw Error(failures.length+' anonymous-person checks failed');
