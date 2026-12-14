"use strict";

const storageKey = "kvitteringer.v1";
const $ = selector => document.querySelector(selector);
const overview = $("#overview");
const editor = $("#editor");
const form = $("#receipt-form");
const errorBox = $("#error");
const formError = $("#form-error");
let receipts = [];
let currentId = null;
let recognizedText = "";
let storageAvailable = true;

function showError(element, message) {
  element.textContent = message;
  element.hidden = false;
}

function clearError(element) {
  element.textContent = "";
  element.hidden = true;
}

function loadReceipts() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || !parsed.every(receipt =>
        receipt && typeof receipt.id === "string" && typeof receipt.shop === "string" &&
        typeof receipt.date === "string" && typeof receipt.time === "string" &&
        (receipt.total === undefined || typeof receipt.total === "string") &&
        (receipt.itemCount === undefined || typeof receipt.itemCount === "string") &&
        typeof receipt.recognizedText === "string" && Array.isArray(receipt.items) &&
        receipt.items.every(item => item && typeof item.name === "string" &&
          typeof item.quantity === "string" && typeof item.price === "string"))) {
        throw new Error("Dataene har et ukjent format.");
      }
      receipts = parsed;
    }
  } catch (error) {
    storageAvailable = false;
    showError(errorBox, `Kunne ikke lese lokale kvitteringer. Lagring er slått av for å beskytte dataene: ${error.message}`);
  }
}

function saveReceipts(updated, target) {
  if (!storageAvailable) {
    showError(target, "Kan ikke lagre fordi de eksisterende dataene ikke kunne leses.");
    return false;
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(updated));
    receipts = updated;
    return true;
  } catch (error) {
    showError(target, `Kunne ikke lagre på enheten: ${error.message}`);
    return false;
  }
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderList() {
  const list = $("#receipt-list");
  list.replaceChildren();
  $("#empty").hidden = receipts.length > 0;
  $("#receipt-count").textContent = `${receipts.length} ${receipts.length === 1 ? "kvittering" : "kvitteringer"}`;
  for (const receipt of receipts) {
    const row = makeElement("article", "receipt-row");
    const icon = makeElement("span", "row-icon", "▤");
    icon.setAttribute("aria-hidden", "true");
    const content = makeElement("div", "row-content");
    const title = makeElement("h3", "", receipt.shop);
    const date = receipt.date ? receipt.date.split("-").reverse().join(".") : "Ukjent dato";
    const amount = receipt.total ? ` · ${receipt.total} kr` : "";
    const details = makeElement("p", "", `${date}${receipt.time ? ` · ${receipt.time}` : ""} · ${receipt.items.length} varelinjer${amount}`);
    content.append(title, details);
    const edit = makeElement("button", "row-button", "Åpne");
    edit.type = "button";
    edit.setAttribute("aria-label", `Åpne kvittering fra ${receipt.shop}`);
    edit.addEventListener("click", () => openEditor(receipt));
    const remove = makeElement("button", "row-delete", "Slett");
    remove.type = "button";
    remove.setAttribute("aria-label", `Slett kvittering fra ${receipt.shop}`);
    remove.addEventListener("click", () => {
      if (!confirm(`Vil du slette kvitteringen fra ${receipt.shop}?`)) return;
      clearError(errorBox);
      if (saveReceipts(receipts.filter(item => item.id !== receipt.id), errorBox)) renderList();
    });
    row.append(icon, content, edit, remove);
    list.append(row);
  }
}

function addItem(item = { name: "", quantity: "1", price: "" }) {
  const row = makeElement("div", "item-row");
  for (const [key, label, placeholder] of [
    ["name", "Vare", "For eksempel melk"],
    ["quantity", "Antall", "1"],
    ["price", "Pris, kr", "0,00"]
  ]) {
    const wrapper = makeElement("label", `field item-${key}`, label);
    const input = document.createElement("input");
    input.name = key;
    input.required = true;
    input.value = item[key];
    input.placeholder = placeholder;
    if (key !== "name") input.inputMode = "decimal";
    wrapper.append(input);
    row.append(wrapper);
  }
  const remove = makeElement("button", "remove-item", "Fjern");
  remove.type = "button";
  remove.setAttribute("aria-label", "Fjern varelinje");
  remove.addEventListener("click", () => {
    row.remove();
    $("#no-items").hidden = $("#items").children.length > 0;
  });
  row.append(remove);
  $("#items").append(row);
  $("#no-items").hidden = true;
}

