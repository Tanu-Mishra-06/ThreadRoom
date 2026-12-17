const Post = require("../models/Post");

const DISCUSSION_TOPICS = [
  "Study Related",
  "Confessions",
  "Internships",
  "Hackathons",
  "College Events",
  "Placements",
  "General Teas",
];

const LEGACY_TOPIC_MAP = {
  DSA: "Study Related",
  "Web Development": "Study Related",
  "General Discussion": "General Teas",
  "Hostel & Mess": "General Teas",
};

const normalizeTopicName = (topic) => {
  if (typeof topic !== "string") return topic;
  const trimmed = topic.trim();
  return LEGACY_TOPIC_MAP[trimmed] || trimmed;
};

const getTopicQueryValues = (topic) => {
  const normalized = normalizeTopicName(topic);
  const matchingLegacy = Object.entries(LEGACY_TOPIC_MAP)
    .filter(([, target]) => target === normalized)
    .map(([legacy]) => legacy);

  return Array.from(new Set([normalized, ...matchingLegacy]));
};

/**
 * Safely renames legacy topic strings on existing posts without deleting any posts.
 */
const migrateLegacyPostTopics = async () => {
  for (const [oldTopic, newTopic] of Object.entries(LEGACY_TOPIC_MAP)) {
    const result = await Post.updateMany(
      { topic: oldTopic },
      { $set: { topic: newTopic } }
    );
    if (result.modifiedCount > 0) {
      console.log(
        `Migrated ${result.modifiedCount} post(s) from "${oldTopic}" to "${newTopic}"`
      );
    }
  }
};

module.exports = {
  DISCUSSION_TOPICS,
  LEGACY_TOPIC_MAP,
  normalizeTopicName,
  getTopicQueryValues,
  migrateLegacyPostTopics,
};
