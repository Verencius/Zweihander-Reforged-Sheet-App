/* GM Companion extends the unmodified Character Forge runtime and exchange contract. */
const GM_KEY='zweihander-gm-companion-v1';
const GM_VERSION=1;
const gmId=()=>blank().id;
const gmEmpty=()=>({version:GM_VERSION,campaignId:'',sessionId:'',sceneId:'',campaigns:{},sessions:[],scenes:[],codex:[],characterNotes:{},campaignDetails:{}});
function gmValidate(data){
 if(!data||data.version!==GM_VERSION||!Array.isArray(data.sessions)||!Array.isArray(data.scenes)||!Array.isArray(data.codex)||!data.campaigns||typeof data.campaigns!=='object'||Array.isArray(data.campaigns))throw Error('Unsupported or invalid GM database.');
 if(data.characterNotes!==undefined&&(!data.characterNotes||typeof data.characterNotes!=='object'||Array.isArray(data.characterNotes)||Object.entries(data.characterNotes).some(([id,note])=>['__proto__','constructor','prototype'].includes(id)||typeof note!=='string'||note.length>20000)))throw Error('Invalid GM character notes.');
 if(data.campaignDetails!==undefined){if(!data.campaignDetails||typeof data.campaignDetails!=='object'||Array.isArray(data.campaignDetails))throw Error('Invalid campaign details.');for(const [id,d] of Object.entries(data.campaignDetails)){if(['__proto__','constructor','prototype'].includes(id)||!d||typeof d.description!=='string'||d.description.length>20000||!Array.isArray(d.antagonists)||d.antagonists.length>1000)throw Error('Invalid campaign details.');const antagonistIds=new Set();for(const a of d.antagonists){if(!a||typeof a.id!=='string'||!a.id||antagonistIds.has(a.id)||typeof a.name!=='string'||!a.name.trim()||a.name.length>100||typeof a.description!=='string'||a.description.length>20000)throw Error('Invalid antagonist.');antagonistIds.add(a.id);}}}
 const ids=new Set(),text=(v,max=20000)=>typeof v==='string'&&v.length<=max;
 for(const key of ['campaignId','sessionId','sceneId'])if(!text(data[key],200))throw Error('Invalid GM selection.');
 for(const record of [...data.sessions,...data.scenes,...data.codex]){if(!record||!text(record.id,200)||!record.id||ids.has(record.id))throw Error('Invalid or duplicate GM record ID.');ids.add(record.id);}
 const roster=r=>r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).every(k=>!['__proto__','constructor','prototype'].includes(k))&&Object.values(r).every(v=>typeof v==='boolean');
 for(const [id,r] of Object.entries(data.campaigns))if(!text(id,200)||['__proto__','constructor','prototype'].includes(id)||!roster(r))throw Error('Invalid campaign roster.');
 for(const s of data.sessions){if(!text(s.name,100)||!s.name.trim()||!text(s.campaignId,200)||!text(s.notes)||(s.summary!==undefined&&!text(s.summary))||(s.locked!==undefined&&typeof s.locked!=='boolean')||!roster(s.active)||!Array.isArray(s.creatures))throw Error('Invalid session.');for(const c of s.creatures)if(!c||!text(c.id,200)||!c.id||ids.has(c.id)||!text(c.name,100)||!text(c.notes)||!Number.isFinite(c.initiative))throw Error('Invalid session creature.');else ids.add(c.id);}
 for(const s of data.scenes){if(!data.sessions.some(x=>x.id===s.sessionId)||!text(s.name,100)||!s.name.trim()||!text(s.notes)||!roster(s.enabled)||(s.incapacitated!==undefined&&!roster(s.incapacitated))||!Number.isInteger(s.round)||s.round<1||!text(s.turn,200)||!s.scores||typeof s.scores!=='object'||Array.isArray(s.scores)||Object.keys(s.scores).some(k=>['__proto__','constructor','prototype'].includes(k))||Object.values(s.scores).some(v=>!Number.isFinite(v)))throw Error('Invalid scene.');}
 for(const e of data.codex)if(!['trait','creature'].includes(e.kind)||!text(e.name,100)||!e.name.trim()||!text(e.description)||!text(e.stats)||!text(e.traits)||!Number.isFinite(e.initiative)||typeof e.locked!=='boolean')throw Error('Invalid GM Codex entry.');
 return JSON.parse(JSON.stringify({...data,characterNotes:data.characterNotes||{},campaignDetails:data.campaignDetails||{}}));
}
let gm=gmEmpty(),gmLoadError='';
try{const raw=localStorage.getItem(GM_KEY);if(raw)gm=gmValidate(JSON.parse(raw));}catch(error){gmLoadError=error.message;}
let gmDraft=null,gmSearch='',gmKind='all';
function gmSave(){
 if(gmLoadError){$('status').textContent='GM autosave blocked: '+gmLoadError+' Export or restore a GM backup before continuing.';return false;}
 try{localStorage.setItem(GM_KEY,JSON.stringify(gm));$('status').textContent='GM data saved on this device';return true;}catch{$('status').textContent='GM data could not be saved. Export a GM backup now.';return false;}
}
function gmCampaign(){return campaigns.find(c=>c.id===gm.campaignId);}
function gmSession(){return gm.sessions.find(s=>s.id===gm.sessionId&&s.campaignId===gm.campaignId);}
function gmSessionLocked(){return gmSession()?.locked===true;}
function gmScene(){return gm.scenes.find(s=>s.id===gm.sceneId&&s.sessionId===gmSession()?.id);}
function gmCampaignCharacters(){return characters.filter(c=>c.campaignId===gm.campaignId&&gmCampaign());}
function gmCampaignActive(c){return gmCampaignCharacters().some(member=>member.id===c.id);}
function gmParticipants(){const session=gmSession();if(!session)return [];return [
 ...gmCampaignCharacters().filter(gmCampaignActive).map(c=>({id:c.id,name:c.values.name||'Unnamed survivor',kind:'Character',initiative:calculate(c.values).initiative.total,character:c})),
 ...session.creatures.map(c=>({...c,kind:'Creature'}))].filter(c=>session.active[c.id]===true);}
