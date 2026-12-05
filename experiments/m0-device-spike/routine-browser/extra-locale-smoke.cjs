const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

(async () => {
  const fixtures = {
    es: {
      titles: ["Lávese las manos", "Use el inodoro", "Cepíllese los dientes", "Salga de casa", "Prepare un aperitivo", "Vuelva a casa"],
      warning: "No introduzca información personal ni sensible.",
      copy: "Copiar plantilla", save: "Guardar la copia localmente", download: "Descargar DOCX",
      action: "Desabroche sus pantalones si es necesario.",
      nextLocation: "Abra la puerta si hace falta. Vaya al lavabo."
    },
    it: {
      titles: ["Lavati le mani", "Usa il bagno", "Lavati i denti", "Esci di casa", "Prepara uno spuntino", "Torna a casa"],
      warning: "Non inserire informazioni personali o sensibili.",
      copy: "Copia il modello", save: "Salva la copia localmente", download: "Scarica DOCX",
      action: "Apri la chiusura dei pantaloni, se necessario",
      nextLocation: "Apri la porta, se serve. Vai al lavandino."
    },
    fr: {
      titles: ["Se laver les mains", "Utiliser les toilettes", "Se brosser les dents", "Quitter le domicile", "Préparer une collation", "Rentrer à la maison"],
      warning: "N’indiquez aucune information personnelle ou sensible.",
      copy: "Copier le modèle", save: "Enregistrer la copie localement", download: "Télécharger le DOCX",
      action: "Défaites la fermeture de votre pantalon si nécessaire",
      nextLocation: "Ouvrez la porte si besoin. Allez au lavabo."
    }
  };
  const expected = fixtures[process.argv[3]];
  assert(expected, "Supply the staged public HTML and a tested locale");
  const temp = mkdtempSync(join(tmpdir(), "phaircom-extra-locale-"));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 660 }, offline: true });
    const outside = [];
    page.on("pageerror", e => outside.push(e.message));
    page.on("request", r => { if (/^https?:/.test(r.url())) outside.push(r.url()); });
    await page.goto(pathToFileURL(process.argv[2]).href);
    const locale = process.argv[3];
    const ui = page.locator("#ui-language");
    const content = page.locator("#template-language");
    const selector = page.locator("#template-select");
    const title = page.locator("#original-title");
    const copyTitle = page.locator("#copy-title");
    await ui.selectOption(locale);
    assert.equal(await content.inputValue(), "de-AT");
    assert.equal(await page.locator("html").getAttribute("lang"), locale);
    assert(await page.getByText(expected.warning, { exact: true }).isVisible());
    await content.selectOption(locale);
    const keys = await selector.locator("option").evaluateAll(options => options.map(o => o.value));
    for (let i = 0; i < keys.length; i++) {
      await selector.selectOption(keys[i]);
      assert.equal(await title.getAttribute("lang"), locale);
      assert.equal(await title.innerText(), expected.titles[i]);
      assert.equal(await page.locator("#original-steps li").count(), [11, 15, 12, 11, 11, 10][i]);
    }
    await selector.selectOption("using-the-toilet");
    const steps = await page.locator("#original-steps li").allTextContents();
    assert.equal(steps[2], expected.action);
    assert.equal(steps[10], expected.nextLocation);
    await page.getByRole("button", { name: expected.copy, exact: true }).click();
    await page.getByRole("button", { name: expected.save, exact: true }).click();
    const before = await page.evaluate(() => JSON.stringify(localStorage));
    await content.selectOption("en");
    assert.equal(await copyTitle.inputValue(), expected.titles[1]);
    assert.deepEqual(await page.locator("#preview-steps li").allTextContents(), steps);
    assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), before);
    const [download] = await Promise.all([
      page.waitForEvent("download"), page.getByRole("button", { name: expected.download, exact: true }).click()
    ]);
    const doc = join(temp, "routine.docx");
    await download.saveAs(doc);
    execFileSync("python3", [join(__dirname, "check-docx.py"), doc,
      JSON.stringify([expected.titles[1], ...steps]), "--language-unset"], { stdio: "inherit" });
    const pdf = join(temp, "routine.pdf");
    await page.pdf({ path: pdf, preferCSSPageSize: true });
    assert.match(execFileSync("pdfinfo", [pdf], { encoding: "utf8" }), /Page size: .+\(A4\)/);
    const text = execFileSync("pdftotext", [pdf, "-"], { encoding: "utf8" }).replace(/\s+/gu, " ");
    let position = -1;
    for (const phrase of [expected.titles[1], ...steps]) {
      position = text.indexOf(phrase, position + 1);
      assert(position >= 0, phrase);
    }
    assert.deepEqual(await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth]), [320, 320]);
    assert.deepEqual(outside, []);
    console.log(`PASS: ${locale} interface, all originals, separate locales and draft/storage, A4 PDF, editable DOCX, 320 CSS px.`);
  } finally {
    await browser.close();
    rmSync(temp, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
