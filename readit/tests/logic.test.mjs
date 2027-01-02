// Test della logica pura di Readit, estratta da index.html (script#readit-logic).
// Esegui con: node tests/logic.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert";

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, "..", "index.html"), "utf8");
const match = html.match(/<script id="readit-logic">([\s\S]*?)<\/script>/);
assert.ok(match, "script#readit-logic non trovato in index.html");
const moduleShim = { exports: {} };
new Function("module", match[1])(moduleShim);
const L = moduleShim.exports;

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("ok -", name); }

const empty = { books: [], entries: [], rewards: [] };
const entry = (date, pages, type = "libro") =>
  ({ id: date + pages + type, bookId: "", title: "X", type, pages, date, rating: 0, note: "", createdAt: 0 });

check("2 gennaio senza letture: 20 pagine da recuperare", () => {
  const s = L.computeStats(empty, "2027-01-02");
  assert.equal(s.total, 0);
  assert.equal(s.elapsed, 2);
  assert.equal(s.balance, -20);
  assert.equal(s.remainingPages, 3650);
  assert.equal(s.remainingDays, 364);
});

check("recupero flessibile: 20 pagine il 2 gennaio azzerano il debito", () => {
  const s = L.computeStats({ ...empty, entries: [entry("2027-01-02", 20)] }, "2027-01-02");
  assert.equal(s.balance, 0);
  assert.equal(s.todayPages, 20);
  assert.equal(s.streak, 1); // il 1° gennaio resta scoperto per la serie
});

check("extra creano credito", () => {
  const s = L.computeStats({ ...empty, entries: [entry("2027-01-01", 35)] }, "2027-01-02");
  assert.equal(s.balance, 15);
});

check("serie consecutiva e migliore", () => {
  const entries = [entry("2027-01-01", 10), entry("2027-01-02", 12),
    entry("2027-01-03", 4), entry("2027-01-04", 10), entry("2027-01-05", 10)];
  const s = L.computeStats({ ...empty, entries }, "2027-01-05");
  assert.equal(s.streak, 2);
  assert.equal(s.bestStreak, 2);
  assert.equal(s.goalDays, 4);
  assert.equal(s.activeDays, 5);
});

check("settimana lunedì-domenica e mese", () => {
  // 2 gennaio 2027 è un sabato; la settimana va da lun 28 dic 2026 a dom 3 gen 2027.
  const s = L.computeStats({ ...empty, entries: [entry("2027-01-01", 10), entry("2027-01-02", 10)] }, "2027-01-02");
  assert.equal(s.weekPages, 20);
  assert.equal(s.monthPages, 20);
  assert.equal(s.monthTarget, 310);
});

check("fine anno: obiettivo raggiunto", () => {
  const s = L.computeStats({ ...empty, entries: [entry("2027-12-31", 3650)] }, "2027-12-31");
  assert.equal(s.remainingPages, 0);
  assert.equal(s.balance, 0);
  assert.equal(s.level.name, "Obiettivo raggiunto");
});

check("ritmo richiesto e previsione", () => {
  const s = L.computeStats({ ...empty, entries: [entry("2027-01-01", 10), entry("2027-01-02", 10)] }, "2027-01-02");
  assert.ok(Math.abs(s.requiredPace - 3630 / 364) < 0.001);
  assert.equal(s.forecastTotal, 3650);
  assert.equal(s.forecastFinish, "2027-12-31");
});

check("tipi di lettura e titoli finiti", () => {
  const state = {
    books: [{ id: "b1", title: "A", type: "fumetto", status: "finished", currentPage: 100, totalPages: 100 }],
    entries: [entry("2027-01-01", 10, "fumetto"), entry("2027-01-02", 10, "manga")],
    rewards: []
  };
  const s = L.computeStats(state, "2027-01-02");
  assert.equal(s.byType.fumetto, 10);
  assert.equal(s.byType.manga, 10);
  assert.equal(s.finishedBooks, 1);
  const ch = L.challenges(state, s);
  assert.equal(ch.find(c => c.name === "Varietà").progress, 2);
});

check("traguardi e livelli", () => {
  const s = L.computeStats({ ...empty, entries: [entry("2027-01-01", 120)] }, "2027-01-01");
  const ms = L.milestones(s);
  assert.equal(ms.find(m => m.name === "100 pagine").got, true);
  assert.equal(ms.find(m => m.name === "250 pagine").got, false);
  assert.equal(s.level.name, "Lettore occasionale");
  assert.equal(s.level.next.at, 250);
});

check("date fuori anno vengono limitate", () => {
  assert.equal(L.clampISO("2026-12-31"), "2027-01-01");
  assert.equal(L.clampISO("2028-01-05"), "2027-12-31");
  assert.equal(L.diffDays("2027-01-01", "2027-12-31"), 364);
});

console.log("\n" + passed + " test superati.");
