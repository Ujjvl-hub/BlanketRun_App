import { AI_TIMEOUT_MS, USE_MOCK } from "../data/constants";
import { ApiError } from "./ApiError";
import { mockApi } from "./mockApi";

export { ApiError };

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "");

// ---- Auth hooks -------------------------------------------------------------
// The auth layer registers these. api.js stays unaware of how login works.
let getAuthToken = () => null;
let onUnauthorized = null;

/** fn may be sync or async and should return the current token string or null. */
export function setAuthTokenProvider(fn) {
  getAuthToken = typeof fn === "function" ? fn : () => null;
}

/** fn is called once whenever the server answers 401 (expired/invalid session). */
export function setUnauthorizedHandler(fn) {
  onUnauthorized = typeof fn === "function" ? fn : null;
}

// Combine the caller's signal (if any) with a timeout (if any).
function buildSignal(callerSignal, timeoutMs) {
  const timeoutSignal = timeoutMs ? AbortSignal.timeout(timeoutMs) : undefined;
  if (callerSignal && timeoutSignal) {
    return typeof AbortSignal.any === "function"
      ? AbortSignal.any([callerSignal, timeoutSignal])
      : callerSignal;
  }
  return callerSignal ?? timeoutSignal;
}

async function request(path, { timeoutMs, ...options } = {}) {
  if (!API_BASE_URL) {
    throw new ApiError(
      "The API URL is not configured. Add VITE_API_BASE_URL to your environment."
    );
  }

  const signal = buildSignal(options.signal, timeoutMs);
  const token = await getAuthToken();
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error.name === "TimeoutError") {
      throw new ApiError(
        path.startsWith("/ai/")
          ? "The AI took too long to respond. Try again."
          : "The request took too long. Try again."
      );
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
    if (response.status === 401) {
      onUnauthorized?.();
      throw new ApiError("Your session has expired. Please sign in again.", {
        status: 401,
        details: data,
      });
    }

    const message =
      data && typeof data === "object"
        ? [data.message, data.error].find((m) => typeof m === "string")
        : null;

    throw new ApiError(
      response.status === 403
        ? "You don't have permission to do that."
        : message ?? `The request failed (${response.status}).`,
      { status: response.status, details: data }
    );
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

  // Optional { status } is sent as ?status=... (backend support still to be verified).
  getPickups: ({ signal, status } = {}) => {
    const qs = status ? `?${new URLSearchParams({ status })}` : "";
    return request(`/pickups${qs}`, { signal }).then(list);
  },

  // Donor sets the total for one category at their own collection point.
  // The backend must find the point from the token, never from the request.
  updateStock: ({ category, quantity }) =>
    request(`/stock/mine/${encodeURIComponent(category)}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    }),

  // payload: { pickupId, volunteerName, version }. A stale version should return HTTP 409.
  // NOTE: once auth exists, the backend must take the claimer from the token, not volunteerName.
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
export const updateStock = (payload) => active.updateStock(payload);
export const claimPickup = (payload) => active.claimPickup(payload);
export const createPickup = (payload) => active.createPickup(payload);
export const saveShelterNeeds = (shelterId, payload) => active.saveShelterNeeds(shelterId, payload);
export const parseRequest = (text) => active.parseRequest(text);
export const matchCentres = (shelterId) => active.matchCentres(shelterId);
export const explainMatch = (pickupId) => active.explainMatch(pickupId);
export const getInsights = () => active.getInsights();

// Convenience object used by the newer components (same functions as the named exports).
export const api = active;