function gmSceneParticipants(){const scene=gmScene();if(!scene)return [];return gmParticipants().filter(c=>scene.enabled[c.id]===true).map(c=>({...c,score:scene.scores[c.id]??c.initiative})).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));}
function gmOrder(){const scene=gmScene();return gmSceneParticipants().filter(c=>scene.incapacitated?.[c.id]!==true);}
function gmSetIncapacitated(id,value){
 if(gmSessionLocked())return false;
 const scene=gmScene(),participants=gmSceneParticipants();if(!scene||!participants.some(p=>p.id===id))return false;
 const previous=gmOrder(),index=previous.findIndex(p=>p.id===scene.turn);scene.incapacitated??={};scene.incapacitated[id]=!!value;
 if(value&&scene.turn===id){const next=[...previous.slice(index+1),...previous.slice(0,index)].find(p=>scene.incapacitated[p.id]!==true);scene.turn=next?.id||'';}
 gmReconcileTurn();gmSave();render();return true;
}
function gmInitiativeRows(){const scene=gmScene(),participants=gmSceneParticipants();if(!scene||!participants.length)return '<p class="gm-empty">Enable session participants in a scene to start tracking turns.</p>';
 return `<ol class="gm-turns">${participants.map(p=>{const incapacitated=scene.incapacitated?.[p.id]===true;return `<li class="${scene.turn===p.id?'gm-current-turn':''} ${incapacitated?'gm-incapacitated':''}"><div class="gm-turn-identity"><strong>${esc(p.name)}</strong><small>${p.kind}${incapacitated?' · Incapacitated':scene.turn===p.id?' · Current turn':''}</small></div><label class="gm-incapacitated-control"><input type="checkbox" data-gm-incapacitated="${esc(p.id)}" aria-label="Incapacitated: ${esc(p.name)}" ${incapacitated?'checked':''} ${gmSessionLocked()?'disabled':''}>Incapacitated</label><label class="gm-turn-score">Initiative<input type="number" min="-999" max="999" step="1" data-gm-score="${esc(p.id)}" value="${p.score}" ${gmSessionLocked()?'disabled':''}></label>${gmButton('turn','Set turn',p.id,incapacitated||gmSessionLocked())}</li>`;}).join('')}</ol>${gmOrder().length?'':'<p class="muted">All scene participants are incapacitated. Clear a checkbox to resume turns.</p>'}`;
}
function gmReconcileTurn(){if(gmSessionLocked())return;const scene=gmScene(),order=gmOrder();if(scene&&!order.some(p=>p.id===scene.turn))scene.turn=order[0]?.id||'';}
function gmChoose(kind,id){
 if(kind==='campaign'){gm.campaignId=campaigns.some(c=>c.id===id)?id:'';gm.sessionId=gm.sessions.find(s=>s.campaignId===gm.campaignId)?.id||'';gm.sceneId=gm.scenes.find(s=>s.sessionId===gm.sessionId)?.id||'';}
 if(kind==='session'){gm.sessionId=gm.sessions.find(s=>s.id===id&&s.campaignId===gm.campaignId)?.id||'';gm.sceneId=gm.scenes.find(s=>s.sessionId===gm.sessionId)?.id||'';}
 if(kind==='scene')gm.sceneId=gm.scenes.find(s=>s.id===id&&s.sessionId===gm.sessionId)?.id||'';
 gmReconcileTurn();gmSave();render();
}
function gmCreate(kind,name){
 name=String(name||'').trim().slice(0,100);if(!name)return false;
 if(kind==='campaign'){const c=addCampaign(name);if(!c)return false;gmChoose('campaign',c.id);return true;}
 if(kind==='session'&&gmCampaign()){const s={id:gmId(),campaignId:gm.campaignId,name,notes:'',summary:'',locked:false,active:{},creatures:[]};gm.sessions.push(s);gm.sessionId=s.id;gm.sceneId='';}
 else if(kind==='scene'&&gmSession()&&!gmSessionLocked()){const s={id:gmId(),sessionId:gm.sessionId,name,notes:'',enabled:{},incapacitated:{},scores:{},round:1,turn:''};gm.scenes.push(s);gm.sceneId=s.id;}
 else return false;
 gmSave();render();return true;
}
function gmToggle(scope,id,active){
 if(gmSessionLocked())return false;
 const c=gmCampaignCharacters().find(c=>c.id===id),session=gmSession(),scene=gmScene();
 if(scope==='session'&&session&&(c&&gmCampaignActive(c)||session.creatures.some(c=>c.id===id)))session.active[id]=!!active;
 else if(scope==='scene'&&scene&&gmParticipants().some(c=>c.id===id))scene.enabled[id]=!!active;
 else return false;
 gmReconcileTurn();gmSave();render();return true;
}
function gmNext(){if(gmSessionLocked())return false;const scene=gmScene(),order=gmOrder();if(!scene||!order.length)return false;const i=order.findIndex(p=>p.id===scene.turn);if(i===order.length-1)scene.round++;scene.turn=order[(i+1)%order.length].id;gmSave();render();return true;}
function gmAddCreature(id){const entry=gm.codex.find(e=>e.id===id&&e.kind==='creature'),session=gmSession();if(!entry||!session||gmSessionLocked())return false;const c={id:gmId(),name:entry.name,initiative:entry.initiative,notes:[entry.description,entry.stats,entry.traits].filter(Boolean).join('\n\n')};session.creatures.push(c);session.active[c.id]=true;gmSave();render();return true;}
function gmToggleSessionLock(){const session=gmSession();if(!session)return false;session.locked=!session.locked;gmSave();render();return true;}
function gmSetSessionSummary(value){const session=gmSession();if(!session||session.locked)return false;session.summary=String(value??'').slice(0,20000);return gmSave();}
function gmSetSessionNotes(scope,value){const record=scope==='session'?gmSession():scope==='scene'?gmScene():null;if(!record||gmSessionLocked())return false;record.notes=String(value??'').slice(0,20000);const saved=gmSave(),panel=$('gm-session-summary');if(panel)panel.outerHTML=gmSessionSummaryLayout();return saved;}
function gmSetScore(id,score){const scene=gmScene();if(!scene||gmSessionLocked()||!gmSceneParticipants().some(p=>p.id===id)||!Number.isInteger(score)||score< -999||score>999)return false;scene.scores[id]=score;gmSave();render();return true;}
function gmResetRound(){const scene=gmScene();if(!scene||gmSessionLocked())return false;scene.round=1;scene.turn=gmOrder()[0]?.id||'';gmSave();render();return true;}
function gmSetTurn(id){const scene=gmScene();if(!scene||gmSessionLocked()||!gmOrder().some(p=>p.id===id))return false;scene.turn=id;gmSave();render();return true;}
function gmSessionStatsLayout(){if(!gmSession())return '';const scene=gmScene();return `<section class="gm-session-stats" aria-label="Session stats"><h4>Session stats</h4><div class="gm-metrics"><div><strong>${gmCampaignCharacters().length}</strong>Active in campaign</div><div><strong>${gmParticipants().length}</strong>Active in session</div><div><strong>${gmOrder().length}</strong>Enabled in scene</div><div><strong>${scene?.round||'—'}</strong>Current round</div></div><p class="muted">${scene?'Scene: '+esc(scene.name):'No scene selected.'}</p></section>`;}
function gmSessionSummaryLayout(){const session=gmSession();if(!session)return '';const scenes=gm.scenes.filter(s=>s.sessionId===session.id),heroes=gmCampaignCharacters().filter(c=>session.active[c.id]),foes=session.creatures.filter(c=>session.active[c.id]);
 return `<section id="gm-session-summary" class="card gm-session-summary"><div class="gm-title"><div><p class="eyebrow">${esc(session.name)}</p><h3>Session summary${session.locked?' · Locked':''}</h3></div>${gmButton('session-lock',session.locked?'Unlock session':'Lock session')}</div>${gmSessionStatsLayout()}<label>Session recap<textarea data-gm-session-summary="${esc(session.id)}" maxlength="20000" placeholder="What happened, key decisions, discoveries, outcomes, and loose ends for next time…" ${session.locked?'disabled':''}>${esc(session.summary||'')}</textarea></label><div class="gm-columns"><div><h4>Attending heroes</h4><p>${heroes.map(c=>esc(c.values.name||'Unnamed survivor')).join(', ')||'No heroes selected.'}</p><h4>Active foes</h4><p>${foes.map(c=>esc(c.name)).join(', ')||'No foes selected.'}</p></div><div><h4>Session notes</h4><p class="gm-pre">${esc(session.notes||'No session notes recorded.')}</p></div></div><h4>Scenes</h4>${scenes.map(scene=>`<article class="gm-session-scene"><h4>${esc(scene.name)}</h4><p class="muted">Round ${scene.round}</p><p class="gm-pre">${esc(scene.notes||'No scene notes recorded.')}</p></article>`).join('')||'<p class="muted">No scenes recorded.</p>'}</section>`;
}
function gmButton(action,label,id='',disabled=false){return `<button type="button" data-gm-action="${action}" data-gm-id="${esc(id)}" ${disabled?'disabled':''}>${esc(label)}</button>`;}
function gmCheck(scope,id,checked,disabled=false){disabled=disabled||gmSessionLocked();return `<input type="checkbox" aria-label="${esc(scope+' participation')}" data-gm-toggle="${scope}" data-gm-id="${esc(id)}" ${checked?'checked':''} ${disabled?'disabled':''}>`;}
function gmSelector(kind,label,items,value,disabled=false){return `<label>${label}<select data-gm-select="${kind}" ${disabled?'disabled':''}><option value="">Select ${kind}</option>${items.map(i=>`<option value="${esc(i.id)}" ${i.id===value?'selected':''}>${esc(i.name)}</option>`).join('')}</select></label>`;}
function gmCreateForm(kind,disabled=false){disabled=disabled||(kind==='scene'&&gmSessionLocked());return `<form class="gm-create" data-gm-create="${kind}"><label>New ${kind}<input name="name" aria-label="New ${kind} name" maxlength="100" required ${disabled?'disabled':''}></label><button ${disabled?'disabled':''}>Create ${kind}</button></form>`;}
function gmWorkspace(){const campaign=gmCampaign(),session=gmSession(),scene=gmScene(),members=gmCampaignCharacters(),participants=gmParticipants(),order=gmOrder();
 return `<div class="gm-workspace"><section class="card gm-context"><div class="gm-title"><div><p class="eyebrow">THE GAME MASTER’S TABLE</p><h3>Campaign desk</h3></div><div class="actions">${gmButton('export','Export GM backup')}${gmButton('restore','Restore GM backup')}${session?gmButton('session-lock',session.locked?'Unlock session':'Lock session')+'<a class="gm-summary-link" href="#gm-session-summary">Session summary</a>':''}</div></div><div class="gm-context-rows"><div class="gm-context-row">${gmSelector('session','Session',gm.sessions.filter(s=>s.campaignId===gm.campaignId),gm.sessionId,!campaign)}${gmCreateForm('session',!campaign)}</div><div class="gm-context-row">${gmSelector('scene','Scene',gm.scenes.filter(s=>s.sessionId===session?.id),gm.sceneId,!session)}${gmCreateForm('scene',!session)}</div></div>${session?.locked?'<p class="muted">Session locked. Unlock it to change its notes, attendance, scenes or initiative.</p>':''}</section>

 <div class="gm-columns"><section class="card"><h3>Campaign roster</h3><p class="muted">Campaign membership is set in Heroes. Select attending characters for this session.</p>${!campaign?'<p>Select or create a campaign to begin.</p>':members.length?`<div class="gm-table-wrap"><table class="gm-table"><thead><tr><th>Character</th><th>Session</th></tr></thead><tbody>${members.map(c=>`<tr><td><div class="gm-roster-identity">${gmButton('character',c.values.name||'Unnamed survivor',c.id)}${highestProfession(c.values,'')?`<span class="gm-roster-profession"> · ${esc(highestProfession(c.values,''))}</span>`:''}</div></td><td>${gmCheck('session',c.id,!!session?.active[c.id],!session||!gmCampaignActive(c))}</td></tr>`).join('')}</tbody></table></div>`:'<p>No characters assigned yet.</p>'}${gmButton('gallery','Open Heroes')}</section>
 <section class="card"><h3>Session roster</h3><p class="muted">Enable participants in this scene to include them in initiative. Other scenes keep their own selection.</p>${!session?'<p>Create or select a session.</p>':`<div class="gm-table-wrap"><table class="gm-table"><thead><tr><th>Participant</th><th>Scene</th><th></th></tr></thead><tbody>${participants.map(p=>`<tr><td>${esc(p.name)}<small>${p.kind} · Initiative ${p.initiative}</small></td><td>${gmCheck('scene',p.id,!!scene?.enabled[p.id],!scene)}</td><td>${p.kind==='Creature'?gmButton('creature-off','Sit out',p.id,gmSessionLocked()):''}</td></tr>`).join('')||'<tr><td colspan="3">Mark campaign characters as active in this session.</td></tr>'}</tbody></table></div><label>Add creature from GM Codex<select id="gm-creature-select" ${gmSessionLocked()?'disabled':''}><option value="">Choose creature</option>${gm.codex.filter(e=>e.kind==='creature').map(e=>`<option value="${esc(e.id)}">${esc(e.name)}</option>`).join('')}</select></label>${gmButton('add-creature','Add to session','',gmSessionLocked())}<details><summary>All session creatures (${session.creatures.length})</summary>${session.creatures.map(c=>`<div class="gm-creature-instance"><label>${gmCheck('session',c.id,!!session.active[c.id])} ${esc(c.name)}</label><details><summary>Stat block</summary><p class="gm-pre">${esc(c.notes)}</p></details></div>`).join('')||'<p class="muted">Add a creature in GM Codex first.</p>'}</details><label>Session notes<textarea data-gm-notes="session" ${gmSessionLocked()?'disabled':''}>${esc(session.notes)}</textarea></label>`}</section></div>
 <section class="card gm-initiative"><div class="gm-title"><div><p class="eyebrow">${esc(scene?.name||'NO SCENE SELECTED')}</p><h3>Initiative tracker${scene?' · Round '+scene.round:''}</h3></div><div class="actions">${gmButton('next','Next turn','',!order.length||gmSessionLocked())}${gmButton('reset','Reset round','',!scene||gmSessionLocked())}</div></div><p class="muted">Highest initiative first; ties sort by name. Values start with the character’s calculated initiative and can be overridden for this scene. Incapacitated heroes and foes stay listed but are skipped during turns.</p>${gmInitiativeRows()}${scene?`<label>Scene notes<textarea data-gm-notes="scene" ${gmSessionLocked()?'disabled':''}>${esc(scene.notes)}</textarea></label>`:''}</section>${gmSessionSummaryLayout()}</div>`;
}
function gmCodexList(){const entries=gm.codex.filter(e=>(gmKind==='all'||e.kind===gmKind)&&[e.name,e.description,e.stats,e.traits].join(' ').toLowerCase().includes(gmSearch.toLowerCase()));return entries.map(e=>`<article class="card"><div class="gm-title"><div><p class="eyebrow">${e.kind==='trait'?'TRAIT':'CREATURE'}${e.locked?' · LOCKED':''}</p><h3>${esc(e.name)}</h3></div><div class="actions">${gmButton('edit-entry','Edit',e.id,e.locked)}${gmButton('lock-entry',e.locked?'Unlock':'Lock',e.id)}${gmButton('remove-entry','Remove',e.id,e.locked)}${e.kind==='creature'?gmButton('use-creature','Add to session',e.id,!gmSession()||gmSessionLocked()):''}</div></div><p class="gm-pre">${esc(e.description)}</p>${e.kind==='creature'?`<p><strong>Initiative:</strong> ${e.initiative}</p><p class="gm-pre">${esc(e.stats)}</p><p class="gm-pre">${esc(e.traits)}</p>`:''}</article>`).join('')||'<div class="card gm-empty">No matching entries. Add a trait or creature to build your GM Codex.</div>';}
function gmCodexLayout(){const d=gmDraft;return `<section><div class="card"><div class="gm-title"><div><p class="eyebrow">GAME MASTER REFERENCE</p><h3>GM Codex</h3></div><div class="actions">${gmButton('new-trait','New trait')}${gmButton('new-creature','New creature')}${gmButton('export-codex','Export GM Codex')}${gmButton('import-codex','Import GM Codex')}</div></div><p class="muted">Traits and creatures are kept separately from the shared Player Codex. Creature additions create independent session copies.</p><div class="fields"><label>Search<input id="gm-search" type="search" value="${esc(gmSearch)}" placeholder="Name, description or traits"></label><label>Category<select id="gm-kind">${['all','trait','creature'].map(k=>`<option value="${k}" ${gmKind===k?'selected':''}>${k==='all'?'All entries':k==='trait'?'Traits':'Creatures'}</option>`).join('')}</select></label></div></div>${d?`<form id="gm-entry-form" class="card"><h3>${d.id?'Edit':'New'} ${d.kind}</h3><div class="fields"><label>Name<input name="name" maxlength="100" required value="${esc(d.name)}"></label>${d.kind==='creature'?`<label>Initiative<input name="initiative" type="number" min="-999" max="999" step="1" value="${d.initiative}"></label>`:''}</div><label>Description<textarea name="description" maxlength="20000">${esc(d.description)}</textarea></label>${d.kind==='creature'?`<label>Stat block<textarea name="stats" maxlength="20000" placeholder="Attributes, attacks, damage and peril thresholds…">${esc(d.stats)}</textarea></label><label>Traits<textarea name="traits" maxlength="20000" placeholder="Trait names and effects…">${esc(d.traits)}</textarea></label>`:''}<div class="actions"><button class="primary">Save entry</button>${gmButton('cancel-entry','Cancel')}</div></form>`:''}<div id="gm-codex-list">${gmCodexList()}</div></section>`;}
function gmSaveEntry(values){if(!gmDraft)return false;const existing=gm.codex.find(e=>e.id===gmDraft.id);if(existing?.locked)return false;const entry={...gmDraft,...values,id:gmDraft.id||gmId(),name:String(values.name||'').trim(),initiative:Number(values.initiative)||0,locked:false};if(!entry.name)throw Error('Enter an entry name.');gmValidate({...gm,codex:[...gm.codex.filter(e=>e.id!==entry.id),entry]});if(existing)gm.codex[gm.codex.indexOf(existing)]=entry;else gm.codex.push(entry);gmDraft=null;gmSave();render();return true;}
function gmDownload(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name+' - '+exportTimestamp()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function gmBackup(){return {format:'zweihander-gm-backup',version:1,database:databaseMetadata(),createdAt:new Date().toISOString(),forge:createLibraryBackup(),gm:JSON.parse(JSON.stringify(gm))};}
function gmRestore(data){
 migrateDatabaseDocument(data);if(data.format!=='zweihander-gm-backup'||data.version!==1)throw Error('Choose a GM Companion backup.');
 const next=gmValidate(data.gm);planBackupRestore(data.forge,[],[]);const f=data.forge;
 const campaignIds=new Set(f.campaigns.map(c=>c.id));
 // Deleted characters can remain in historical rosters; derived rosters ignore them.
 for(const s of next.sessions)if(!campaignIds.has(s.campaignId))throw Error('Backup has a missing campaign.');
 if(!window.confirm('Replace all characters, Player Codex, campaigns and GM data with this backup? Export your current GM backup first.'))return false;
 characters=JSON.parse(JSON.stringify(f.characters));campaigns=JSON.parse(JSON.stringify(f.campaigns));referenceEntries=validateReferenceEntries(f.referenceLibrary||[]);referenceLibraries=collectReferenceLibraryNames(referenceEntries,f.referenceLibraryNames||[]);referenceLibraryLocks=f.referenceLibraryLocks||[];referenceLibraryMetadata=libraryMetadataRecords(referenceLibraries,f.referenceLibraryMetadata||[]);current=characters.find(c=>c.id===f.activeCharacterId)||characters[0]||blank();gm=next;gmLoadError='';gmDraft=null;persist();gmSave();tab='Campaign Desk';render();return true;
}
function gmImportCodex(data){migrateDatabaseDocument(data);if(data.format!=='zweihander-gm-codex'||data.version!==1)throw Error('Choose a GM Codex export.');const checked=gmValidate({...gmEmpty(),codex:data.entries});let added=0;for(const e of checked.codex){const same=gm.codex.find(x=>x.kind===e.kind&&x.name===e.name&&x.description===e.description&&x.stats===e.stats&&x.traits===e.traits&&x.initiative===e.initiative);if(same)continue;gm.codex.push({...e,id:gmId()});added++;}gmSave();render();return added;}
function gmCampaignDetails(){return gm.campaignDetails?.[gm.campaignId]||{description:'',antagonists:[]};}
function gmSetCampaignDescription(value){if(!gmCampaign())return false;gm.campaignDetails??={};gm.campaignDetails[gm.campaignId]={...gmCampaignDetails(),description:String(value||'').slice(0,20000)};return gmSave();}
function gmRenameCampaign(value){const campaign=gmCampaign(),name=String(value||'').trim().slice(0,100);if(!campaign||!name)throw Error('Enter a campaign name.');if(campaigns.some(c=>c.id!==campaign.id&&c.name.toLowerCase()===name.toLowerCase()))throw Error('A campaign with that name already exists.');campaign.name=name;persist();render();return true;}
function gmAddAntagonist(name,description){if(!gmCampaign())return false;name=String(name||'').trim().slice(0,100);if(!name)throw Error('Enter an antagonist name.');const details=gmCampaignDetails();if(details.antagonists.length>=1000)throw Error('This campaign already has 1000 antagonists.');gm.campaignDetails??={};gm.campaignDetails[gm.campaignId]={...details,antagonists:[...details.antagonists,{id:gmId(),name,description:String(description||'').slice(0,20000)}]};gmSave();render();return true;}
function gmRemoveAntagonist(id){if(!gmCampaign())return false;const details=gmCampaignDetails();if(!details.antagonists.some(a=>a.id===id))return false;gm.campaignDetails??={};gm.campaignDetails[gm.campaignId]={...details,antagonists:details.antagonists.filter(a=>a.id!==id)};gmSave();render();return true;}
function gmAntagonistsCard(){const details=gmCampaignDetails();return `<article class="card"><h3>Antagonists</h3><p class="muted">The people, factions, and forces opposing the heroes in this campaign.</p>${details.antagonists.map(a=>`<div class="gm-antagonist"><div class="gm-title"><h4>${esc(a.name)}</h4>${gmButton('remove-antagonist','Remove',a.id)}</div><p class="gm-pre">${esc(a.description)}</p></div>`).join('')||'<p class="muted">No antagonists yet.</p>'}<form id="gm-antagonist-add"><label>Antagonist name<input name="name" maxlength="100" required></label><label>Motives and description<textarea name="description" maxlength="20000" placeholder="What do they want? How do they threaten the heroes?"></textarea></label><button>Add antagonist</button></form></article>`;}
function gmAntagonistsLayout(){const campaign=gmCampaign();return `<section class="gm-designer gm-antagonists-page" aria-label="Antagonists">${campaign?`<p class="muted">Campaign: ${esc(campaign.name)}</p>${gmAntagonistsCard()}`:'<article class="card"><h3>Antagonists</h3><p>Select a campaign in the sidebar, or create one in Campaign Designer, to manage its antagonists.</p></article>'}</section>`;}
function gmDesignerLayout(){const campaign=gmCampaign(),details=gmCampaignDetails(),sessions=gm.sessions.filter(s=>s.campaignId===campaign?.id);
 return `<section class="gm-designer" aria-label="Campaign Designer"><article class="card"><p class="eyebrow">PREPARE YOUR NEXT STORY</p><details ${campaigns.length?'':'open'}><summary>Create campaign</summary><form id="gm-campaign-create"><label>Campaign name<input name="name" maxlength="100" required></label><label>Campaign description<textarea name="description" maxlength="20000" placeholder="Premise, setting, stakes, and the story you want to tell…"></textarea></label><button class="primary">Create campaign</button></form></details></article>${campaign?`<article class="card"><h3>${esc(campaign.name)}</h3><form id="gm-campaign-rename" class="gm-create"><label>Campaign name<input name="name" maxlength="100" value="${esc(campaign.name)}" required></label><button>Save name</button></form><label>Campaign description<textarea data-gm-campaign-description="${esc(campaign.id)}" maxlength="20000" placeholder="Premise, setting, stakes, and the story you want to tell…">${esc(details.description)}</textarea></label></article><div class="gm-columns"><article class="card"><h3>Sessions</h3>${sessions.map(s=>`<div class="gm-session-plan"><h4>${esc(s.name)}</h4><p class="gm-pre">${esc(s.notes||'No session notes yet.')}</p><p class="muted">${gm.scenes.filter(scene=>scene.sessionId===s.id).length} scenes</p><p class="muted">${s.locked?'Locked session':'Unlocked session'}</p>${s.summary?`<p class="gm-pre">${esc(s.summary)}</p>`:''}${gmButton('open-session','Open session',s.id)}</div>`).join('')||'<p class="muted">No sessions created for this campaign.</p>'}${gmCreateForm('session')}<p class="muted">Open a session on Campaign Desk to plan scenes, select attending heroes, and run initiative.</p></article>${gmAntagonistsCard()}</div>`:'<article class="card gm-empty">Create a campaign to describe its story, add antagonists, and prepare sessions.</article>'}</section>`;
}
function gmSetCharacterNotes(id,value){
 if(!characters.some(c=>c.id===id)||['__proto__','constructor','prototype'].includes(id))return false;
 gm.characterNotes??={};gm.characterNotes[id]=String(value).slice(0,20000);return gmSave();
}
function gmCharacterDescription(v,html=false){
 const clean=value=>String(value??'').replace(/\s+/g,' ').trim();
 const imported=value=>html?'<strong>'+esc(value)+'</strong>':value;
 const sentence=value=>/[.!?](?:<\/strong>)?$/.test(value)?value:value+'.';
 const join=parts=>parts.length<2?parts.join(''):parts.slice(0,-1).join(', ')+' and '+parts.at(-1);
 const article=value=>/^[aeiou]/i.test(value)?'an':'a';
 const gender=clean(v.personal_gender).toLowerCase();
 const pronouns=gender==='female'?{subject:'She',object:'her',possessive:'Her',be:'is',past:'was',have:'has',bear:'bears',self:'herself'}:gender==='male'?{subject:'He',object:'him',possessive:'His',be:'is',past:'was',have:'has',bear:'bears',self:'himself'}:{subject:'They',object:'them',possessive:'Their',be:'are',past:'were',have:'have',bear:'bear',self:'themself'};
 const subject=pronouns.subject.toLowerCase(),possessive=pronouns.possessive.toLowerCase();
 const name=clean(v.name),authored=clean(v.personal_description||v.description);
 if(authored)return imported(authored);
 const age=clean(v.personal_age_group).toLowerCase(),ancestry=clean(v.personal_ancestry).toLowerCase(),person=({female:'woman',male:'man'})[gender]||gender;
 const parts=[age,ancestry,person].filter(Boolean),identity=parts.join(' '),place=clean(v.personal_place_of_birth),lines=[];
 const hero=name?imported(name):'This survivor';
 if(identity)lines.push(sentence(`${hero} is ${article(identity)} ${parts.map(imported).join(' ')}${place?' from '+imported(place):''}`));
 else if(place)lines.push(sentence(`${hero} comes from ${imported(place)}`));
 const social=clean(v.personal_social_class),upbringing=clean(v.personal_upbringing);
 if(social||upbringing){const home=({nobility:'noble',lowborn:'lowborn',burgher:'burgher'})[social.toLowerCase()]||social.toLowerCase();lines.push(sentence('Raised'+(home?' in '+article(home)+' '+imported(home)+' household':'')+(upbringing?' with '+article(upbringing)+' '+imported(upbringing.toLowerCase())+' upbringing':'')));}
 const stature=join([clean(v.personal_height),clean(v.personal_build)].filter(Boolean).map(imported));
 const features=join([v.personal_complexion?article(clean(v.personal_complexion))+' '+imported(clean(v.personal_complexion))+' complexion':'',v.personal_hair_color?imported(clean(v.personal_hair_color))+' hair':'',v.personal_eye_color?imported(clean(v.personal_eye_color))+' eyes':''].filter(Boolean));
 if(stature||features)lines.push(sentence(pronouns.subject+' '+(stature?pronouns.be+' '+stature+(features?', with '+features:''):pronouns.have+' '+features)));
 const marks=clean(v.personal_distinguishing_marks);if(marks)lines.push(sentence(pronouns.subject+' '+pronouns.bear+' '+imported(marks)));
 const patron=clean(v.personal_patron_deity);if(patron)lines.push(sentence(pronouns.possessive+' faith lies with '+imported(patron)));
 const death=clean(v.personal_death);if(death){const hook=death.replace(/\bI am\b/gi,subject+' '+pronouns.be).replace(/\bI was\b/gi,subject+' '+pronouns.past).replace(/\bI have\b/gi,subject+' '+pronouns.have).replace(/\bmyself\b/gi,pronouns.self).replace(/\bmine\b/gi,gender==='male'?'his':gender==='female'?'hers':'theirs').replace(/\bmy\b/gi,possessive).replace(/\bme\b/gi,pronouns.object).replace(/\bI\b/g,subject);lines.push(sentence(pronouns.possessive+' life changed when '+imported(hook.replace(/^(The|A|An)\b/,word=>word.toLowerCase()))));}
 return lines.join(' ');
}
function gmOpenCharacter(id){const character=characters.find(c=>c.id===id);if(!character)return false;current=character;rememberCurrentCharacter();tab='Character Details';render();return true;}
function gmStepCharacter(step){const index=characters.findIndex(c=>c.id===current.id),next=index+step;if(index<0||next<0||next>=characters.length)return false;return gmOpenCharacter(characters[next].id);}
function gmCharacterDetailNavigation(){const index=characters.findIndex(c=>c.id===current.id);if(index<0)return '';return `<nav class="card gm-character-navigation" aria-label="Character navigation"><div class="actions">${gmButton('character-roster','Back to roster')}${gmButton('previous-character','Previous character','',index===0)}${gmButton('next-character','Next character','',index===characters.length-1)}</div><label>Switch character<select data-gm-character-switch="true">${characters.map(c=>`<option value="${esc(c.id)}" ${c.id===current.id?'selected':''}>${esc(c.values.name||'Unnamed survivor')}</option>`).join('')}</select></label></nav>`;}
function gmCharacterRoster(){return `<section class="gm-character-roster"><div class="card"><h3>Character roster</h3><p class="muted">${characters.length} imported ${characters.length===1?'hero':'heroes'}. Open a character to read their full summary and add GM notes.</p></div>${characters.map(c=>{const v=c.values,name=v.name||'Unnamed survivor',portrait=portraitSource(v.portrait),description=gmCharacterDescription(v),preview=description.length>260?description.slice(0,257).trimEnd()+'…':description,campaign=campaigns.find(p=>p.id===c.campaignId);return `<article class="card gm-character-roster-row"><div class="gm-roster-portrait">${portrait?`<img src="${esc(portrait)}" alt="${esc(name)} portrait" width="96" height="96">`:'<span role="img" aria-label="No portrait">⚔</span>'}</div><div><h3>${esc(name)}</h3><p class="muted">${esc([highestProfession(v,''),campaign?.name||'Unassigned'].filter(Boolean).join(' · '))}</p><p>${esc(preview||'No description recorded.')}</p></div>${gmButton('character','View details',c.id)}</article>`;}).join('')||`<article class="card"><p>No characters yet. Import heroes to build your roster.</p>${gmButton('gallery','Open Heroes')}</article>`}</section>`;}
function gmCharacterSummary(){
 if(!characters.length)return `<section class="card"><h3>No characters yet</h3><p>Import a character from Character Forge to view their summary and add GM notes.</p>${gmButton('import-character','Import character')}</section>`;
 const v=current.values,portrait=portraitSource(v.portrait),name=v.name||'Unnamed survivor';
 const card=(title,value)=>`<article class="card"><h3>${title}</h3><p class="gm-pre">${esc(String(value??'').trim()||'Not recorded.')}</p></article>`;
 return `<section class="gm-character-summary"><article class="card gm-character-hero"><div class="gm-character-portrait">${portrait?`<img src="${esc(portrait)}" width="256" height="256" alt="${esc(name)} portrait">`:'<div class="gm-portrait-placeholder" role="img" aria-label="No character portrait">⚔<span>No portrait</span></div>'}</div><div><p class="eyebrow">CHARACTER SUMMARY</p><h2>${esc(name)}</h2><p class="muted">${esc(highestProfession(v,''))}</p><h3>Description</h3><p class="gm-pre">${gmCharacterDescription(v,true)||'No character description recorded. Import a character from Character Forge to see their details.'}</p></div></article>${String(v.character_backstory||'').trim()?card('Backstory',v.character_backstory):''}<div class="gm-columns">${card('Inner strength',v.inner_strength)}${card('Tragic flaw',v.tragic_flaw)}${card('Renowns',v.reputation_text)}${card('Goals',v.personal_goals)}</div><article class="card"><h3>GM notes</h3><p class="muted">Your notes about ${esc(name)}. Saved separately from the player’s character and included in GM backups.</p><label for="gm-character-notes">Notes about this character</label><textarea id="gm-character-notes" data-gm-character-notes="${esc(current.id)}" maxlength="20000" placeholder="Secrets, motivations, relationships, and hooks for future sessions…">${esc(gm.characterNotes?.[current.id]||'')}</textarea></article></section>`;
}
const gmOriginalBackup=createLibraryBackup;
createLibraryBackup=function(){const backup=gmOriginalBackup();if(!characters.length)backup.activeCharacterId=null;return backup;};
removeCharacter=function(id){
 const character=characters.find(c=>c.id===id);if(!character)return false;
 if(character.locked){$('status').textContent='Unlock this character before removing it.';return false;}
 const name=character.values.name||'Unnamed survivor';
 if(!window.confirm(`Remove “${name}” and its saved character sheet from this device? This cannot be undone.`))return false;
 characters=characters.filter(c=>c.id!==id);if(current.id===id)current=characters[0]||blank();
 if(gm.characterNotes)delete gm.characterNotes[id];gmReconcileTurn();persist();gmSave();render();if(storage&&!gmLoadError)$('status').textContent='Removed '+name;return true;
};
// The sidebar represents the GM's campaign context, not a player character.
library=function(){
 $('library').innerHTML='<option value="">Select campaign</option>'+campaigns.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
 $('library').value=gmCampaign()?.id||'';$('library').disabled=!campaigns.length;
};
const gmOriginalRender=render;
render=function(){
 if(tab==='Gallery')tab='Heroes';if(tab==='Campaigns')tab='Campaign Designer';
 if(tab.startsWith('campaign:')){const id=tab.slice(9);tab='Campaign Designer';if(gm.campaignId!==id){gmChoose('campaign',id);return;}}
 if(['Overview','Personal','Equipment','Magic','Advancement','Notes','Trackers'].includes(tab))tab='Character Details';
 gmOriginalRender();const desk=tab==='Campaign Desk',codex=tab==='GM Codex',summary=tab==='Character Summary'||tab==='Character Details',designer=tab==='Campaign Designer',heroes=tab==='Heroes',antagonists=tab==='Antagonists';
 document.body.classList.toggle('gm-mode',desk||codex||summary||designer||heroes||antagonists);document.body.classList.toggle('gallery-mode',desk||codex||summary||designer||heroes||antagonists||document.body.classList.contains('gallery-mode'));
 const playerButton=$('nav').querySelector('[data-tab="Library"]');if(playerButton)playerButton.textContent='Player Codex';
 if(desk||codex){$('overview').hidden=true;$('editor').innerHTML=desk?gmWorkspace():gmCodexLayout();$('character-name').textContent=desk?(gmCampaign()?.name||'GM Companion'):'GM Codex';$('subtitle').textContent=desk?[gmSession()?.name,gmScene()?.name].filter(Boolean).join(' · ')||'Prepare the campaign. Gather the party. Run the scene.':'Traits and creatures for your table';}
 if(antagonists){$('overview').hidden=true;$('editor').innerHTML=gmAntagonistsLayout();}
 if(designer){$('overview').hidden=true;$('editor').innerHTML=gmDesignerLayout();}
 if(heroes){$('overview').hidden=true;$('editor').innerHTML=galleryLayout().replace('Character Gallery','Heroes').replace('saved character'+(characters.length===1?'':'s'),characters.length===1?'imported hero':'imported heroes');}
 if(summary){$('overview').hidden=true;$('editor').innerHTML=tab==='Character Details'?gmCharacterDetailNavigation()+gmCharacterSummary():gmCharacterRoster();if(tab==='Character Details'){const button=$('nav').querySelector('[data-tab="Character Summary"]');button?.classList?.add?.('active');button?.setAttribute?.('aria-current','page');}}
 if(tab==='Library'){$('editor').insertAdjacentHTML('afterbegin','<div class="card"><h3>Player Codex</h3><p class="muted">The same Core library and exchange format as Character Forge. Use Library JSON or full backups to transfer data between browsers or devices. GM Codex records are excluded from Player Codex exports.</p></div>');}
 if(tab==='About')$('editor').innerHTML='<article class="card"><h3>GM Companion · 1.0.0</h3><p>Based on Character Forge 1.6.0. Offline campaign, session and scene management, Player Codex and GM Codex.</p><p>Core and character formats remain compatible with Character Forge schema 6. GM records use a separate versioned store. Export GM backup to include all records.</p><p>Derived from <a href="https://github.com/Verencius/Zweihander-Reforged-Sheet-App">Verencius / Zweihander-Reforged-Sheet-App</a>. GPL-3.0; see the included LICENSE and source archive.</p></article>';
 if(gmLoadError)$('status').textContent='GM data could not be opened: '+gmLoadError+' Saved GM data has not been overwritten.';
};
tabs.splice(0,tabs.length,'Campaign Desk','Character Summary','Campaign Designer','Heroes','Antagonists','Library','GM Codex','Settings','Help','About');
$('new').hidden=true;$('new').textContent='Import character';$('new').onclick=()=>$('import').onclick();
const gmOriginalGalleryLayout=galleryLayout;galleryLayout=()=>gmOriginalGalleryLayout().replace('>New character</button>','>Import character</button>');
$('library').onchange=()=>{tab='Campaign Desk';gmChoose('campaign',$('library').value);};
$('editor').addEventListener('submit',e=>{
 if(['gm-campaign-create','gm-campaign-rename','gm-antagonist-add'].includes(e.target.id)){e.preventDefault();const f=new FormData(e.target);try{if(e.target.id==='gm-campaign-create'){if(gmCreate('campaign',f.get('name'))){gmSetCampaignDescription(f.get('description'));render();}}if(e.target.id==='gm-campaign-rename')gmRenameCampaign(f.get('name'));if(e.target.id==='gm-antagonist-add')gmAddAntagonist(f.get('name'),f.get('description'));}catch(error){$('status').textContent=error.message;}return;}

 if(e.target.dataset.gmCreate){e.preventDefault();gmCreate(e.target.dataset.gmCreate,new FormData(e.target).get('name'));}
 if(e.target.id==='gm-entry-form'){e.preventDefault();try{const f=new FormData(e.target);gmSaveEntry({name:f.get('name'),description:f.get('description'),stats:f.get('stats')||'',traits:f.get('traits')||'',initiative:f.get('initiative')||0});}catch(error){$('status').textContent=error.message;}}
});
$('editor').addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.gmCharacterSwitch)gmOpenCharacter(t.value);
 if(d.gmSelect)gmChoose(d.gmSelect,t.value);
 if(d.gmIncapacitated)gmSetIncapacitated(d.gmIncapacitated,t.checked);
 if(d.gmToggle)gmToggle(d.gmToggle,d.gmId,t.checked);
 if(d.gmScore&&!gmSessionLocked()&&gmScene()&&gmSceneParticipants().some(p=>p.id===d.gmScore)){const score=Number(t.value);if(t.value!==''&&Number.isInteger(score)&&score>=-999&&score<=999){gmSetScore(d.gmScore,score);}else{$('status').textContent='Initiative must be an integer between -999 and 999.';}}
 if(t.id==='gm-kind'){gmKind=t.value;render();}
});
$('editor').addEventListener('input',e=>{const t=e.target;if(t.dataset.gmSessionSummary){gmSetSessionSummary(t.value);return;}if(t.dataset.gmCampaignDescription){gmSetCampaignDescription(t.value);return;}if(t.dataset.gmCharacterNotes){gmSetCharacterNotes(t.dataset.gmCharacterNotes,t.value);return;}if(gmDraft&&t.closest?.('#gm-entry-form')&&['name','description','stats','traits','initiative'].includes(t.name))gmDraft[t.name]=t.name==='initiative'?Number(t.value)||0:t.value;if(t.id==='gm-search'){gmSearch=t.value;$('gm-codex-list').innerHTML=gmCodexList();}if(t.dataset.gmNotes)gmSetSessionNotes(t.dataset.gmNotes,t.value);});
$('editor').addEventListener('click',e=>{const b=e.target.closest('[data-gm-action]');if(!b)return;const {gmAction:a,gmId:id}=b.dataset,entry=gm.codex.find(e=>e.id===id);
 if(a==='design-campaign'){tab='Campaign Designer';gmChoose('campaign',id);}
 if(a==='open-session'){tab='Campaign Desk';gmChoose('session',id);}
 if(a==='remove-antagonist'&&window.confirm('Remove this antagonist from the campaign?'))gmRemoveAntagonist(id);
 if(a==='import-character')$('import').onclick();
 if(a==='gallery'){tab='Heroes';render();}
 if(a==='character')gmOpenCharacter(id);
 if(a==='character-roster'){tab='Character Summary';render();}
 if(a==='previous-character')gmStepCharacter(-1);
 if(a==='next-character')gmStepCharacter(1);
 if(a==='session-lock')gmToggleSessionLock();
 if(a==='next')gmNext();
 if(a==='reset')gmResetRound();
 if(a==='turn')gmSetTurn(id);
 if(a==='creature-off')gmToggle('session',id,false);
 if(a==='add-creature')gmAddCreature($('gm-creature-select').value);
 if(a==='use-creature')gmAddCreature(id);
 if(a==='new-trait'||a==='new-creature'){gmDraft={id:'',kind:a==='new-trait'?'trait':'creature',name:'',description:'',initiative:0,stats:'',traits:'',locked:false};render();}
 if(a==='edit-entry'&&entry&&!entry.locked){gmDraft={...entry};render();}
 if(a==='cancel-entry'){gmDraft=null;render();}
 if(a==='lock-entry'&&entry){entry.locked=!entry.locked;if(gmDraft?.id===id)gmDraft=null;gmSave();render();}
 if(a==='remove-entry'&&entry&&!entry.locked&&window.confirm('Remove '+entry.name+' from GM Codex? Session copies will be kept.')){gm.codex=gm.codex.filter(e=>e.id!==id);if(gmDraft?.id===id)gmDraft=null;gmSave();render();}
 if(a==='export')gmDownload(gmBackup(),'Zweihander GM Backup');
 if(a==='export-codex')gmDownload({format:'zweihander-gm-codex',version:1,database:databaseMetadata(),entries:gm.codex},'Zweihander GM Codex');
 if(a==='restore'||a==='import-codex'){
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{try{const f=input.files[0];if(!f)return;if(f.size>50*1024*1024)throw Error('Choose a file smaller than 50 MB.');const data=JSON.parse(await f.text());if(a==='restore')gmRestore(data);else{const added=gmImportCodex(data);$('status').textContent=added+' GM Codex entries imported.';}}catch(error){$('status').textContent='Import failed: '+error.message;}};input.click();
 }
});
// Character Forge requires a blank sheet; GM Companion keeps an empty roster instead.
try{const saved=JSON.parse(localStorage.getItem('zweihander-forge-v1')||'null');if(saved===null||Array.isArray(saved)&&saved.length===0){characters=[];current=blank();}}catch{}
if(!gmCampaign()&&campaigns.length)gm.campaignId=campaigns[0].id;
tab='Campaign Desk';render();
