const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const [editorFile,boardDirectory,output]=process.argv.slice(2);
if(!editorFile||!boardDirectory||!output)throw Error("Usage: node stage.cjs ROUTINE_HTML BOARD_DIRECTORY NEW_HTML");
let html=fs.readFileSync(editorFile,"utf8");
const boardHtml=fs.readFileSync(path.join(boardDirectory,"index.html"),"utf8");
const boardJs=fs.readFileSync(path.join(boardDirectory,"app.js"),"utf8");
const board=boardHtml.match(/<p class="utterance" role="status"[\s\S]*?<\/div>(?=\s*<p class="notes" id="offline-state")/)?.[0];
const action=boardJs.match(/document\.querySelectorAll\("\.board button"\)[\s\S]*?(?=async function prepareOffline\()/)?.[0];
assert.ok(board&&action,"verified board seam not found");
assert.equal((board.match(/class="core"/g)||[]).length,4);
assert.equal((board.match(/<button /g)||[]).length,16);
function replace(marker,replacement){
 const i=html.indexOf(marker);assert.ok(i>=0&&i===html.lastIndexOf(marker),"unexpected source: "+marker);
 html=html.slice(0,i)+replacement+html.slice(i+marker.length);
}
replace("</style>",`
  #lab-board .board {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;}
  #lab-board button:not(.button) {min-height:44px;min-width:44px;font:inherit;line-height:1.15;padding:2px;overflow-wrap:anywhere;border:1px solid currentColor;background:var(--input-bg);color:var(--petrol)}
  #lab-board button.core {border-width:2px;font-weight:650;}
  #lab-board button:focus-visible {outline:3px solid var(--fokus);outline-offset:1px}
  #lab-board .utterance {min-height:1.55em;line-height:1.55;margin:4px 0}
  .board-jump {justify-self:start;margin-block-start:4px}
  #forget-dialog {width:auto;margin:8px 0}
  #forget-dialog [role=group] {display:flex;flex-wrap:wrap;gap:8px}
</style>`);
replace("  <main>",`  <main>
    <section class="panel" id="lab-board" aria-labelledby="lab-board-title">
      <h2 id="lab-board-title">Kommunikationstafel</h2>
      <p>Isolierter Versuch. Die Tafel gibt Text aus, keine Stimme.</p>
      <button id="lab-resume" class="button secondary" type="button" disabled>Zum Entwurf zurück</button>
      ${board}
    </section>`);
const dialog=html.match(/  <dialog id="forget-dialog"[\s\S]*?  <\/dialog>\n/)?.[0];
assert.ok(dialog);
replace(dialog,"");
const prompt=dialog.trim()
 .replace('<dialog id="forget-dialog"','<section id="forget-dialog" role="group" hidden')
 .replace("</dialog>","</section>").replace('<form method="dialog">','<div role="group" aria-label="Bestätigung">').replace("</form>","</div>")
 .replace('type="submit" value="cancel" autofocus','type="button" id="cancel-forget"').replace('type="submit" id="confirm-forget" value="forget"','type="button" id="confirm-forget"');
replace('        <p id="storage-note"',`        ${prompt}\n        <p id="storage-note"`);
replace('    field.append(label, input);',`    field.append(label, input);
    installBoardJump(field,input);`);
replace("// A nonblocking dialog lets other tabs update storage before confirmation.\n"+html.match(/const forgetDialog = document\.getElementById\("forget-dialog"\);[\s\S]*?\n\}\);\n\n(?=document\.getElementById\("ui-language"\))/)?.[0],`
const confirmRegion = document.getElementById("forget-dialog");
const openForget = document.getElementById("forget-button");
const cancelForget = document.getElementById("cancel-forget");
let pendingForget=null;
function closeForget(){
  const target=pendingForget;
  pendingForget=null;
  confirmRegion.hidden=true;
  openForget.disabled=false;
  return target;
}
function noRepeat(event){if(event.key==="Enter"&&event.repeat)event.preventDefault();}
openForget.addEventListener("keydown",noRepeat);
confirmRegion.addEventListener("keydown",noRepeat);
openForget.addEventListener("click",()=>{
  if(pendingForget || openForget.hidden)return;
  pendingForget={id:state.currentTemplateId, revision:state.storageRevision, copy:state.copy};
  confirmRegion.hidden=false;
  cancelForget.focus();
  openForget.disabled=true;
});
cancelForget.addEventListener("click",()=>{closeForget();if(!openForget.hidden)openForget.focus();});
document.getElementById("confirm-forget").addEventListener("click",()=>{
  const target=closeForget();
  if(!target)return;
  if(target.id!==state.currentTemplateId || target.revision!==state.storageRevision || target.copy!==state.copy){
    document.getElementById("storage-note").textContent=ui("changedOnRemove","In einem anderen Tab geändert. Die gespeicherte Kopie wurde nicht entfernt.");
    if(!openForget.hidden)openForget.focus();
    return;
  }
  openForget.focus();
  forgetCopy();
});

`);
replace("function loadTemplate(templateId) {","function loadTemplate(templateId) {\n  if(pendingForget)closeForget();");
const runtime=`
const utterance=document.getElementById("utterance");
${action}
const resume=document.getElementById("lab-resume");
const helpTile=[...document.querySelectorAll(".board button")].find(b=>b.textContent==="Hilfe");
let draftReturn=null;
function installBoardJump(field,input){
 const jump=document.createElement("button");
 jump.className="button secondary board-jump";jump.type="button";jump.textContent="Zur Kommunikationstafel";
 jump.addEventListener("click",()=>{
   draftReturn={input,copy:state.copy,selection:[input.selectionStart,input.selectionEnd,input.selectionDirection]};
   resume.disabled=false;
   helpTile.focus();
 });
 field.append(jump);
}
resume.addEventListener("click",()=>{
 if(!draftReturn||!draftReturn.input.isConnected||draftReturn.copy!==state.copy){draftReturn=null;resume.disabled=true;return;}
 const {input,selection}=draftReturn;
 input.focus();
 input.setSelectionRange(...selection);
 const rect=input.getBoundingClientRect();
 if(rect.top<0||rect.bottom>window.innerHeight) input.scrollIntoView({block:"center",inline:"nearest"});
});
`;
replace('const templateSelect = document.getElementById("template-select");',runtime+'\nconst templateSelect = document.getElementById("template-select");');
fs.writeFileSync(output,html,{flag:"wx"});
