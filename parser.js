"use strict";

window.ReceiptParser = {
  parse(text) {
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const dateMatch = text.match(/\b(\d{2})[./-](\d{2})[./-](\d{4}|\d{2})\b/);
    let date = "";
    if (dateMatch) {
      const [, day, month, shortYear] = dateMatch;
      const year = shortYear.length === 2 ? `20${shortYear}` : shortYear;
      const candidate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
      if (candidate.getUTCFullYear() === Number(year) &&
          candidate.getUTCMonth() === Number(month) - 1 &&
          candidate.getUTCDate() === Number(day)) date = `${year}-${month}-${day}`;
    }
    const time = text.match(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/)?.[0] || "";
    const sumIndex = lines.findIndex(line => /\b(?:sum|sun)\s+\d+\s+varer\b/i.test(line));
    const itemCount = sumIndex >= 0 ? lines[sumIndex].match(/\b(?:sum|sun)\s+(\d+)\s+varer\b/i)[1] : "";
    let total = "";
    if (sumIndex >= 0) {
      const onSumLine = lines[sumIndex].match(/\bvarer\b.*?(\d+[,.]\s*\d{2})\s*$/i);
      const adjacent = [lines[sumIndex - 1], lines[sumIndex + 1]].filter(Boolean)
        .map(line => line.match(/^[\s|=]*?(\d+[,.]\s*\d{2})[\s|=]*$/))
        .find(Boolean);
      total = (onSumLine?.[1] || adjacent?.[1] || "").replace(/\s/g, "");
    }
    if (!total) {
      const totalLine = lines.find(line => /\b(?:total|totalt)\b|å betale/i.test(line) &&
        /\d+[,.]\s*\d{2}\s*$/.test(line));
      total = totalLine?.match(/(\d+[,.]\s*\d{2})\s*$/)?.[1].replace(/\s/g, "") || "";
    }
    const header = lines.slice(0, 20);
    const chain = /\b(?:spar|kiwi|rema\s*1000|meny|joker|bunnpris|coop|extra|obs|prix|mega|matkroken|nærbutikken)\b/i;
    const shop = header.find(line => chain.test(line) && !/www\.|https?:|@/i.test(line))
      ?.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "").trim() ||
      header.find(line => /^[\p{Lu}\d][\p{Lu}\d .&/-]{2,}$/u.test(line) &&
        /\p{L}/u.test(line) && !/kvittering|org\.?nr|foretaksregister|telefon|tlf|www\./i.test(line)) || "";
    const ignored = /\b(sum|total|totalt|betalt|bank|bankkort|bankterminal|visa|mastercard|kontant|veksel|mva|moms|kortnummer|terminal|rabatt|bonus|avrunding|kvittering|dato|klokkeslett)\b|totalbeløp|å betale|org\.?nr/i;
    const items = [];
    for (const line of lines) {
      if (line === shop) continue;
      if (items.length && (/^(?:sum|total|totalt|bank|mva|mva%|moms)\b/i.test(line) ||
          /^sun\s+\d+\s+varer\b/i.test(line))) break;
      if (ignored.test(line)) continue;
      const continuation = line.match(/^[^\d]*?(\d+(?:[,.]\d{1,3})?)\s*(kg|ks|stk)?\s*[x×]\s*(?:k[rge]\s*)?\d+[,.]\d{2}(?:\s+[\p{L}\d|!]{1,4})*\s*$/iu);
      if (continuation && items.length) {
        items[items.length - 1].quantity = continuation[1];
        if (["kg", "ks"].includes(continuation[2]?.toLowerCase())) items[items.length - 1].name += " (kg)";
        continue;
      }
      const match = line.match(/^(.+?)\s+(\d+[,.]\s*\d{1,2})(?:\s+[|!.A-Z]{1,3})*\s*$/i);
      if (!match || !/[a-zæøå]/i.test(match[1])) continue;
      let name = match[1].replace(/\s+\d{1,2}\s*%\s*[-–—|]*\s*$/, "").trim();
      name = name.replace(/^[|+]\s*/, "").replace(/\s+[|—–-]\s*$/, "").trim();
      if (/^(kr|nok)$/i.test(name)) continue;
      let quantity = "1";
      const amount = name.match(/\s+(\d+(?:[,.]\d+)?)\s*(?:x|stk)\s*(?:\d+[,.]\d{2})?\s*$/i);
      if (amount) {
        quantity = amount[1];
        name = name.slice(0, amount.index).trim();
      }
      if (name) {
        const price = match[2].replace(/\s/g, "");
        items.push({ name, quantity, price: /[,.]\d$/.test(price) ? `${price}0` : price });
      }
    }
    return { shop, date, time, itemCount, total, items, recognizedText: text };
  }
};
