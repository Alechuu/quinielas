import { NextResponse } from "next/server";
import { notifyApiFailure } from "@/lib/alerts/notify-api-failure";
import { fetchDejugadasCabezas } from "@/lib/quiniela/dejugadas";
import { mergeParsedDataFromFallback } from "@/lib/quiniela/merge";
import { notitimbaFetch } from "@/lib/quiniela/notitimba-fetch";
import {
  getDateString,
  getPreviousNocturnaDate,
  nocturnaRecordHasValues,
  parseNotitimbaNocturnaAyer,
  parseNotitimbaResponse,
} from "@/lib/quiniela/notitimba";
import {
  emptyParsedData,
  parsedDataHasValues,
  SORTEO_ORDER,
  type ParsedData,
  type ProvinciaKeyInternal,
  type SorteoKeyInternal,
} from "@/lib/quiniela/types";

/* =========================
   TYPES
========================= */

// Keys expected by the table component
type ProvinciaKeyTable =
  | "Provincia"
  | "Ciudad"
  | "Cordoba"
  | "Santa Fe"
  | "Entre Rios"
  | "Montevideo";

type SorteoKeyTable =
  | "Previa"
  | "Primera"
  | "Matutina"
  | "Vespertina"
  | "Nocturna";

// Response format expected by the table
interface QuinielaResponse {
  fecha: string;
  fechaAyer: string;
  consultado: string;
  sorteos: {
    [provincia in ProvinciaKeyTable]?: {
      [sorteo in SorteoKeyTable]?: string | null;
    };
  };
  nocturnasAyer: {
    [provincia in ProvinciaKeyTable]?: string | null;
  };
}

/* =========================
   URLS
========================= */

const URL_NOTITIMBA = "https://notitimba.com/lots/";

/* =========================
   MAPPINGS
========================= */

// Maps internal key to table key (for provincia)
const PROVINCIA_TO_TABLE: Record<ProvinciaKeyInternal, ProvinciaKeyTable> = {
  provincia: "Provincia",
  ciudad: "Ciudad",
  cordoba: "Cordoba",
  santa_fe: "Santa Fe",
  entre_rios: "Entre Rios",
  montevideo: "Montevideo",
};

// Maps internal key to table key (for sorteo)
const SORTEO_TO_TABLE: Record<SorteoKeyInternal, SorteoKeyTable> = {
  previa: "Previa",
  primero: "Primera",
  matutina: "Matutina",
  vespertina: "Vespertina",
  nocturna: "Nocturna",
};

// Expected sorteo completion times (Argentina time) + 15-min grace period
// Previa ~10:15, Primero ~12:00, Matutina ~15:00, Vespertina ~18:00, Nocturna ~21:00
const SORTEO_DEADLINE: Partial<
  Record<SorteoKeyInternal, { hours: number; minutes: number }>
> = {
  previa: { hours: 10, minutes: 30 },
  primero: { hours: 12, minutes: 15 },
  matutina: { hours: 15, minutes: 15 },
  vespertina: { hours: 18, minutes: 15 },
  nocturna: { hours: 21, minutes: 15 },
};

// AJAX endpoint for notitimba (v=1 forces the traditional results view)
const URL_NOTITIMBA_AJAX = `${URL_NOTITIMBA}cfms/aQsEq.php?v=1`;

/* =========================
   HELPER FUNCTIONS
========================= */

function getArgentinaTime(): Date {
  return new Date(
    new Date().toLocaleString("en-US", {
      timeZone: "America/Argentina/Buenos_Aires",
    })
  );
}

function getFechaString(date: Date): string {
  const dias = [
    "Domingo",
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
  ];
  const meses = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];

  const diaSemana = dias[date.getDay()];
  const dia = date.getDate();
  const mes = meses[date.getMonth()];

  return `${diaSemana} ${dia} de ${mes}`;
}

