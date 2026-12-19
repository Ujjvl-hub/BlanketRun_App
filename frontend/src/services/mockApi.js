import { ApiError } from "./ApiError";
import { seed } from "../data/mockData";
import { CATEGORIES, categoryLabel } from "../data/constants";

// In-memory backend for demos. State resets on page refresh.
const db = JSON.parse(JSON.stringify(seed));
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms + Math.random() * 250));
const copy = (v) => JSON.parse(JSON.stringify(v));
const nowIso = () => new Date().toISOString();

// Mock only: the real backend reads the user from the verified token.
// Must match SESSION_KEY in authService.js.
const SESSION_KEY = "blanketRun.session";
function currentUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY))?.user ?? null;
  } catch {
    return null;
  }
}

const pointName = (id) => db.points.find((p) => p.id === id)?.name ?? id;
const shelterOf = (id) => db.shelters.find((s) => s.id === id);
const available = (s) => Math.max(s.quantity - s.reserved, 0);
const unmetFor = (shelter, category) => {
  const n = shelter.needs.find((x) => x.category === category);
  return n ? Math.max(n.quantity - n.fulfilled, 0) : 0;
};

// A shelter account owns one shelter record, created the first time it is needed.
function ensureShelter(user) {
  let shelter = db.shelters.find((s) => s.ownerId === user.id);
  if (!shelter) {
    shelter = {
      id: `sh_${user.id}`,
      name: user.organization || user.name,
      address: "",
      ownerId: user.id,
      needs: [],
      updatedAt: nowIso(),
    };
    db.shelters.push(shelter);
  }
  return shelter;
}

// A donor account owns one collection point, created the first time it is needed.
function ensurePoint(user) {
  let point = db.points.find((p) => p.ownerId === user.id);
  if (!point) {
    point = { id: `cp_${user.id}`, name: user.organization || user.name, ownerId: user.id };
    db.points.push(point);
  }
  return point;
}

const isShelterUser = (user) => user?.role === "SHELTER";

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
    const user = currentUser();
    if (user?.role === "DONOR") ensurePoint(user);
    return copy(
      db.stock.map((s) => ({
        ...stockView(s),
        isMine: Boolean(user) && db.points.find((p) => p.id === s.pointId)?.ownerId === user.id,
      }))
    );
  },

  async updateStock({ category, quantity }) {
    await delay();
    const user = currentUser();
    if (user?.role !== "DONOR") {
      throw new ApiError("Only donors can manage stock.", { status: 403 });
    }
    if (!CATEGORIES.some((c) => c.value === category)) {
      throw new ApiError("Unknown item type.", { status: 400 });
    }
    const qty = Number(quantity);
    if (!Number.isSafeInteger(qty) || qty < 0) {
      throw new ApiError("Quantity must be a whole number, 0 or more.", { status: 400 });
    }

    const point = ensurePoint(user);
    let stock = db.stock.find((s) => s.pointId === point.id && s.category === category);
    if (!stock) {
      stock = {
        id: `st_${point.id}_${category}`,
        pointId: point.id,
        category,
        quantity: qty,
        reserved: 0,
        version: 1,
        updatedAt: nowIso(),
      };
      db.stock.push(stock);
    } else {
      if (qty < stock.reserved) {
        throw new ApiError(`${stock.reserved} are reserved by claimed pickups, so the total can't be lower.`, {
          status: 409,
        });
      }
      stock.quantity = qty;
      stock.version += 1;
      stock.updatedAt = nowIso();
    }
    return copy({ ...stockView(stock), isMine: true });
  },

  async getShelters() {
    await delay();
    const user = currentUser();
    if (isShelterUser(user)) {
      ensureShelter(user);
      return copy(db.shelters.filter((s) => s.ownerId === user.id));
    }
    // Donors only see shelters that have posted needs.
    return copy(db.shelters.filter((s) => s.needs.length > 0));
  },

  async getPickups(params = {}) {
    await delay();
    const user = currentUser();
    let rows = db.pickups.filter((p) => !params.status || p.status === params.status);
    if (isShelterUser(user)) {
      const own = ensureShelter(user);
      rows = rows.filter((p) => p.shelterId === own.id);
    }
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

  async createPickup({ pointId, category, quantity }) {
    await delay();
    const user = currentUser();
    if (!isShelterUser(user)) {
      throw new ApiError("Only shelters can request pickups.", { status: 403 });
    }
    const pickup = {
      id: `pk${Date.now()}`,
      pointId,
      // Always the caller's own shelter; any client-sent shelterId is ignored.
      shelterId: ensureShelter(user).id,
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
    const user = currentUser();
    const shelter = shelterOf(shelterId);
    if (!shelter) throw new ApiError("Shelter not found.", { status: 404 });
    if (!user || shelter.ownerId !== user.id) {
      throw new ApiError("You can only edit your own shelter.", { status: 403 });
    }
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
    const user = currentUser();
    const shelter = isShelterUser(user) ? ensureShelter(user) : shelterOf(shelterId);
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