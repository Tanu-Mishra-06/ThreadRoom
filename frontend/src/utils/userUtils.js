export const API_ORIGIN =
  import.meta.env.VITE_API_URL || "http://localhost:5000";
export const API_BASE = `${API_ORIGIN}/api`;

const NITS_EMAIL_REGEX = /^[a-z0-9._%+-]+@([a-z0-9-]+\.)*nits\.ac\.in$/i;
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,24}$/;

export const isNitsEmail = (email) => {
  if (typeof email !== "string") return false;
  return NITS_EMAIL_REGEX.test(email.trim().toLowerCase());
};

export const isValidUsername = (username) => {
  if (typeof username !== "string") return false;
  return USERNAME_REGEX.test(username.trim());
};

const ADJECTIVES = [
  "Silent",
  "Midnight",
  "Hidden",
  "Shadow",
  "Misty",
  "Quiet",
  "Echo",
  "Velvet",
  "Phantom",
  "Neon",
  "Crimson",
  "Stealth",
];

const NOUNS = [
  "Owl",
  "Fox",
  "Coder",
  "Scholar",
  "Nomad",
  "Raven",
  "Drifter",
  "Spark",
  "Wanderer",
  "Byte",
  "Ghost",
  "Lynx",
];

export const generateAnonymousUsername = () => {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const num = Math.floor(10 + Math.random() * 90);
  return `${adj}${noun}_${num}`;
};

export const formatJoinDate = (dateValue) => {
  if (!dateValue) return "Unknown";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const formatShortDate = (dateValue) => {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const getUserInitial = (username) => {
  if (!username || typeof username !== "string") return "A";
  const clean = username.trim();
  return clean ? clean[0].toUpperCase() : "A";
};
