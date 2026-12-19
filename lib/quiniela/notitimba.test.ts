import assert from "node:assert/strict";
import test from "node:test";
import {
  parseNotitimbaNocturnaAyer,
  parseNotitimbaResponse,
} from "./notitimba";

const IN_PROGRESS_AJAX = `
dç580çbanner|<div class="qCnt"><table class="qTbl">
<tr><th><td>PREVIA<td>PRIMERO<td>MATUTINA<td>VESPERTINA<td>NOCTURNA
<tr><th>La Ciudad<td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div>
<tr><th>La Provincia<td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div>
<tr><th>Santa Fe<td><div class="qTDd">4328</div><td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div>
<tr><th>Córdoba<td><div class="qTDd">3414</div><td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div>
<tr><th>Entre Ríos<td><div class="qTDd">4635</div><td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div>
</table>
<table class="qTbl"><tr><th>Catamarca<td><div class="qTDc" onclick="prm('2026-12-19',13,0)">1756</div>
</table></div>
`;

const FINALIZED_AJAX = `
<table class="qTbl">
<tr><th>La Ciudad<td><div class="qTDc" onclick="prm('2026-12-18',0,0)">6833</div>
<td><div class="qTDc" onclick="prm('2026-12-18',0,1)">6966</div>
<td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div>
<tr><th>Santa Fe<td><div class="qTDc">3419</div>
<td><div class="qTD"></div><td><div class="qTD"></div><td><div class="qTD"></div>
<td><div class="qTDc">51267</div>
</table>
`;

const STATIC_UNOCT = `
<table id="Unoct" class="Utbl">
<tr><th><th class="thFch">viernes<br>18/12<th class="thFch">jueves<br>17/12
<tr><th>La Ciudad<td onclick="prm('2026-12-18',0,4)">2770<td onclick="prm('2026-12-17',0,4)">1395
<tr><th>La Provincia<td onclick="prm('2026-12-18',1,4)">7641<td onclick="prm('2026-12-17',1,4)">7734
<tr><th>Santa Fe<td onclick="prm('2026-12-18',2,4)">5815<td onclick="prm('2026-12-17',2,4)">1196
<tr><th>Córdoba<td onclick="prm('2026-12-18',3,4)">1490<td onclick="prm('2026-12-17',3,4)">4960
<tr><th>Entre Ríos<td onclick="prm('2026-12-18',4,4)">6351<td onclick="prm('2026-12-17',4,4)">9593
<tr><th>Montevideo<td onclick="prm('2026-12-18',5,4)">2168<td onclick="prm('2026-12-17',5,4)">1754
</table>
`;

test("parseNotitimba reads in-progress qTDd cabezas", () => {
  const parsed = parseNotitimbaResponse(IN_PROGRESS_AJAX);
  assert.equal(parsed.previa.santa_fe, "4328");
  assert.equal(parsed.previa.cordoba, "3414");
  assert.equal(parsed.previa.entre_rios, "4635");
  assert.equal(parsed.previa.ciudad, undefined);
  assert.equal(parsed.previa.provincia, undefined);
  assert.equal(parsed.primero.santa_fe, undefined);
});

test("parseNotitimba still reads finalized qTDc cabezas", () => {
  const parsed = parseNotitimbaResponse(FINALIZED_AJAX);
  assert.equal(parsed.previa.ciudad, "6833");
  assert.equal(parsed.primero.ciudad, "6966");
  assert.equal(parsed.previa.santa_fe, "3419");
  assert.equal(parsed.nocturna.santa_fe, "51267");
});

test("parseNotitimba returns empty data when html is missing", () => {
  const parsed = parseNotitimbaResponse(null);
  assert.equal(parsed.previa.ciudad, undefined);
});

test("parseNotitimbaNocturnaAyer reads Friday results on Saturday", () => {
  const saturday = new Date("2026-12-19T10:21:00");
  const ayer = parseNotitimbaNocturnaAyer(STATIC_UNOCT, saturday);
  assert.equal(ayer.ciudad, "2770");
  assert.equal(ayer.provincia, "7641");
  assert.equal(ayer.santa_fe, "5815");
  assert.equal(ayer.cordoba, "1490");
  assert.equal(ayer.entre_rios, "6351");
  assert.equal(ayer.montevideo, "2168");
});

test("parseNotitimbaNocturnaAyer uses Saturday results on Monday", () => {
  const html = `
    <table id="Unoct">
      <tr><th>La Ciudad<td onclick="prm('2026-12-19',0,4)">1111<td onclick="prm('2026-12-18',0,4)">2770
    </table>
  `;
  const monday = new Date("2026-12-21T09:00:00");
  const ayer = parseNotitimbaNocturnaAyer(html, monday);
  assert.equal(ayer.ciudad, "1111");
});
