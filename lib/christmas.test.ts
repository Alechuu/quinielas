import assert from "node:assert/strict";
import test from "node:test";
import { isChristmasSeason, resolveChristmasTheme } from "./christmas";

test("Christmas season runs from December 1 through January 6 in Argentina", () => {
  assert.equal(isChristmasSeason(new Date("2026-11-30T23:30:00-03:00")), false);
  assert.equal(isChristmasSeason(new Date("2026-12-01T00:30:00-03:00")), true);
  assert.equal(isChristmasSeason(new Date("2026-12-15T19:00:00-03:00")), true);
  assert.equal(isChristmasSeason(new Date("2026-12-31T23:30:00-03:00")), true);
  assert.equal(isChristmasSeason(new Date("2027-01-01T00:30:00-03:00")), true);
  assert.equal(isChristmasSeason(new Date("2027-01-06T22:00:00-03:00")), true);
  assert.equal(isChristmasSeason(new Date("2027-01-07T00:30:00-03:00")), false);
  assert.equal(isChristmasSeason(new Date("2026-06-21T12:00:00-03:00")), false);
});

test("Argentina midnight is what counts, not UTC", () => {
  // 02:00 UTC on Dec 1 is still Nov 30 in Argentina (UTC-3).
  assert.equal(isChristmasSeason(new Date("2026-12-01T02:00:00Z")), false);
  assert.equal(isChristmasSeason(new Date("2026-12-01T03:00:00Z")), true);
  // 02:30 UTC on Jan 7 is still Jan 6 in Argentina.
  assert.equal(isChristmasSeason(new Date("2027-01-07T02:30:00Z")), true);
  assert.equal(isChristmasSeason(new Date("2027-01-07T03:30:00Z")), false);
});

test("the theme flag overrides the calendar", () => {
  const inSeason = new Date("2026-12-24T12:00:00-03:00");
  const outOfSeason = new Date("2026-07-01T12:00:00-03:00");

  assert.equal(resolveChristmasTheme(false, inSeason), false);
  assert.equal(resolveChristmasTheme(true, outOfSeason), true);
  assert.equal(resolveChristmasTheme("auto", inSeason), true);
  assert.equal(resolveChristmasTheme("auto", outOfSeason), false);
});