function getConsultadoString(now: Date): string {
  const hours = now.getHours().toString().padStart(2, "0");
  const minutes = now.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes} hs`;
}

function getDebugNowFromRequest(request: Request): Date | null {
  const url = new URL(request.url);
  const isDebug = url.searchParams.get("debug") !== null;
  const simTime = url.searchParams.get("simTime");

  if (!isDebug || !simTime) return null;

  const match = simTime.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!match) return null;

  const now = getArgentinaTime();
  now.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return now;
}

/* =========================
   FETCH NOTITIMBA
========================= */

interface NotitimbaFetchResult {
  staticHtml: string | null; // Full page HTML (contains historical tables like #Unoct)
  ajaxHtml: string | null; // AJAX response (today's results in qTbl tables)
  error?: string;
}

// Fetches notitimba in two steps:
// 1. Visit /lots/ to get session cookies + the static page HTML (historical tables)
// 2. Call the AJAX endpoint with session cookies to get today's results
async function fetchNotitimbaData(): Promise<NotitimbaFetchResult> {
  const headers = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    "Accept-Language": "es-AR,es;q=0.9,en;q=0.8",
  };

  try {
    // Step 1: Visit the page to establish a session and get cookies + static HTML
    const pageRes = await notitimbaFetch(URL_NOTITIMBA, {
      headers,
    });

    const pageBuffer = await pageRes.arrayBuffer();
    const staticHtml = new TextDecoder("iso-8859-1").decode(pageBuffer);

    const cookies = pageRes.headers.getSetCookie?.() ?? [];
    const cookieString = cookies.map((c) => c.split(";")[0]).join("; ");

    if (!cookieString) {
      console.warn("[Quiniela] No session cookies received from notitimba.");
    }

    // Step 2: Fetch the AJAX endpoint with session cookies
    // v=1 forces the traditional results view (instead of live "sorteo virtual")
    const ajaxRes = await notitimbaFetch(URL_NOTITIMBA_AJAX, {
      headers: {
        ...headers,
        Accept: "*/*",
        Referer: URL_NOTITIMBA,
        Cookie: cookieString,
      },
    });

    const ajaxBuffer = await ajaxRes.arrayBuffer();
    const ajaxHtml = new TextDecoder("iso-8859-1").decode(ajaxBuffer);

    return { staticHtml, ajaxHtml };
  } catch (e) {
    const detail = e instanceof Error ? e.message : "Error de red";
    console.error("[Quiniela] Fetch error (notitimba):", e);
    return { staticHtml: null, ajaxHtml: null, error: detail };
  }
}

// Check if a sorteo should have completed by now (past its time + 15-min grace)
function isSorteoPastDeadline(sorteo: SorteoKeyInternal, now: Date): boolean {
  const deadline = SORTEO_DEADLINE[sorteo];
  if (!deadline) return false;

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const deadlineMinutes = deadline.hours * 60 + deadline.minutes;

  return currentMinutes >= deadlineMinutes;
}

function fillNocturnaAyerFromParsed(
  dataAyer: ParsedData,
  nocturnaAyer: Record<string, string | undefined>
) {
  for (const [provincia, value] of Object.entries(nocturnaAyer)) {
    if (value && !dataAyer.nocturna[provincia as ProvinciaKeyInternal]) {
      dataAyer.nocturna[provincia as ProvinciaKeyInternal] = value;
    }
  }
}

/* =========================
   TRANSFORM TO TABLE FORMAT
========================= */

function transformToTableFormat(
  dataHoy: ParsedData,
  dataAyer: ParsedData,
  now: Date
): QuinielaResponse {
  const ayer = getPreviousNocturnaDate(now);

  const result: QuinielaResponse = {
    fecha: getFechaString(now),
    fechaAyer: getFechaString(ayer),
    consultado: getConsultadoString(now),
    sorteos: {},
    nocturnasAyer: {},
  };

  // Initialize sorteos structure (provincia -> sorteo)
  const provincias = Object.values(PROVINCIA_TO_TABLE);
  for (const provinciaTable of provincias) {
    result.sorteos[provinciaTable] = {};
  }

  // Fill sorteos with today's data
  // Before the nocturna draw time, keep showing yesterday's nocturna values.
  const shouldUseAyerNocturnaForHoy = !isSorteoPastDeadline("nocturna", now);
  for (const sorteoInternal of SORTEO_ORDER) {
    const sorteoTable = SORTEO_TO_TABLE[sorteoInternal];

    for (const [provinciaInternal, provinciaTable] of Object.entries(
      PROVINCIA_TO_TABLE
    )) {
      const provinciaKey = provinciaInternal as ProvinciaKeyInternal;

      // Montevideo only runs vespertina + nocturna on notitimba; the UI shows
      // today's draw under Matutina instead of Vespertina.
      if (provinciaKey === "montevideo" && sorteoInternal === "vespertina") {
        continue;
      }

      let value = dataHoy[sorteoInternal][provinciaKey];

      if (provinciaKey === "montevideo" && sorteoInternal === "matutina") {
        value =
          dataHoy.matutina.montevideo ?? dataHoy.vespertina.montevideo;
      }

      if (
        sorteoInternal === "nocturna" &&
        !value &&
        shouldUseAyerNocturnaForHoy
      ) {
        value = dataAyer.nocturna[provinciaKey];
      }

      if (value) {
        result.sorteos[provinciaTable]![sorteoTable] = value;
      }
    }
  }

  // Fill nocturnasAyer with yesterday's nocturna data
  for (const [provinciaInternal, provinciaTable] of Object.entries(
    PROVINCIA_TO_TABLE
  )) {
    const value = dataAyer.nocturna[provinciaInternal as ProvinciaKeyInternal];
    if (value) {
      result.nocturnasAyer[provinciaTable] = value;
    }
  }

  return result;
}

/* =========================
   GET ROUTE
========================= */

export async function GET(request: Request) {
  try {
    const now = getDebugNowFromRequest(request) ?? getArgentinaTime();

    const { staticHtml, ajaxHtml, error } = await fetchNotitimbaData();

    if (!ajaxHtml) {
      notifyApiFailure(
        "quiniela",
        error
          ? `Notitimba: sin respuesta AJAX (${error})`
          : "Notitimba: sin respuesta AJAX (sitio caído o bloqueo)"
      );
    }

    const dataHoyNotitimba = parseNotitimbaResponse(ajaxHtml);
    const dejugadasHoy = await fetchDejugadasCabezas(getDateString(now));
    const dataHoy =
      dejugadasHoy != null
        ? mergeParsedDataFromFallback(dataHoyNotitimba, dejugadasHoy)
        : dataHoyNotitimba;

    const dataAyer = emptyParsedData();
    fillNocturnaAyerFromParsed(
      dataAyer,
      parseNotitimbaNocturnaAyer(staticHtml, now)
    );

    if (!nocturnaRecordHasValues(dataAyer.nocturna)) {
      const dejugadasAyer = await fetchDejugadasCabezas(
        getDateString(getPreviousNocturnaDate(now))
      );
      if (dejugadasAyer) {
        fillNocturnaAyerFromParsed(dataAyer, dejugadasAyer.nocturna);
      }
    }

    const hasToday = parsedDataHasValues(dataHoy);
    const hasAyer = nocturnaRecordHasValues(dataAyer.nocturna);

    if (!hasToday && !hasAyer) {
      if (ajaxHtml && !ajaxHtml.includes("qTbl")) {
        notifyApiFailure(
          "quiniela",
          "Notitimba: respuesta sin tablas qTbl (¿cambió el HTML/API?)"
        );
      }
      return NextResponse.json(
        { error: "Datos de quiniela incompletos" },
        { status: 502 }
      );
    }

    const response = transformToTableFormat(dataHoy, dataAyer, now);

    return NextResponse.json(response);
  } catch (e) {
    console.error(e);
    const detail = e instanceof Error ? e.message : "Error quiniela";
    notifyApiFailure("quiniela", detail);

    return NextResponse.json({ error: "Error quiniela" }, { status: 500 });
  }
}
