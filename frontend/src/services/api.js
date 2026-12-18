import { AI_TIMEOUT_MS, USE_MOCK } from "../data/constants";
import { ApiError } from "./ApiError";
import { mockApi } from "./mockApi";

export { ApiError };

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "");

async function request(path, { timeoutMs, ...options } = {}) {
  if (!API_BASE_URL) {
    throw new ApiError(
      "The API URL is not configured. Add VITE_API_BASE_URL to your environment."
    );
  }

  const signal = options.signal ?? (timeoutMs ? AbortSignal.timeout(timeoutMs) : undefined);
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error.name === "TimeoutError") {
      throw new ApiError("The AI took too long to respond. Try again.");
    }
    if (error.name === "AbortError") throw error;
    throw new ApiError(
      "Could not connect to the server. Check your connection and try again."
    );
  }

  const responseText = await response.text();
  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  if (!response.ok) {
    const message =
      data && typeof data === "object"
        ? [data.message, data.error].find((m) => typeof m === "string")
        : null;

    throw new ApiError(message ?? `The request failed (${response.status}).`, {
      status: response.status,
      details: data,
    });
  }

  return data;
}

// Accept either [...] or { items: [...] } from the backend.
const list = (data) => (Array.isArray(data) ? data : data?.items ?? []);
const post = (path, body, options) =>
  request(path, { method: "POST", body: JSON.stringify(body), ...options });
const ai = (path, body) => post(`/ai/${path}`, body, { timeoutMs: AI_TIMEOUT_MS });

const realApi = {
  getStock: ({ signal } = {}) => request("/stock", { signal }).then(list),
  getShelters: ({ signal } = {}) => request("/shelters", { signal }).then(list),
  getPickups: ({ signal } = {}) => request("/pickups", { signal }).then(list),

  // payload: { pickupId, volunteerName, version }. A stale version should return HTTP 409.
  claimPickup: (payload) => post("/claims", payload),

  createPickup: (payload) => post("/pickups", payload),

  saveShelterNeeds: (shelterId, { needs, sourceText }) =>
    request(`/shelters/${encodeURIComponent(shelterId)}/needs`, {
      method: "PUT",
      body: JSON.stringify({ needs, sourceText }),
    }),

  // Gen AI: all calls go through the backend, no keys in the browser.
  parseRequest: (text) => ai("parse-request", { text }),
  matchCentres: (shelterId) => ai("match", { shelterId }).then((d) => d?.matches ?? []),
  explainMatch: (pickupId) => ai("explain-match", { pickupId }),
  getInsights: () => request("/ai/insights", { timeoutMs: AI_TIMEOUT_MS }),
};

// Flip VITE_USE_MOCK in .env to switch between demo data and the real backend.
const active = USE_MOCK ? mockApi : realApi;

export const getStock = (options) => active.getStock(options);
export const getShelters = (options) => active.getShelters(options);
export const getPickups = (options) => active.getPickups(options);
export const claimPickup = (payload) => active.claimPickup(payload);
export const createPickup = (payload) => active.createPickup(payload);
export const saveShelterNeeds = (shelterId, payload) => active.saveShelterNeeds(shelterId, payload);
export const parseRequest = (text) => active.parseRequest(text);
export const matchCentres = (shelterId) => active.matchCentres(shelterId);
export const explainMatch = (pickupId) => active.explainMatch(pickupId);
export const getInsights = () => active.getInsights();

// Convenience object used by the newer components (same functions as the named exports).
export const api = active;
