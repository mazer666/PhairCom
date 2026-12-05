const assert=require("node:assert/strict"),fs=require("node:fs");
const [input,output]=process.argv.slice(2);
if(!input||!output)throw Error("Usage: node stage.cjs EXACT_ROUTINE_HTML NEW_OUTPUT_HTML");
let html=fs.readFileSync(input,"utf8");
function before(marker,addition){
 const i=html.indexOf(marker);
 assert.ok(i>=0&&i===html.lastIndexOf(marker),"unexpected source: "+marker);
 html=html.slice(0,i)+addition+html.slice(i);
}
before("</style>",`
  #print-cards {display:none}
  #print-format-field { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin:8px 0; }
  #print-format { min-height:44px; max-width:100%; font:inherit; }
  #screen-cards { margin: 0; padding: 0; list-style: none }
  #screen-cards li { border: 1px solid currentColor; padding: 10px; margin-block: 8px; overflow-wrap: anywhere }
  #screen-cards .screen-card-number { display: block; font-weight: 700 }
  #print-format:focus-visible { outline: 3px solid var(--focus, #123f97); outline-offset: 3px }
  @media print {
    html[data-print-format="cards"] .print-sheet:not([hidden]) {display:none!important}
    html[data-print-format="cards"] #print-cards:not([hidden]) {display:block}
    .card-page {break-after:page; color:#000;background:#fff}
    .card-page:last-child {break-after:auto}
    .card-page h1 {font:600 19pt/1.2 Arial,sans-serif; margin:0 0 6mm;overflow-wrap:anywhere}
    .card-page ol {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5mm;list-style:none;padding:0;margin:0}
    .card-page li {min-height:91mm;border:.35mm solid #000;padding:5mm;break-inside:avoid;font:18pt/1.3 Arial,sans-serif;overflow-wrap:anywhere;}
    .card-routine {display:block;font:600 11pt/1.2 Arial,sans-serif;margin:0 0 2mm}
    .card-number {display:block;font:600 15pt/1.2 Arial,sans-serif;margin:0 0 4mm}
  }`);
before('      <div class="preview">',`      <div id="print-format-field" class="field">
        <label id="print-format-label" for="print-format">Papierformat</label>
        <select id="print-format"><option value="list">A4 · Liste</option><option value="cards">A4 · Ausschneidekarten</option></select>
      </div>
`);
before('        </div>\n      </div>\n      <p class="status" id="status"',`          <section id="screen-card-preview" hidden aria-labelledby="screen-card-label">
            <h4 id="screen-card-label">Karten am Bildschirm (keine Seitenansicht)</h4>
            <ol id="screen-cards" role="list"></ol>
          </section>
`);
before("<script>",'<section id="print-cards" hidden aria-label="A4 cards"></section>\n');
before("function renderPreview() {",`const paperFormat = document.getElementById("print-format");
const cardHost = document.getElementById("print-cards");
const paperLabels = {
 "de-AT":["Papierformat","A4 · Liste","A4 · Ausschneidekarten","Karten am Bildschirm (keine Seitenansicht)"],
 en:["Paper layout","A4 · List","A4 · Cut-out cards","Cards on screen (not a page preview)"],
 fr:["Mise en page","A4 · Liste","A4 · Cartes à découper","Cartes à l’écran (sans aperçu de page)"],
 it:["Layout di stampa","A4 · Elenco","A4 · Schede da ritagliare","Schede a schermo (non è un’anteprima di pagina)"],
 es:["Formato de impresión","A4 · Lista","A4 · Tarjetas recortables","Tarjetas en pantalla (sin vista de página)"]
};
function updatePaperLabels() {
  const values=paperLabels[document.documentElement.lang]||paperLabels["de-AT"];
  document.getElementById("print-format-label").textContent=values[0];
  paperFormat.options[0].textContent=values[1];
  paperFormat.options[1].textContent=values[2];
  document.getElementById("screen-card-label").textContent=values[3];
}
paperFormat.addEventListener("change",()=>{document.documentElement.dataset.printFormat=paperFormat.value;renderPreview();});
document.getElementById("ui-language").addEventListener("change",()=>queueMicrotask(updatePaperLabels));
function renderCards(title, steps) {
  cardHost.replaceChildren();
  const screenPreview=document.getElementById("screen-card-preview");
  const screenList=document.getElementById("screen-cards");
  screenList.replaceChildren();
  cardHost.hidden=paperFormat.value!=="cards"||!state.copy;
  screenPreview.hidden=cardHost.hidden;
  document.getElementById("preview-steps").hidden=!cardHost.hidden;
  if(cardHost.hidden)return;
  steps.forEach((step,index)=>{
    const row=document.createElement("li"), ordinal=document.createElement("strong"), words=document.createElement("span");
    ordinal.className="screen-card-number";ordinal.textContent=(index+1)+" / "+steps.length;
    words.textContent=step;row.append(ordinal,words);screenList.append(row);
  });
  for(let offset=0;offset<steps.length;offset+=4){
    const sheet=document.createElement("section");sheet.className="card-page";
    const heading=document.createElement("h1");heading.textContent=title;
    const list=document.createElement("ol");list.start=offset+1;
    steps.slice(offset,offset+4).forEach((step,index)=>{
      const item=document.createElement("li"), number=document.createElement("strong"), cardTitle=document.createElement("small"), value=document.createElement("span");
      number.className="card-number";number.textContent=(offset+index+1)+" / "+steps.length;
      cardTitle.className="card-routine";cardTitle.textContent=title;
      value.textContent=step;item.append(cardTitle,number,value);list.append(item);
    });
    sheet.append(heading,list);cardHost.append(sheet);
  }
}
updatePaperLabels();

`);
before('  const previewTitle = document.getElementById("preview-title");',"  renderCards(title, steps);\n");
before('  document.getElementById("print-sheet").hidden = true;',"  cardHost.hidden=true;\n");
fs.writeFileSync(output,html,{flag:"wx"});
