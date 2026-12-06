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

// Compresses mobile/desktop uploaded photos via HTML5 Canvas so Supabase stays fast
export function compressImageFile(file, maxWidth = 300, quality = 0.72) {
  return new Promise((resolve) => {
    if (!file) return resolve("");
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve("");
      img.src = event.target.result;
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}
