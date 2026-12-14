const NITS_EMAIL_REGEX = /^[a-z0-9._%+-]+@([a-z0-9-]+\.)*nits\.ac\.in$/i;
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,24}$/;
const MAX_USERNAME_CHANGES = 3;

const isNitsEmail = (email) => {
  if (typeof email !== "string") return false;
  return NITS_EMAIL_REGEX.test(email.trim().toLowerCase());
};

const isValidUsername = (username) => {
  if (typeof username !== "string") return false;
  return USERNAME_REGEX.test(username.trim());
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Adds one calendar month while clamping overflow days (e.g., Jan 31 -> Feb 28/29).
 */
const addOneMonth = (date) => {
  const result = new Date(date);
  const originalDay = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + 1);
  const daysInTargetMonth = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0
  ).getDate();
  result.setDate(Math.min(originalDay, daysInTargetMonth));
  return result;
};

/**
 * Computes username change eligibility: max 3 changes, minimum 1 month after each set/change.
 */
const getUsernameChangeStatus = (user, now = new Date()) => {
  const changesUsed = Number(user?.usernameChangeCount || 0);
  const changesRemaining = Math.max(0, MAX_USERNAME_CHANGES - changesUsed);
  const lastChangedAt = new Date(
    user?.usernameChangedAt || user?.createdAt || now
  );
  const nextAllowedAt = addOneMonth(lastChangedAt);

  if (changesUsed >= MAX_USERNAME_CHANGES) {
    return {
      changesUsed,
      maxChanges: MAX_USERNAME_CHANGES,
      changesRemaining: 0,
      lastChangedAt,
      nextAllowedAt: null,
      canChange: false,
      reason: "limit_reached",
    };
  }

  const canChange = now >= nextAllowedAt;

  return {
    changesUsed,
    maxChanges: MAX_USERNAME_CHANGES,
    changesRemaining,
    lastChangedAt,
    nextAllowedAt,
    canChange,
    reason: canChange ? null : "cooldown",
  };
};

/**
 * Private representation returned only to the authenticated owner of the account.
 */
const formatPrivateUser = (user) => ({
  id: user._id,
  _id: user._id,
  username: user.username,
  email: user.email,
  bio: user.bio || "",
  profilePicture: user.profilePicture || "",
  createdAt: user.createdAt,
  usernameChangeCount: user.usernameChangeCount || 0,
  usernameChangedAt: user.usernameChangedAt || user.createdAt,
  usernameChangeStatus: getUsernameChangeStatus(user),
});

/**
 * Strictly anonymous public profile returned when other members view a user.
 */
const formatPublicUser = (user) => ({
  id: user._id,
  _id: user._id,
  username: user.username,
  bio: user.bio || "",
  profilePicture: user.profilePicture || "",
  createdAt: user.createdAt,
});

module.exports = {
  NITS_EMAIL_REGEX,
  USERNAME_REGEX,
  MAX_USERNAME_CHANGES,
  isNitsEmail,
  isValidUsername,
  escapeRegex,
  addOneMonth,
  getUsernameChangeStatus,
  formatPrivateUser,
  formatPublicUser,
};
