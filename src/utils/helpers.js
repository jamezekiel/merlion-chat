// Strictly extracts ONLY the first two initials (e.g., "James Ezekiel Cruz" -> "JE")
export function getTwoInitials(name) {
  if (!name || !name.trim()) return "UM";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

const BANNED_WORDS = [
  "fuck", "shit", "bitch", "asshole", "bastard", "dick", "pussy", "cunt",
  "whore", "slut", "kill", "murder", "kys", "suicide", "die", "stab", "shoot",
  "puta", "putangina", "gago", "tanga", "bobo", "inutil", "ulol", "tarantado",
  "pakyu", "kupal", "hayop", "lintik", "punyeta", "suntukan", "patayin"
];

export function checkMessageViolation(text) {
  const lower = text.toLowerCase();
  // Normalizes spaced-out letters and symbol substitutions (e.g., "f.u.c.k" or "g a g o")
  const normalized = lower
    .replace(/[@4]/g, "a")
    .replace(/[3]/g, "e")
    .replace(/[1!|]/g, "i")
    .replace(/[0]/g, "o")
    .replace(/[$5]/g, "s")
    .replace(/[^a-z]/g, "");

  for (const word of BANNED_WORDS) {
    const wordRegex = new RegExp(`\\b${word}\\b`, "i");
    if (wordRegex.test(lower) || normalized.includes(word)) {
      return true;
    }
  }
  return false;
}
