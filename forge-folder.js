/* CharacterForge folder autosave. File versions commit before the workspace index. */
const FORGE_FOLDER_RECEIPT='zweihander-characterforge-folder-receipt-v1';
let forgeFolder=null,forgeFolderRemembered=null,forgeFolderIndex=null,forgeFolderData=null,forgeFolderReceipt=null;
let forgeFolderBaseline=new Map(),forgeFolderBusy=false,forgeFolderPaused=false,forgeFolderApplying=false,forgeFolderAgain=false,forgeFolderTimer=null,forgeFolderNeedsPermission=false,forgeFolderCanRetry=false;
let forgeFolderMessage='No folder connected.';
try{forgeFolderReceipt=JSON.parse(localStorage.getItem(FORGE_FOLDER_RECEIPT)||'null');}catch{}
const forgeFolderClone=value=>JSON.parse(JSON.stringify(value));
function forgeFolderHash(value){let a=2166136261,b=5381;for(let i=0;i<value.length;i++){a=Math.imul(a^value.charCodeAt(i),16777619);b=Math.imul(b,33)^value.charCodeAt(i);}return (a>>>0).toString(16)+'-'+(b>>>0).toString(16)+'-'+value.length;}
const forgeFolderSignature=value=>forgeFolderHash(JSON.stringify(value));
function forgeFolderSnapshot(){const data=createLibraryBackup();delete data.createdAt;return data;}
function forgeFolderFileName(id){return 'survivor-'+forgeFolderHash(String(id))+'.json';}
function forgeFolderSafe(value){if(value&&typeof value==='object')for(const [key,item] of Object.entries(value)){if(['__proto__','prototype','constructor'].includes(key))throw Error('Unsafe key in folder data');forgeFolderSafe(item);}}
function forgeFolderValidate(data){forgeFolderSafe(data);const migrated=migrateDatabaseDocument(forgeFolderClone(data));planBackupRestore(migrated,[],[]);return migrated;}
function forgeFolderStore(value,remove=false){return new Promise((resolve,reject)=>{
 if(typeof indexedDB==='undefined'){reject(Error('Folder access cannot be remembered in this browser'));return;}
 const request=indexedDB.open('zweihander-characterforge-directory',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('handles');request.onerror=()=>reject(request.error);request.onblocked=()=>reject(Error('Folder storage is busy in another tab'));
 request.onsuccess=()=>{const db=request.result,tx=db.transaction('handles',value===undefined&&!remove?'readonly':'readwrite'),store=tx.objectStore('handles'),operation=remove?store.delete('directory'):value===undefined?store.get('directory'):store.put(value,'directory');let result;operation.onsuccess=()=>{result=operation.result;};tx.oncomplete=()=>{db.close();resolve(result);};tx.onerror=tx.onabort=()=>{db.close();reject(tx.error||Error('Folder storage was interrupted'));};};
});}
async function forgeFolderReadText(handle,name,optional=false){try{const file=await (await handle.getFileHandle(name)).getFile();if(file.size>100*1024*1024)throw Error(name+' exceeds 100 MB');return await file.text();}catch(error){if(optional&&error.name==='NotFoundError')return null;throw error;}}
function forgeFolderSelect(envelope,item,folderId){
 if(envelope?.format!=='characterforge-file'||envelope.version!==1||envelope.folderId!==folderId)throw Error('Unrecognized CharacterForge file');
 const selected=[envelope.current,envelope.previous].find(v=>v?.revision===item.revision&&v.fingerprint===item.fingerprint);
 if(!selected||forgeFolderSignature(selected.data)!==item.fingerprint)throw Error('An incomplete or externally edited CharacterForge file was found');return selected;
}
async function forgeFolderRead(handle){
 const text=await forgeFolderReadText(handle,'workspace.json',true),baseline=new Map([['workspace.json',text]]);
 if(text===null){for await(const entry of handle.values())if(entry.kind==='file'&&(entry.name==='shared.json'||entry.name.startsWith('survivor-')&&entry.name.endsWith('.json')))throw Error('Character files exist without a workspace index. Keep this folder for recovery and choose an empty folder');return {index:null,baseline,data:null};}
 const index=JSON.parse(text);forgeFolderSafe(index);databaseSchemaVersion(index.database);
 if(index.format!=='characterforge-workspace'||index.version!==1||typeof index.folderId!=='string'||!index.folderId||typeof index.revision!=='string'||index.shared?.file!=='shared.json'||!Array.isArray(index.characters)||index.characters.length>10000)throw Error('Unsupported or invalid CharacterForge workspace');
 const names=new Set(['workspace.json','shared.json']),ids=new Set();
 const load=async item=>{const raw=await forgeFolderReadText(handle,item.file);baseline.set(item.file,raw);return forgeFolderSelect(JSON.parse(raw),item,index.folderId).data;};
 const shared=await load(index.shared),records=[];
 for(const item of index.characters){if(typeof item.id!=='string'||!item.id||item.file!==forgeFolderFileName(item.id)||names.has(item.file)||ids.has(item.id))throw Error('Invalid or duplicate Survivor file');names.add(item.file);ids.add(item.id);const record=await load(item);if(record.id!==item.id)throw Error('Survivor ID does not match the workspace index');records.push(record);}
 if(await forgeFolderReadText(handle,'workspace.json')!==text)throw Error('CharacterForge changed while loading. Reconnect and try again');
 const data=forgeFolderValidate({...shared,database:index.database,characters:records});return {index,baseline,data};
}
async function forgeFolderWrite(name,text){
 if(new Blob([text]).size>100*1024*1024)throw Error(name+' exceeds 100 MB');
 const file=await forgeFolder.getFileHandle(name,{create:true}),writer=await file.createWritable();
 try{await writer.write(text);await writer.close();forgeFolderBaseline.set(name,text);}catch(error){forgeFolderCanRetry=true;try{await writer.abort();}catch{}try{const actual=await forgeFolderReadText(forgeFolder,name,true);if(actual===text||actual===''&&forgeFolderBaseline.get(name)==null)forgeFolderBaseline.set(name,actual);}catch{}throw error;}
}
function forgeFolderRecord(data){forgeFolderReceipt={folderId:forgeFolderIndex.folderId,revision:forgeFolderIndex.revision,fingerprint:forgeFolderSignature(data)};try{localStorage.setItem(FORGE_FOLDER_RECEIPT,JSON.stringify(forgeFolderReceipt));}catch{}}
function forgeFolderError(error){if(error?.name==='AbortError')return;forgeFolderPaused=true;forgeFolderNeedsPermission=['NotAllowedError','SecurityError'].includes(error?.name);forgeFolderMessage='Folder autosave paused: '+(error?.message||String(error))+'. Browser autosave continues.';forgeFolderRefresh();}
function forgeFolderChanged(){if(!forgeFolder||forgeFolderPaused||forgeFolderApplying)return;if(forgeFolderTimer!==null)clearTimeout(forgeFolderTimer);forgeFolderTimer=setTimeout(()=>{forgeFolderTimer=null;forgeFolderSave();},800);forgeFolderRefresh();}
async function forgeFolderSave(){
 if(!forgeFolder||forgeFolderPaused||forgeFolderApplying)return false;
 if(forgeFolderBusy){forgeFolderAgain=true;return false;}forgeFolderBusy=true;forgeFolderCanRetry=false;forgeFolderRefresh();
 try{
  if(forgeFolder.queryPermission&&await forgeFolder.queryPermission({mode:'readwrite'})!=='granted')throw Object.assign(Error('Click Reconnect CharacterForge to renew folder access'),{name:'NotAllowedError'});
  for(const [name,text] of forgeFolderBaseline)if(await forgeFolderReadText(forgeFolder,name,true)!==text)throw Error('Folder files changed outside this app. Choose Load folder data or Save browser data');
  const data=forgeFolderSnapshot();forgeFolderValidate(data);
  if(forgeFolderIndex&&forgeFolderReceipt?.folderId===forgeFolderIndex.folderId&&forgeFolderSignature(data)===forgeFolderReceipt.fingerprint)return true;
  const folderId=forgeFolderIndex?.folderId||blank().id,revision=blank().id,shared={...data};delete shared.characters;
  const index={format:'characterforge-workspace',version:1,database:databaseMetadata(),folderId,revision,savedAt:new Date().toISOString(),shared:null,characters:[]};
  if(new Set(data.characters.map(c=>forgeFolderFileName(c.id))).size!==data.characters.length)throw Error('Survivor file names collide. Export a backup before continuing');
  const write=async(name,value,old)=>{
   const fingerprint=forgeFolderSignature(value);if(old&&old.fingerprint===fingerprint)return old;
   // Refuse to overwrite orphan files left by another workspace or an incomplete first save.
   if(!forgeFolderBaseline.has(name)){const existing=await forgeFolderReadText(forgeFolder,name,true);if(existing!==null)throw Error('An unindexed file already exists: '+name);forgeFolderBaseline.set(name,null);}
   const previous=old?forgeFolderSelect(JSON.parse(forgeFolderBaseline.get(name)),old,folderId):null;
   await forgeFolderWrite(name,JSON.stringify({format:'characterforge-file',version:1,folderId,current:{revision,fingerprint,data:value},previous},null,2));return {file:name,revision,fingerprint};
  };
  index.shared=await write('shared.json',shared,forgeFolderIndex?.shared);
  for(const character of data.characters){const old=forgeFolderIndex?.characters.find(c=>c.id===character.id),item=await write(forgeFolderFileName(character.id),character,old);index.characters.push({...item,id:character.id,name:String(character.values.name||'Survivor')});}
  if(await forgeFolderReadText(forgeFolder,'workspace.json',true)!==forgeFolderBaseline.get('workspace.json'))throw Error('Folder changed while saving. Reconnect before writing again');
  await forgeFolderWrite('workspace.json',JSON.stringify(index,null,2));forgeFolderIndex=index;forgeFolderData=data;forgeFolderRecord(data);forgeFolderMessage='Saved '+data.characters.length+' Survivor'+(data.characters.length===1?'':'s')+' to CharacterForge at '+new Date().toLocaleTimeString()+'. Changes save automatically.';return true;
 }catch(error){forgeFolderError(error);return false;}finally{forgeFolderBusy=false;forgeFolderRefresh();if(forgeFolderAgain&&!forgeFolderPaused){forgeFolderAgain=false;forgeFolderChanged();}}
}
function forgeFolderApply(data){
 const valid=forgeFolderValidate(data);forgeFolderApplying=true;
 try{characters=forgeFolderClone(valid.characters);campaigns=forgeFolderClone(valid.campaigns);referenceEntries=validateReferenceEntries(valid.referenceLibrary||[]);referenceLibraries=collectReferenceLibraryNames(referenceEntries,valid.referenceLibraryNames||[]);referenceLibraryLocks=(valid.referenceLibraryLocks||[]).slice();referenceLibraryMetadata=validateLibraryMetadata(valid.referenceLibraryMetadata||[]);current=characters.find(c=>c.id===valid.activeCharacterId)||characters[0]||blank();forgeSyncSourceRevisions();persist();tab='Gallery';render();}finally{forgeFolderApplying=false;}
}
async function forgeFolderAttach(handle,automatic=false){
 if(forgeFolderBusy)return false;forgeFolderBusy=true;forgeFolderCanRetry=false;document.body.inert=true;
 try{
  const loaded=await forgeFolderRead(handle),currentSignature=forgeFolderSignature(forgeFolderSnapshot());
  if(loaded.data&&forgeFolderSignature(loaded.data)!==currentSignature){
   const clean=forgeFolderReceipt?.folderId===loaded.index.folderId&&forgeFolderReceipt.fingerprint===currentSignature;
   if(automatic&&!clean){forgeFolder=handle;forgeFolderRemembered=handle;forgeFolderIndex=loaded.index;forgeFolderBaseline=loaded.baseline;forgeFolderData=loaded.data;forgeFolderPaused=true;forgeFolderMessage='Browser changes and CharacterForge differ. Choose Load folder data or Save browser data.';return false;}
   if(!automatic&&!window.confirm('Load the Survivors and libraries from this CharacterForge folder, replacing the data currently shown in this browser?'))return false;
   forgeFolderApply(loaded.data);
  }
  forgeFolder=handle;forgeFolderRemembered=handle;forgeFolderIndex=loaded.index;forgeFolderBaseline=loaded.baseline;forgeFolderData=loaded.data;forgeFolderPaused=false;forgeFolderNeedsPermission=false;
  let remembered=true;try{await forgeFolderStore(handle);}catch{remembered=false;}
  if(loaded.index)forgeFolderRecord(loaded.data);
  forgeFolderMessage=remembered?'CharacterForge connected. Changes save automatically.':'Connected for this visit. This browser could not remember the folder; select it again next time.';return true;
 }catch(error){forgeFolderError(error);return false;}finally{forgeFolderBusy=false;document.body.inert=false;forgeFolderRefresh();if(forgeFolder&&!forgeFolderPaused)forgeFolderChanged();}
}
async function forgeFolderConnect(){
 if(forgeFolderBusy)return false;
 try{const parent=await window.showDirectoryPicker({id:'characterforge',mode:'readwrite'}),handle=parent.name==='CharacterForge'?parent:await parent.getDirectoryHandle('CharacterForge',{create:true});return await forgeFolderAttach(handle);}catch(error){forgeFolderError(error);return false;}
}
async function forgeFolderReconnect(){const handle=forgeFolder||forgeFolderRemembered;if(!handle)return forgeFolderConnect();try{if(handle.requestPermission&&await handle.requestPermission({mode:'readwrite'})!=='granted')throw Object.assign(Error('Folder access was not granted'),{name:'NotAllowedError'});if(forgeFolderCanRetry&&forgeFolder){forgeFolderPaused=false;forgeFolderNeedsPermission=false;return forgeFolderSave();}return await forgeFolderAttach(handle,true);}catch(error){forgeFolderError(error);return false;}}
async function forgeFolderResolve(useBrowser){
 if(!forgeFolder||forgeFolderBusy)return false;
 if(!useBrowser)return forgeFolderAttach(forgeFolder);
 if(!window.confirm('Save the current browser Survivors and libraries to CharacterForge? Previous committed versions will be retained.'))return false;
 try{const loaded=await forgeFolderRead(forgeFolder);forgeFolderIndex=loaded.index;forgeFolderBaseline=loaded.baseline;forgeFolderReceipt=null;forgeFolderPaused=false;forgeFolderNeedsPermission=false;return await forgeFolderSave();}catch(error){forgeFolderError(error);return false;}
}
async function forgeFolderDisconnect(){
 if(forgeFolderBusy)return false;if(forgeFolderTimer!==null)clearTimeout(forgeFolderTimer);forgeFolderTimer=null;forgeFolder=null;forgeFolderRemembered=null;forgeFolderIndex=null;forgeFolderData=null;forgeFolderBaseline=new Map();forgeFolderPaused=false;forgeFolderAgain=false;forgeFolderNeedsPermission=false;
 try{await forgeFolderStore(undefined,true);}catch{}forgeFolderMessage='Folder disconnected. Files are kept; browser autosave continues.';forgeFolderRefresh();return true;
}
function forgeFolderButton(action,label,disabled=false){return `<button type="button" data-forge-folder="${action}" ${disabled?'disabled':''}>${label}</button>`;}
function forgeFolderSettingsLayout(){
 const heading='<article class="card settings-card" id="forge-folder-settings"><h4>Saving and backups</h4><h5>CharacterForge folder</h5>';
 if(typeof window.showDirectoryPicker!=='function')return heading+'<p>Open Character Forge in desktop Chrome or Edge to connect a folder. Save JSON and full backups remain available in other browsers.</p></article>';
 return heading+'<p>Choose a parent folder to create <strong>CharacterForge</strong>, or choose an existing CharacterForge folder. Each new Survivor gets a JSON file automatically; edits save after a short pause. Campaigns and libraries are saved too.</p><p>Use a local folder or a synced Google Drive or OneDrive folder. Use one app tab or computer at a time and allow cloud sync to finish before switching. Removed Survivor files are kept for recovery.</p><div class="actions">'+forgeFolderButton('connect',forgeFolder||forgeFolderRemembered?'Choose another folder':'Set up CharacterForge',forgeFolderBusy)+forgeFolderButton('reconnect','Reconnect CharacterForge',forgeFolderBusy||!forgeFolder&&!forgeFolderRemembered)+forgeFolderButton('save','Save now',forgeFolderBusy||!forgeFolder||forgeFolderPaused)+forgeFolderButton('disconnect','Disconnect folder',forgeFolderBusy||!forgeFolder&&!forgeFolderRemembered)+'</div><p role="status">'+esc(forgeFolderBusy?'Saving CharacterForge…':forgeFolderMessage)+'</p></article>';
}
function forgeFolderRefresh(){
 const settings=$('forge-folder-settings');if(settings)settings.outerHTML=forgeFolderSettingsLayout();
 const panel=$('forge-folder-status');if(!panel)return;const setup=!forgeFolder&&!forgeFolderRemembered&&typeof window.showDirectoryPicker==='function';panel.hidden=!setup&&!forgeFolderPaused&&!forgeFolderBusy&&forgeFolderTimer===null;
 panel.innerHTML=panel.hidden?'':`<strong>${forgeFolderPaused?'Folder autosave needs attention':setup?'Save Survivors to a folder':'Saving to CharacterForge…'}</strong><p>${esc(forgeFolderMessage)}</p><div class="actions">${setup?forgeFolderButton('connect','Set up CharacterForge'):forgeFolderPaused?(forgeFolderCanRetry?forgeFolderButton('reconnect','Retry save'):forgeFolderNeedsPermission?forgeFolderButton('reconnect','Reconnect CharacterForge'):forgeFolderButton('load','Load folder data')+forgeFolderButton('keep','Save browser data')):''}${forgeFolderButton('settings','Folder settings')}</div>`;
}
async function forgeFolderStart(){
 if(typeof window.showDirectoryPicker!=='function'){forgeFolderRefresh();return;}
 try{const handle=await forgeFolderStore();if(!handle){forgeFolderRefresh();return;}forgeFolderRemembered=handle;if(handle.queryPermission&&await handle.queryPermission({mode:'readwrite'})!=='granted'){forgeFolderPaused=true;forgeFolderNeedsPermission=true;forgeFolderMessage='CharacterForge is remembered. Click Reconnect CharacterForge to renew folder permission.';forgeFolderRefresh();return;}await forgeFolderAttach(handle,true);}catch(error){forgeFolderMessage='Choose a CharacterForge folder to enable file autosave. '+error.message;forgeFolderRefresh();}
}
const forgeFolderOriginalPersist=persist;persist=function(){const result=forgeFolderOriginalPersist();forgeFolderChanged();return result;};
const forgeFolderOriginalRemember=rememberCurrentCharacter;rememberCurrentCharacter=function(){const result=forgeFolderOriginalRemember();forgeFolderChanged();return result;};
const forgeFolderOriginalRestore=restoreLibraryBackup;restoreLibraryBackup=function(data){const result=forgeFolderOriginalRestore(data);if(result&&forgeFolder&&!forgeFolderApplying){forgeFolderPaused=true;forgeFolderMessage='Backup restored in the browser. Choose Save browser data or Load folder data to resume folder autosave.';forgeFolderRefresh();}return result;};
const forgeFolderOriginalSettings=settingsLayout;settingsLayout=function(gmOnly=false){return forgeFolderOriginalSettings(gmOnly).replace('<article',forgeFolderSettingsLayout()+'<article');};
const forgeFolderOriginalRender=render;render=function(){forgeFolderOriginalRender();forgeFolderRefresh();};
function forgeFolderAction(event){const action=event.target.closest?.('[data-forge-folder]')?.dataset.forgeFolder;if(!action)return;if(action==='connect')forgeFolderConnect();if(action==='reconnect')forgeFolderReconnect();if(action==='save')forgeFolderSave();if(action==='disconnect')forgeFolderDisconnect();if(action==='load')forgeFolderResolve(false);if(action==='keep')forgeFolderResolve(true);if(action==='settings'){tab='Settings';render();$('forge-folder-settings')?.scrollIntoView?.({block:'start'});}}
$('editor').addEventListener('click',forgeFolderAction);$('forge-folder-status')?.addEventListener('click',forgeFolderAction);
window.addEventListener('beforeunload',event=>{if(forgeFolderBusy||forgeFolderPaused||forgeFolderTimer!==null){event.preventDefault();event.returnValue='';}});
forgeFolderStart();