function openEditor(receipt = { shop: "", date: "", time: "", items: [], recognizedText: "" }) {
  currentId = receipt.id || null;
  recognizedText = receipt.recognizedText;
  form.elements.shop.value = receipt.shop;
  form.elements.date.value = receipt.date;
  form.elements.time.value = receipt.time;
  form.elements.itemCount.value = receipt.itemCount || "";
  form.elements.total.value = receipt.total || "";
  $("#recognized-text").textContent = recognizedText || "Ingen tekst å vise.";
  $("#items").replaceChildren();
  $("#no-items").hidden = receipt.items.length > 0;
  receipt.items.forEach(addItem);
  clearError(formError);
  overview.hidden = true;
  editor.hidden = false;
  window.scrollTo(0, 0);
  $("#editor-title").focus();
}

function closeEditor() {
  editor.hidden = true;
  overview.hidden = false;
  renderList();
  window.scrollTo(0, 0);
}

$("#manual-button").addEventListener("click", () => openEditor());
$("#add-item").addEventListener("click", () => addItem());
$("#cancel").addEventListener("click", closeEditor);
$("#cancel-bottom").addEventListener("click", closeEditor);

form.addEventListener("submit", event => {
  event.preventDefault();
  clearError(formError);
  const shop = form.elements.shop.value.trim();
  if (!shop) {
    showError(formError, "Fyll inn butikkens navn.");
    return;
  }
  const items = Array.from($("#items").children, row => ({
    name: row.querySelector('[name="name"]').value.trim(),
    quantity: row.querySelector('[name="quantity"]').value.trim(),
    price: row.querySelector('[name="price"]').value.trim()
  }));
  const quantityNumber = /^\d+(?:[,.]\d{1,3})?$/;
  const priceNumber = /^\d+(?:[,.]\d{1,2})?$/;
  const total = form.elements.total.value.trim();
  const itemCount = form.elements.itemCount.value.trim();
  if ((total && !priceNumber.test(total)) || (itemCount && !/^\d+$/.test(itemCount))) {
    showError(formError, "Kontroller at totalsummen er et gyldig beløp og antall varer et helt tall.");
    return;
  }
  if (items.some(item => !item.name || !quantityNumber.test(item.quantity) ||
      Number(item.quantity.replace(",", ".")) <= 0 || !priceNumber.test(item.price))) {
    showError(formError, "Fyll inn varenavn, antall over 0 og en gyldig pris på hver varelinje.");
    return;
  }
  const id = currentId || Array.from(crypto.getRandomValues(new Uint8Array(16)),
    byte => byte.toString(16).padStart(2, "0")).join("");
  const receipt = {
    id, shop, date: form.elements.date.value, time: form.elements.time.value, itemCount, total,
    items, recognizedText
  };
  const index = receipts.findIndex(item => item.id === id);
  const updated = receipts.slice();
  if (index >= 0) updated[index] = receipt;
  else updated.unshift(receipt);
  if (saveReceipts(updated, formError)) closeEditor();
});

