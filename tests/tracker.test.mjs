import assert from 'node:assert/strict';
import { open } from './runtime.mjs';
const source = [
    '[Location: Central Plaza, Festival Stage]',
    'Benimaru moves near the stage. Shion takes an involuntary step forward. Shuna steps closer. Rimuru watches the crowd.',
    'Guards stand at attention at the entrance. Lord Rimuru’s speech was interrupted.',
    'Or leave. Na go. We\'ll go. Merchants call out their wares. Tempest stand transformed from your memory.'
];
const app = await open(source);
const cast = () => app.temp.get('grounded.scene-cast');
assert.equal(app.temp.get('grounded.scene-heading'), 'Central Plaza, Festival Stage · 4 present');
for (const name of ['Benimaru','Shion','Shuna','Rimuru']) assert.match(cast(), new RegExp('^'+name+' · present','m'));
assert.doesNotMatch(cast(), /^(?:Guards|Lord Rimuru|Or|Na|We'll|Merchants|Tempest) ·/m);
assert.equal((cast().match(/^Rimuru ·/gm)||[]).length, 1);
app.history.set('grounded.scene.v1', { place: 'Old Festival Stage', turn: 4, focus: [], cast: [
    {name:'Or',present:true,group:'',activity:'leave',knowledge:[]},
    {name:'Lord Rimuru',present:true,group:'',activity:'watches',knowledge:[]},
    {name:'Tempest',present:true,group:'',activity:'stand transformed',knowledge:[]}
] });
source.splice(0,source.length,'[Location: Quiet Library]','Nora repairs a lamp. Ivo waits beside Nora.');
await app.hooks.get('onScriptsLoaded')();
assert.equal(app.temp.get('grounded.scene-heading'),'Quiet Library · 2 present');
assert.doesNotMatch(cast(),/Rimuru|Tempest|Shuna|Or ·/);
source.splice(0,source.length,'[Location: Orbital Dock]','Lena waits by the hatch.');
await app.hooks.get('onGenerationRequested')({continuityId:'fresh-scene'});
assert.equal(app.temp.get('grounded.scene-heading'),'Orbital Dock · 1 present');
assert.match(cast(),/^Lena · present/m);
assert.doesNotMatch(cast(),/Nora|Ivo/);
app.finish();
source.splice(0,source.length,'[Location: Quiet Library]','Nora repairs a lamp.');
await app.hooks.get('onHistoryNavigated')();
assert.equal(app.temp.get('grounded.scene-heading'),'Quiet Library · 1 present');
assert.doesNotMatch(cast(),/Lena|Tempest/);
const quoted = await open(['[Location: Museum]','Mira says, "The sign reads [Location: Vault]." Ivo waits by the desk.']);
assert.match(quoted.temp.get('grounded.scene-heading'),/^Museum/);
const offscreen = await open(['[Location: Atrium]','Mira waits by the desk. Mira says, "Shion leaves the room. Lord Rimuru watches the stage." Ivo waits beside Mira.']);
assert.doesNotMatch(offscreen.temp.get('grounded.scene-cast'),/Shion|Rimuru/,'Quoted claims do not establish NPC presence');
const excluded = await open(['[Location: Atrium]','Mira waits. Meridian watches the sky. Ivo waits.'],{settings:{ignoredNames:'Meridian'}});
assert.doesNotMatch(excluded.temp.get('grounded.scene-cast'),/Meridian/);
const noPlayerGrant = await open(['[Location: Atrium]','[POI: Atrium | notes: PRIVATE PLACE | known to: Meridian]'],{settings:{poiTracking:true,ignoredNames:'Meridian'}});
assert.doesNotMatch(noPlayerGrant.hint(),/PRIVATE PLACE/,'An excluded name is not treated as the player');
const emptied=[];
const emptyApp=await open(emptied);
emptyApp.history.set('grounded.scene.v1',{place:'Old Stage',turn:5,focus:[],cast:[{name:'Rimuru',present:true,group:'',activity:'waits',knowledge:[]}]});
await emptyApp.hooks.get('onHistoryNavigated')();
assert.equal(emptyApp.temp.get('grounded.scene-heading'),'No tracked scene yet.');
const privateStory = [
    '[Location: Soundproof Office]',
    'Mira tells Ivo, and only Ivo, the private code ORCHID SEVEN.',
    ...Array.from({length:45}, () => 'The room remains quiet.'),
    '[Location: Atrium]',
    'Mira returns. Ivo returns. Nora waits at the desk. Lena waits beside Nora.'
];
const archive = await open(privateStory, {settings:{npcLorebook:true}});
const archives = [...archive.entries.values()];
assert.match(archives.find(row => row.displayName.startsWith('Ivo ')).text, /heard from Mira: ORCHID SEVEN/);
assert.match(archives.find(row => row.displayName.startsWith('Mira ')).text, /shared with Ivo: ORCHID SEVEN/);
for (const name of ['Nora','Lena']) assert.doesNotMatch(archives.find(row=>row.displayName.startsWith(name+' ')).text,/ORCHID/);
assert.match(archive.temp.get('grounded.scene-read'),new RegExp(`Checked ${privateStory.length} story paragraphs`));
await archive.hooks.get('onGenerationRequested')({continuityId:'archive-knowledge'});
const built=await archive.hooks.get('onContextBuilt')({continuityId:'archive-knowledge',messages:[{role:'assistant',content:'Nora waits.'}]});
assert.match(built.messages[0].content,/Ivo \(present\).*this NPC learned: heard from Mira: ORCHID SEVEN/);
archive.finish();
for (const npcLorebook of [false,true]) {
    const jumped = await open(['[Location: Atrium]', 'Tavi repairs a lamp beside Esme. Mira tells Ivo the private code ORCHID SEVEN.',
        'One year later, Nora waits by the desk.'],{settings:{npcLorebook}});
    const rows = jumped.temp.get('grounded.scene-cast');
    assert.doesNotMatch(rows,/repairs a lamp|Esme \+ Tavi/,'Long skips expire earlier activity and interaction, not knowledge');
    assert.match(jumped.temp.get('grounded.scene-knowledge'),/Ivo: heard from Mira: ORCHID SEVEN/);
}
const prefixed=await open(['[Location: Hall]','Lena waits. Tavi repairs a lamp.','As Lena speaks, Tavi checks a screw. While Lord Rimuru watches, Lena turns to Tavi. As Alex waits, Lena smiles.'],{settings:{playerName:'Alex'}});
assert.match(prefixed.temp.get('grounded.scene-cast'),/^Lena · present/m);
assert.match(prefixed.temp.get('grounded.scene-cast'),/^Rimuru · present/m);
assert.doesNotMatch(prefixed.temp.get('grounded.scene-cast'),/As Lena|While Lord|As Alex|^Alex ·/m);
assert.equal((prefixed.temp.get('grounded.scene-cast').match(/^Lena ·/gm)||[]).length,1);
const exited=await open(['[Location: Community Hall]','Oren checks the microphone. Nora waits.','Oren exits through the main entrance, leaving the door slightly ajar. Nora exits the taxi.']);
assert.match(exited.temp.get('grounded.scene-cast'),/^Oren · away/m);
assert.match(exited.temp.get('grounded.scene-cast'),/^Nora · present/m,'Exiting a vehicle within the scene is not a departure from the scene');
const pronounExit=await open(['[Location: Hall]','Oren checks the microphone. Ivo sorts programs.',
    'Oren returns from the office, keys jangling in his hand. "I am heading out," he announces. "Last one out, please set the alarm." He gives a brief wave and exits through the main entrance, leaving the door slightly ajar behind him.']);
assert.match(pronounExit.temp.get('grounded.scene-cast'),/^Oren · away/m);
assert.match(pronounExit.temp.get('grounded.scene-cast'),/^Ivo · present/m);
for(const ambiguous of ['Oren turns to Ivo. He exits through the main entrance.','Oren waits.','He exits through the main entrance.']){
    const cautious=await open(['[Location: Hall]','Oren waits. Ivo waits.',ambiguous]);
    assert.match(cautious.temp.get('grounded.scene-cast'),/^Oren · present/m);
    assert.match(cautious.temp.get('grounded.scene-cast'),/^Ivo · present/m);
}
console.log('PASS: reported stuck-scene fixture, title and clause-prefix deduplication, collective/filler/place rejection, cached-state replacement, manual edit refresh before continuation, history restoration and quoted-header exclusion.');

const everyday=await open(['[Location: Sealed Office]','Vera checks a ledger. Dorian files it.',
    '[Location: Meridian Station — Atrium]',
    'Nora checks the arrivals board. Ivo sorts luggage beside her. Lena arranges admission tickets. Soren folds programs at the same table. Quentin stacks clean mugs while Rhea pins notices. Oren adjusts a loose sign. Bela checks the gate. Mira sorts keys. Tavi and Esme tighten a display frame. Felix counts chairs.',
    'Lena places the remaining tickets in a neat pile. Soren keeps folding programs beside her.'],{settings:{sceneFocus:12}});
assert.equal(everyday.temp.get('grounded.scene-heading'),'Meridian Station — Atrium · 12 present');
for(const name of ['Nora','Ivo','Lena','Soren','Quentin','Rhea','Oren','Bela','Mira','Tavi','Esme','Felix'])
    assert.match(everyday.temp.get('grounded.scene-cast'),new RegExp('^'+name+' · present','m'));
assert.match(everyday.temp.get('grounded.scene-cast'),/^Vera · away/m);
assert.match(everyday.temp.get('grounded.scene-cast'),/^Dorian · away/m);
assert.match(everyday.temp.get('grounded.scene-cast'),/^Esme · present · Esme \+ Tavi · tighten a display frame/m);
const pairedReturn=await open(['[Location: Workshop]','Tavi works. Esme works.','[Location: Hall]','Tavi and Esme return.']);
assert.match(pairedReturn.temp.get('grounded.scene-cast'),/^Tavi · present/m);
assert.match(pairedReturn.temp.get('grounded.scene-cast'),/^Esme · present/m);
const conditional=await open(['[Location: Hall]','If Lena folds programs, Soren keeps the tickets. Nora remembers how Quentin stacks mugs. Mira says, "Rhea pins notices." Please prepare a drink. Just clean it.']);
assert.doesNotMatch(conditional.temp.get('grounded.scene-cast'),/^(?:Lena|Soren|Quentin|Rhea|Please|Just) ·/m);
console.log('PASS: live twelve-person everyday-task fixture, shared activity and paired returns; quoted, conditional, remembered and filler actions stay excluded.');

const separateOffice=await open(['[Location: Meridian Hotel — Reception Hall]',
    'Mara waits at the table. Vera and Dorian work in the separate security office. Nora waits in another corner of the hall.'],{settings:{sceneFocus:12}});
assert.equal(separateOffice.temp.get('grounded.scene-heading'),'Meridian Hotel — Reception Hall · 2 present');
for(const name of ['Vera','Dorian'])assert.match(separateOffice.temp.get('grounded.scene-cast'),new RegExp('^'+name+' · away','m'));
assert.match(separateOffice.temp.get('grounded.scene-cast'),/^Nora · present/m);
const remote=await open(['[Location: Workshop]','Lena waits in a distant city. A stranger works inside a separate laboratory. Ivo sorts tools at another table.']);
assert.match(remote.temp.get('grounded.scene-cast'),/^Lena · away/m);
assert.match(remote.temp.get('grounded.scene-cast'),/^Stranger 1 · away/m);
assert.match(remote.temp.get('grounded.scene-cast'),/^Ivo · present/m);
const sameNamed=await open(['[Location: Separate Security Office]','Vera works in the separate security office.']);
assert.match(sameNamed.temp.get('grounded.scene-cast'),/^Vera · present/m);
console.log('PASS: explicitly separate or remote rooms do not establish local presence; shared offscreen actions, temporary strangers and same-room/name controls.');
