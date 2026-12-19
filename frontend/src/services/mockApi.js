import { ApiError } from "./ApiError";
import { seed } from "../data/mockData";
import { CATEGORIES, categoryLabel } from "../data/constants";

// In-memory backend for demos. State resets on page refresh.
const db = JSON.parse(JSON.stringify(seed));
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms + Math.random() * 250));
const copy = (v) => JSON.parse(JSON.stringify(v));
const nowIso = () => new Date().toISOString();

const pointName = (id) => db.points.find((p) => p.id === id)?.name ?? id;
const shelterOf = (id) => db.shelters.find((s) => s.id === id);
const available = (s) => Math.max(s.quantity - s.reserved, 0);
const unmetFor = (shelter, category) => {
  const n = shelter.needs.find((x) => x.category === category);
  return n ? Math.max(n.quantity - n.fulfilled, 0) : 0;
};

const withNames = (p) => ({ ...p, pointName: pointName(p.pointId), shelterName: shelterOf(p.shelterId)?.name });
const stockView = (s) => ({ ...s, pointName: pointName(s.pointId) });

function applyClaim(pickup, volunteerName) {
  pickup.status = "claimed";
  pickup.claimedBy = volunteerName;
  pickup.version += 1;
  const stock = db.stock.find((s) => s.pointId === pickup.pointId && s.category === pickup.category);
  if (stock) {
    stock.reserved += pickup.quantity;
    stock.version += 1;
    stock.updatedAt = nowIso();
  }
}

const URGENT_WORDS = /\b(urgent(?:ly)?|asap|tonight|today|immediately|right away)\b/i;
const KEYWORDS = { blanket: "blankets?", jacket: "jackets?|coats?" };

