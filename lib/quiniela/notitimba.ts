import * as cheerio from "cheerio";
import {
  emptyParsedData,
  isQuinielaNumber,
  SORTEO_ORDER,
  type ParsedData,
  type ProvinciaKeyInternal,
} from "./types";

// Match province name from notitimba HTML to internal key (handles encoding edge cases)
export function matchNotitimbaProvince(
  text: string
): ProvinciaKeyInternal | null {
  const t = text.trim().toLowerCase();
  if (t.includes("ciudad")) return "ciudad";
  if (t.includes("provincia")) return "provincia";
  if (t.includes("santa fe")) return "santa_fe";
  if (t.includes("rdoba")) return "cordoba";
  if (t.includes("entre r")) return "entre_rios";
  if (t.includes("montevideo")) return "montevideo";
  return null;
}

export function getDateString(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Sunday has no draw, so on Monday the previous nocturna is Saturday's.
export function getPreviousNocturnaDate(now: Date): Date {
  const previous = new Date(now);
  previous.setDate(previous.getDate() - 1);
  if (previous.getDay() === 0) {
    previous.setDate(previous.getDate() - 1);
  }
  return previous;
}

// Parse the notitimba AJAX response — it returns today's results inside
// <table class="qTbl"> elements. Columns match SORTEO_ORDER:
// PREVIA, PRIMERO, MATUTINA, VESPERTINA, NOCTURNA.
// Empty cells use class "qTD". Published cabezas use:
// - qTDc: draw finished, click through to the 20 prizes
// - qTDd: cabeza already shown while the rest of the draw is still running
export function parseNotitimbaResponse(html: string | null): ParsedData {
  const data = emptyParsedData();
  if (!html) return data;

  const $ = cheerio.load(html);

  $("table.qTbl").each((_, table) => {
    $(table)
      .find("tr")
      .each((_, row) => {
        const th = $(row).find("th").first();
        if (th.length === 0) return;

        const provinciaKey = matchNotitimbaProvince(th.text());
        if (!provinciaKey) return;

        // Each <td> corresponds to a sorteo column in order
        $(row)
          .find("td")
          .each((colIndex, cell) => {
            if (colIndex >= SORTEO_ORDER.length) return;
            const sorteo = SORTEO_ORDER[colIndex];

            const numDiv = $(cell).find(".qTDc, .qTDd").first();
            if (numDiv.length > 0) {
              const text = numDiv.text().trim();
              if (isQuinielaNumber(text)) {
                data[sorteo][provinciaKey] = text;
              }
            }
          });
      });
  });

  return data;
}

// Parse yesterday's nocturna from the static notitimba page.
// The #Unoct table has historical nocturna draws with dates in onclick attrs:
// <td onclick="prm('YYYY-MM-DD',idx,4)">NUMBER</td>
export function parseNotitimbaNocturnaAyer(
  staticHtml: string | null,
  now: Date
): Record<ProvinciaKeyInternal, string | undefined> {
  const result: Record<string, string | undefined> = {};
  if (!staticHtml) {
    return result as Record<ProvinciaKeyInternal, string | undefined>;
  }

  const $ = cheerio.load(staticHtml);
  const ayerDate = getDateString(getPreviousNocturnaDate(now));

  const table = $("#Unoct");
  if (table.length === 0) {
    return result as Record<ProvinciaKeyInternal, string | undefined>;
  }

  table.find("tr").each((_, row) => {
    const th = $(row).find("th").first();
    if (th.length === 0) return;

    const provinciaKey = matchNotitimbaProvince(th.text());
    if (!provinciaKey) return;

    $(row)
      .find("td")
      .each((_, cell) => {
        const onclick = $(cell).attr("onclick") || "";
        if (onclick.includes(ayerDate)) {
          const text = $(cell).text().trim();
          if (isQuinielaNumber(text)) {
            result[provinciaKey] = text;
          }
          return false;
        }
      });
  });

  return result as Record<ProvinciaKeyInternal, string | undefined>;
}

export function nocturnaRecordHasValues(
  nocturna: Record<string, string | undefined>
): boolean {
  return Object.values(nocturna).some((value) => Boolean(value));
}
