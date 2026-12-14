"use strict";

window.ReceiptParser = {
  parse(text) {
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const dateMatch = text.match(/\b(\d{2})[./-](\d{2})[./-](\d{4})\b/);
    let date = "";
    if (dateMatch) {
      const [, day, month, year] = dateMatch;
      const candidate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
      if (candidate.getUTCFullYear() === Number(year) &&
          candidate.getUTCMonth() === Number(month) - 1 &&
          candidate.getUTCDate() === Number(day)) date = `${year}-${month}-${day}`;
    }
    const time = text.match(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/)?.[0] || "";
    const shop = lines.find(line => /[a-zæøå]/i.test(line) &&
      !/\d{2}[./-]\d{2}[./-]\d{2,4}/.test(line)) || "";
    const ignored = /\b(sum|total|totalt|betalt|bankkort|bankterminal|visa|mastercard|kontant|veksel|mva|moms|kortnummer|terminal|rabatt|bonus|avrunding|kvittering|dato|klokkeslett)\b|å betale|org\.?nr/i;
    const items = [];
    for (const line of lines) {
      if (line === shop || ignored.test(line)) continue;
      const match = line.match(/^(.+?)\s+(\d+[,.]\d{2})\s*$/);
      if (!match || !/[a-zæøå]/i.test(match[1])) continue;
      let name = match[1].trim();
      let quantity = "1";
      const amount = name.match(/\s+(\d+(?:[,.]\d+)?)\s*(?:x|stk)\s*(?:\d+[,.]\d{2})?\s*$/i);
      if (amount) {
        quantity = amount[1];
        name = name.slice(0, amount.index).trim();
      }
      if (name) items.push({ name, quantity, price: match[2] });
    }
    return { shop, date, time, items, recognizedText: text };
  }
};