export const mockApi = {
  async getStock() {
    await delay();
    return copy(db.stock.map(stockView));
  },

  async getShelters() {
    await delay();
    return copy(db.shelters);
  },

  async getPickups(params = {}) {
    await delay();
    const rows = db.pickups.filter((p) => !params.status || p.status === params.status);
    return copy(rows.map(withNames));
  },

  async claimPickup({ pickupId: id, volunteerName, version }) {
    await delay();
    const pickup = db.pickups.find((p) => p.id === id);
    if (!pickup) throw new ApiError("Pickup not found.", { status: 404 });
    if (pickup.status !== "open" || pickup.version !== version) {
      throw new ApiError("This pickup was already claimed or changed.", { status: 409 });
    }
    applyClaim(pickup, volunteerName);
    return copy(withNames(pickup));
  },

  // Demo only: another volunteer claims this pickup behind the user's back.
  async simulateOtherClaim(pickupId) {
    await delay(200);
    const pickup = db.pickups.find((p) => p.id === pickupId);
    if (pickup && pickup.status === "open") applyClaim(pickup, "Another volunteer");
  },

  async createPickup({ pointId, shelterId, category, quantity }) {
    await delay();
    const pickup = {
      id: `pk${Date.now()}`,
      pointId,
      shelterId,
      category,
      quantity,
      status: "open",
      claimedBy: null,
      version: 1,
      createdAt: nowIso(),
    };
    db.pickups.unshift(pickup);
    return copy(withNames(pickup));
  },

  async saveShelterNeeds(shelterId, { needs }) {
    await delay();
    const shelter = shelterOf(shelterId);
    if (!shelter) throw new ApiError("Shelter not found.", { status: 404 });
    shelter.needs = needs.map((n) => ({
      ...n,
      fulfilled: shelter.needs.find((x) => x.category === n.category)?.fulfilled ?? 0,
    }));
    shelter.updatedAt = nowIso();
    return copy(shelter);
  },

  // ---- Fake AI: simple rules so the UI flows can be demoed offline ----
  async parseRequest(text) {
    await delay(700);
    const urgency = URGENT_WORDS.test(text) ? "urgent" : "normal";
    const needs = [];
    for (const { value } of CATEGORIES) {
      const kw = KEYWORDS[value] ?? value;
      const before = new RegExp(`(?<![\\d.])(\\d+)(?![\\d.])\\s*(?:[a-z']+\\s+){0,2}(?:${kw})\\b`,"i").exec(text);
      const after = new RegExp(`\\b(?:${kw})\\b[^\\d.]{0,20}(?<![\\d.])(\\d+)(?![\\d.])`,"i").exec(text);
      const qty = before?.[1] ?? after?.[1];
      if (qty) needs.push({ category: value, quantity: Number(qty), urgency });
    }
    return {
      needs,
      notes: needs.length ? "Demo parser: matches numbers next to item names." : undefined,
      confidence: needs.length ? 0.85 : 0.3,
    };
  },

  async matchCentres(shelterId) {
    await delay(800);
    const shelter = shelterOf(shelterId);
    if (!shelter) throw new ApiError("Shelter not found.", { status: 404 });
    const matches = [];
    for (const need of shelter.needs) {
      const unmet = unmetFor(shelter, need.category);
      if (!unmet) continue;
      db.stock
        .filter((s) => s.category === need.category && available(s) > 0)
        .sort((a, b) => available(b) - available(a))
        .slice(0, 2)
        .forEach((s) => {
          const qty = Math.min(unmet, available(s));
          matches.push({
            pointId: s.pointId,
            pointName: pointName(s.pointId),
            category: s.category,
            quantity: qty,
            score: Math.min(1, 0.3 + 0.7 * (qty / unmet)),
            reason: `${shelter.name} still needs ${unmet} ${categoryLabel(s.category).toLowerCase()}${
              need.urgency === "urgent" ? " (marked urgent)" : ""
            }. ${pointName(s.pointId)} has ${available(s)} unreserved, enough to cover ${qty}.`,
          });
        });
    }
    return matches.sort((a, b) => b.score - a.score).slice(0, 5);
  },

  async explainMatch(pickupId) {
    await delay(600);
    const p = db.pickups.find((x) => x.id === pickupId);
    if (!p) throw new ApiError("Pickup not found.", { status: 404 });
    const shelter = shelterOf(p.shelterId);
    const stock = db.stock.find((s) => s.pointId === p.pointId && s.category === p.category);
    const need = shelter?.needs.find((n) => n.category === p.category);
    const label = categoryLabel(p.category).toLowerCase();
    return {
      explanation:
        `${shelter?.name} asked for ${need?.quantity ?? "some"} ${label} and has received ${need?.fulfilled ?? 0} so far. ` +
        `${pointName(p.pointId)} holds ${stock ? stock.quantity : "enough"} in stock, so moving ${p.quantity} closes ` +
        `${need ? Math.round((p.quantity / need.quantity) * 100) : 0}% of the original request.`,
    };
  },

  async getInsights() {
    await delay(900);
    const highlights = [];
    let totalAvail = 0;
    let totalUnmet = 0;
    for (const { value, label } of CATEGORIES) {
      const avail = db.stock.filter((s) => s.category === value).reduce((n, s) => n + available(s), 0);
      const unmet = db.shelters.reduce((n, sh) => n + unmetFor(sh, value), 0);
      totalAvail += avail;
      totalUnmet += unmet;
      if (unmet > avail) {
        highlights.push({
          severity: "critical",
          title: `Not enough ${label.toLowerCase()}`,
          detail: `Shelters need ${unmet} more, but only ${avail} are unreserved across collection points.`,
        });
      } else if (unmet > 0 && avail > unmet * 2) {
        highlights.push({
          severity: "info",
          title: `Surplus ${label.toLowerCase()}`,
          detail: `${avail} are available against ${unmet} requested. Consider redirecting extras.`,
        });
      }
    }
    const stale = db.pickups.filter((p) => p.status === "open" && Date.now() - new Date(p.createdAt) > 60 * 60000);
    if (stale.length) {
      highlights.push({
        severity: "warning",
        title: `${stale.length} open pickup${stale.length > 1 ? "s" : ""} waiting over an hour`,
        detail: "These haven't been claimed yet. A reminder to volunteers may help.",
      });
    }
    return {
      generatedAt: nowIso(),
      summary: `${totalAvail} units are available across ${db.points.length} collection points, and shelters still need ${totalUnmet}.`,
      highlights,
    };
  },
};