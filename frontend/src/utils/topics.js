export const DISCUSSION_TOPICS = [
  {
    name: "Study Related",
    description:
      "Discuss coursework, DSA, coding problems, notes, and study prep.",
  },
  {
    name: "Confessions",
    description:
      "Share anonymous campus confessions, thoughts, and untold stories.",
  },
  {
    name: "Internships",
    description:
      "Talk about opportunities, resumes, referrals, and preparation.",
  },
  {
    name: "Hackathons",
    description:
      "Find teammates, share ideas, and talk about hackathon builds.",
  },
  {
    name: "College Events",
    description:
      "Fest updates, club activities, workshops, and event discussions.",
  },
  {
    name: "Placements",
    description:
      "Prep strategy, company rounds, OA experience, and placement talk.",
  },
  {
    name: "General Teas",
    description:
      "Campus buzz, random thoughts, and anything that doesn’t fit elsewhere.",
  },
];

const LEGACY_TOPIC_MAP = {
  DSA: "Study Related",
  "Web Development": "Study Related",
  "General Discussion": "General Teas",
  "Hostel & Mess": "General Teas",
};

export const normalizeTopicName = (topic) => {
  if (typeof topic !== "string") return topic;
  const trimmed = topic.trim();
  return LEGACY_TOPIC_MAP[trimmed] || trimmed;
};
