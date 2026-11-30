const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),saved=new Map();
function load(){
 const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
 const ctx={document:{getElementById:el},localStorage:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)},window:{addEventListener(){}}};
 vm.createContext(ctx);vm.runInContext(source,ctx);return {ctx,el};
}
let app=load();
for(const tier of ['basic','intermediate','advanced']){
 const v={['profession_'+tier+'_profession_talent']:'Bag Of Curiosities'};
 assert.equal(app.ctx.calculate(v).bagOfCuriosities,false);
 v['profession_'+tier+'_toggle_8']=true;assert.equal(app.ctx.calculate(v).bagOfCuriosities,true);
}
assert.equal(app.ctx.calculate({profession_basic_ancestral_talent:'Bag Of Curiosities',profession_basic_toggle_9:true}).bagOfCuriosities,false);
assert.equal(app.ctx.calculate({profession_basic_talent_1:'Bag Of Curiosities',profession_basic_toggle_16:true}).bagOfCuriosities,false);
vm.runInContext("tab='Notes';render();",app.ctx);
let html=app.el('editor').innerHTML;
assert(html.includes('data-bag-enabled="false"'));
assert.equal((html.match(/data-key="supply_(?:name|rating)_\d+"/g)||[]).length,36);
assert.equal((html.match(/data-key="supply_(?:name|rating)_\d+"[^>]*disabled/g)||[]).length,36);
const edit=(key,value,type='text')=>{for(const fn of app.el('editor').listeners.input)fn({target:{dataset:{key},value,type}});};
edit('supply_name_7','Blocked');assert.equal(vm.runInContext('current.values.supply_name_7',app.ctx),undefined);
vm.runInContext("current.values.profession_basic_profession_talent='bag of curiosities';current.values.profession_basic_toggle_8=true;render();",app.ctx);
html=app.el('editor').innerHTML;assert(html.includes('data-bag-enabled="true"'));assert(!/data-key="supply_name_18"[^>]*disabled/.test(html));
edit('supply_name_1','Shared Rations');edit('supply_rating_1','4','number');edit('supply_name_18','EXTRA_BAG_18 <script>');edit('supply_rating_18','2','number');
assert.equal(JSON.parse(saved.get('zweihander-forge-v1'))[0].values.supply_rating_18,2);
assert.equal(app.ctx.createLibraryBackup().characters[0].values.supply_name_18,'EXTRA_BAG_18 <script>');
vm.runInContext("tab='Equipment';render();",app.ctx);
assert(/data-key="supply_name_1"[^>]*value="Shared Rations"/.test(app.el('editor').innerHTML));
assert(!app.el('editor').innerHTML.includes('data-key="supply_name_7"'));
edit('supply_name_1','Changed in Equipment');edit('supply_rating_1','3','number');
vm.runInContext("tab='Notes';render();",app.ctx);
assert(/data-key="supply_name_1"[^>]*value="Changed in Equipment"/.test(app.el('editor').innerHTML));
assert(/data-key="supply_rating_1"[^>]*value="3"/.test(app.el('editor').innerHTML));
assert(app.el('editor').innerHTML.includes('EXTRA_BAG_18 &lt;script&gt;'));
assert(!app.ctx.printMarkup().includes('EXTRA_BAG_18'),'Additional supplies remain in Notes');
app=load();vm.runInContext("tab='Notes';render();",app.ctx);assert(app.el('editor').innerHTML.includes('EXTRA_BAG_18 &lt;script&gt;'));
vm.runInContext('current.values.profession_basic_toggle_8=false;render();',app.ctx);
edit('supply_name_1','Blocked Notes edit');edit('supply_name_18','Blocked additional edit');
assert.equal(vm.runInContext('current.values.supply_name_1',app.ctx),'Changed in Equipment');
assert.equal(vm.runInContext('current.values.supply_name_18',app.ctx),'EXTRA_BAG_18 <script>');
vm.runInContext("tab='Equipment';render();",app.ctx);edit('supply_name_1','Still usable');
assert.equal(vm.runInContext('current.values.supply_name_1',app.ctx),'Still usable','The original six Equipment supplies stay usable without the talent');
vm.runInContext("current.values.profession_basic_toggle_8=true;current.locked=true;tab='Notes';render();",app.ctx);
assert.equal((app.el('editor').innerHTML.match(/data-key="supply_(?:name|rating)_\d+"[^>]*disabled/g)||[]).length,36);
edit('supply_name_18','Locked edit');assert.equal(vm.runInContext('current.values.supply_name_18',app.ctx),'EXTRA_BAG_18 <script>');
assert(app.ctx.helpLayout().includes('Bag Of Curiosities'));
console.log('Passed: professional talent gating, 18 supply rows, shared Equipment values, extra-entry persistence/backups, disabled preservation and character locks.');
