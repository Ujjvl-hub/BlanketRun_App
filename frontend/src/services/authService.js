import { USE_MOCK } from "../data/constants";
import { ApiError } from "./ApiError";

export const ROLES = {
  DONOR: "DONOR",
  SHELTER: "SHELTER",
};

const USERS_KEY = "blanketRun.mockUsers";
const SESSION_KEY = "blanketRun.session";

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

// ---- tiny storage helpers (storage can be blocked, e.g. private mode) ----
function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore: the session just won't persist.
  }
}

function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore.
  }
}

// ---- demo-only password hashing ----
async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle) {
    throw new ApiError("Secure hashing is unavailable. Use localhost or HTTPS.");
  }
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const randomId = () => crypto.randomUUID();

// Strip secrets before a user object leaves this file.
const publicUser = (user) => {
  const copy = { ...user };
  delete copy.passwordHash;
  delete copy.salt;
  return copy;
};

const normalizeEmail = (email) => String(email ?? "").trim().toLowerCase();

function startSession(user) {
  const session = { token: `mock.${randomId()}`, user };
  writeJson(SESSION_KEY, session);
  return session;
}

// ---- mock adapter ----
const mockAuth = {
  async register({ name, email, password, role, organization }) {
    await delay();
    const cleanEmail = normalizeEmail(email);

    if (!name?.trim()) throw new ApiError("Please enter your name.", { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new ApiError("Please enter a valid email address.", { status: 400 });
    }
    if (!password || password.length < 8) {
      throw new ApiError("Password must be at least 8 characters.", { status: 400 });
    }
    if (!Object.values(ROLES).includes(role)) {
      throw new ApiError("Please choose Donor or Shelter.", { status: 400 });
    }

    const users = readJson(USERS_KEY, []);
    if (users.some((u) => u.email === cleanEmail)) {
      throw new ApiError("An account with this email already exists.", { status: 409 });
    }

    const salt = randomId();
    const user = {
      id: randomId(),
      name: name.trim(),
      email: cleanEmail,
      role,
      organization: organization?.trim() || "",
      createdAt: new Date().toISOString(),
      salt,
      passwordHash: await hashPassword(password, salt),
    };

    writeJson(USERS_KEY, [...users, user]);
    return startSession(publicUser(user));
  },

  async login({ email, password }) {
    await delay();
    const cleanEmail = normalizeEmail(email);
    const user = readJson(USERS_KEY, []).find((u) => u.email === cleanEmail);

    // Same message for "no such user" and "wrong password" so we don't reveal which accounts exist.
    const invalid = new ApiError("Incorrect email or password.", { status: 401 });
    if (!user) throw invalid;
    if ((await hashPassword(password ?? "", user.salt)) !== user.passwordHash) throw invalid;

    return startSession(publicUser(user));
  },

  async logout() {
    removeKey(SESSION_KEY);
  },

  // Returns { token, user } if a saved session exists, otherwise null.
  async restoreSession() {
    const session = readJson(SESSION_KEY, null);
    return session?.token && session?.user ? session : null;
  },
};

// ---- real adapter (placeholder until Cognito exists) ----
const notReady = () =>
  new ApiError("Real authentication isn't connected yet. Set VITE_USE_MOCK=true for now.");

const realAuth = {
  register: async () => {
    throw notReady();
  },
  login: async () => {
    throw notReady();
  },
  logout: async () => {},
  restoreSession: async () => null,
};

export const authService = USE_MOCK ? mockAuth : realAuth;