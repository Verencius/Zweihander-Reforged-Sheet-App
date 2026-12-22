const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes=new Map(),el=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',value:'',removeAttribute(){},addEventListener(){}});return nodes.get(id);};
let downloaded,blob;
const ctx={Blob,setTimeout(fn){fn()},URL:{createObjectURL(value){blob=value;return 'blob:test'},revokeObjectURL(){}},document:{getElementById:el,createElement(){return {click(){downloaded=this.download}}}},localStorage:{getItem(){return null}},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const hero={name:'Alina',portrait:'data:image/png;base64,AAAA',personal_age_group:'young',personal_ancestry:'Human',personal_gender:'woman',profession_basic_name:'Physician',profession_basic_toggle_8:true,profession_advanced_name:'Unpurchased profession',personal_season_of_birth:'winter',personal_place_of_birth:'Town',personal_upbringing:'rural',personal_social_class:'low',personal_patron_deity:'the Raven',personal_height:'short',personal_build:'slight',personal_hair_color:'black',personal_eye_color:'green',personal_complexion:'pale',personal_distinguishing_marks:'a scar',personal_death:'the bridge collapsed',inner_strength:'PRIVATE STRENGTH',tragic_flaw:'PRIVATE FLAW',character_notes:'PRIVATE NOTES',character_backstory:'PRIVATE BACKSTORY'};
const result=ctx.createAlchemyCharacterExport(hero);
const armed=ctx.createAlchemyCharacterExport({...hero,attribute_brawn:35,brawn_bonus_custom:2,
 profession_basic_toggle_1:true,profession_basic_skill_1:'Athletics',profession_basic_skill_2:'Handling',
 weapon_name_1:'Sword',weapon_skill_1:'M',weapon_active_1:true,weapon_damage_1:'[CB]+1D6',
 weapon_name_3:'Bow',weapon_skill_3:'R',weapon_active_3:false,weapon_damage_type_3:'P',
 weapon_load_3:'3',weapon_distance_3:'Far',weapon_qualities_3:'Sharp',weapon_status_3:'PRIVATE'});
assert.equal(armed.abilityScores.length,14);
assert.equal(armed.abilityScores.find(a=>a.name==='Brawn').value,35);
assert.equal(armed.abilityScores.find(a=>a.abbreviation==='BB').value,5);
assert.equal(armed.skills.length,21);
assert.equal(armed.skills.find(s=>s.name==='Athletics (Brawn)').value,45);
assert.equal(armed.skills.find(s=>s.name==='Handling (Brawn)').value,35);
const advanced=ctx.createAlchemyCharacterExport({attribute_brawn:35,profession_basic_attribute:'Brawn +5%',profession_basic_toggle_7:true,
 profession_basic_toggle_1:true,profession_basic_skill_1:'Athletics',profession_advanced_toggle_1:true,profession_advanced_skill_1:'Athletics'});
assert.equal(advanced.abilityScores.find(a=>a.name==='Brawn').value,40);
assert.equal(advanced.abilityScores.find(a=>a.name==='BB').value,4);
assert.equal(advanced.skills.find(s=>s.name==='Athletics (Brawn)').value,60);
assert(!result.sheetData);
const list=Object.fromEntries(armed.sheetData.entries).list_1;
assert.equal(list.$type,'map');
const rows=Array.from(list.entries,([,row])=>Object.fromEntries(row.entries));
assert.equal(rows.length,2);
assert.equal(rows[0].text_10,'[CB]+1D6');
assert.deepEqual(rows[1],{text_7:'Bow',dropdown_1:'R — Ranged',text_9:'Far',text_10:'',dropdown_2:'P — Peril',text_12:'3',text_13:'Sharp'});
assert(!/PRIVATE|active|status/i.test(JSON.stringify(armed)));
assert.equal(result.imageUri,hero.portrait);assert.equal(result.isBackstoryPublic,true);assert.equal(result.isNPC,false);assert.equal(result.systemKey,'custom');assert.equal(result.sheetId,'6a1caa6066700e624831593b');
assert(result.description.startsWith('My name is Alina and I’m a Physician.'));assert(result.description.endsWith('the bridge collapsed. Yet I lived to tell the tale.'));assert.equal(result.description.split('\n\n').length,3);assert(!JSON.stringify(result).includes('PRIVATE'));assert(!result.description.includes('Unpurchased'));
assert.equal(ctx.createAlchemyCharacterExport({}).name,'Survivor');assert(!Object.hasOwn(ctx.createAlchemyCharacterExport({portrait:'javascript:bad'}),'imageUri'));assert(ctx.alchemyBiography({name:'<script>**x**'}).includes('\\<script\\>\\*\\*x\\*\\*'));assert(ctx.alchemyBiography({}).endsWith('is shrouded in the fog of war. Yet I lived to tell the tale.'));
vm.runInContext('current.locked=true',ctx);const before=vm.runInContext('JSON.stringify(current)',ctx);el('export-alchemy').onclick();assert.match(downloaded,/ - Alchemy - .*\.json$/);assert.equal(vm.runInContext('JSON.stringify(current)',ctx),before,'Export must not change even a locked survivor');
blob.text().then(text=>{assert.equal(JSON.parse(text).isBackstoryPublic,true);console.log('Passed: Alchemy Survivor attributes, bonuses, skill advances, weapons, embedded avatar, generated public story, private-data exclusion, escaping, fallbacks and non-mutating download.');}).catch(error=>{console.error(error);process.exitCode=1;});