function prepareReceiptImage(image) {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  const scale = Math.min(2, 2400 / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Nettleseren kunne ikke behandle bildet.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixelWidth = canvas.width;
  const pixelHeight = canvas.height;
  const pixels = context.getImageData(0, 0, pixelWidth, pixelHeight);
  const data = pixels.data;
  const stride = pixelWidth + 1;
  const sums = new Float64Array(stride * (pixelHeight + 1));
  for (let y = 0; y < pixelHeight; y++) {
    let rowSum = 0;
    for (let x = 0; x < pixelWidth; x++) {
      const index = (y * pixelWidth + x) * 4;
      rowSum += 0.299 * data[index] + 0.587 * data[index + 1] + 0.114 * data[index + 2];
      sums[(y + 1) * stride + x + 1] = sums[y * stride + x + 1] + rowSum;
    }
  }
  const radius = Math.max(20, Math.round(20 * scale));
  for (let y = 0; y < pixelHeight; y++) {
    for (let x = 0; x < pixelWidth; x++) {
      const left = Math.max(0, x - radius);
      const right = Math.min(pixelWidth, x + radius + 1);
      const top = Math.max(0, y - radius);
      const bottom = Math.min(pixelHeight, y + radius + 1);
      const average = (sums[bottom * stride + right] - sums[top * stride + right] -
        sums[bottom * stride + left] + sums[top * stride + left]) / ((right - left) * (bottom - top));
      const index = (y * pixelWidth + x) * 4;
      const gray = 0.299 * data[index] + 0.587 * data[index + 1] + 0.114 * data[index + 2];
      data[index] = data[index + 1] = data[index + 2] = gray < average - 13 ? 0 : 255;
    }
  }
  context.putImageData(pixels, 0, 0);
  return canvas;
}

async function loadReceiptImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return prepareReceiptImage(image);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function scanReceipt(event) {
  const file = event.target.files[0];
  if (!file) return;
  const status = $("#status");
  const inputs = [$("#photo"), $("#receipt-file")];
  const buttons = [$(".scan-button"), $(".file-button")];
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  clearError(errorBox);
  status.hidden = false;
  status.textContent = "Forbereder tekstgjenkjenning …";
  buttons.forEach(button => button.classList.add("disabled"));
  inputs.forEach(input => { input.disabled = true; });
  let worker;
  let pdf;
  let pageNumber = 0;
  let pageCount = 0;
  try {
    if (!isPdf && !file.type.startsWith("image/")) {
      throw new Error("Velg en PDF eller et bilde.");
    }
    if (!window.Tesseract) throw new Error("Tekstgjenkjenningen kunne ikke lastes. Kontroller at alle appfilene er tilgjengelige.");
    const base = new URL("vendor/", document.baseURI).href.replace(/\/$/, "");
    worker = await Tesseract.createWorker("nor", 1, {
      workerPath: `${base}/worker.min.js`,
      corePath: base,
      langPath: base,
      workerBlobURL: false,
      logger: progress => {
        if (progress.status === "recognizing text") {
          const page = pageCount > 1 ? ` side ${pageNumber} av ${pageCount}` : "";
          status.textContent = `Leser kvittering${page} … ${Math.round(progress.progress * 100)} %`;
        }
      }
    });
    status.textContent = "Forbedrer bildet …";
    await new Promise(resolve => setTimeout(resolve, 0));
    await worker.setParameters({ tessedit_pageseg_mode: "6" });
    const pages = [];
    if (isPdf) {
      const pdfjs = await import("./vendor/pdf.min.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("vendor/pdf.worker.min.mjs", document.baseURI).href;
      pdf = await pdfjs.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
      pageCount = pdf.numPages;
      for (pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
        status.textContent = `Forbereder side ${pageNumber} av ${pageCount} …`;
        await new Promise(resolve => setTimeout(resolve, 0));
        const page = await pdf.getPage(pageNumber);
        const original = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: 2000 / Math.max(original.width, original.height) });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Nettleseren kunne ikke åpne PDF-siden.");
        await page.render({ canvasContext: context, viewport }).promise;
        const result = await worker.recognize(prepareReceiptImage(canvas));
        if (!result.data.text.trim()) {
          throw new Error(`Fant ingen tekst på side ${pageNumber}. Kontroller at skanningen er tydelig.`);
        }
        pages.push(result.data.text);
        page.cleanup();
      }
    } else {
      const image = await loadReceiptImage(file);
      const result = await worker.recognize(image);
      pages.push(result.data.text);
    }
    const text = pages.join("\n").trim();
    if (!text) throw new Error("Fant ingen tekst. Prøv igjen med bedre lys og et skarpere bilde.");
    openEditor(ReceiptParser.parse(text));
  } catch (error) {
    showError(errorBox, `Kunne ikke lese filen: ${error.message || String(error)}`);
  } finally {
    if (pdf) {
      try {
        await pdf.destroy();
      } catch (error) {
        showError(errorBox, `Kunne ikke avslutte PDF-leseren: ${error.message || String(error)}`);
      }
    }
    if (worker) {
      try {
        await worker.terminate();
      } catch (error) {
        showError(errorBox, `Kunne ikke avslutte tekstgjenkjenningen: ${error.message || String(error)}`);
      }
    }
    status.hidden = true;
    buttons.forEach(button => button.classList.remove("disabled"));
    inputs.forEach(input => { input.disabled = false; });
    event.target.value = "";
  }
}

$("#photo").addEventListener("change", scanReceipt);
$("#receipt-file").addEventListener("change", scanReceipt);

loadReceipts();
renderList();
