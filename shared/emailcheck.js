function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

const POPULAR_DOMAINS = [
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "me.com",
  "proton.me",
  "protonmail.com",
  "aol.com",
  "zoho.com"
];

function splitEmails(input) {
  return String(input)
    .split(/[\s,;]+/)
    .map(s => s.trim())
    .filter(Boolean);
}

function suggestDomain(domain, knownDomains = POPULAR_DOMAINS) {
  const d = domain.toLowerCase();

  if (knownDomains.includes(d)) return null;

  let best = null;
  let bestDistance = Infinity;

  for (const candidate of knownDomains) {
    const dist = levenshtein(d, candidate);
    if (dist < bestDistance) {
      bestDistance = dist;
      best = candidate;
    }
  }

  // Tight threshold to avoid bad suggestions
  if (best && bestDistance <= 2) return best;

  // Slightly more permissive for longer domains
  if (best && d.length >= 8 && bestDistance <= 3) return best;

  return null;
}

async function hasMxRecord(domain) {
  try {
    const res = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`
    );
    const data = await res.json();
    return data.Status === 0 && Array.isArray(data.Answer) && data.Answer.length > 0;
  } catch {
    // fail-open to avoid blocking valid users if DNS API is unavailable
    return true;
  }
}

async function validateEmails(input, options = {}) {
  const {
    checkMx = true,
    knownDomains = POPULAR_DOMAINS
  } = options;

  const emails = splitEmails(input);
  const results = [];

  for (const original of emails) {
    const email = original.toLowerCase();

    const item = {
      input: original,
      normalized: email,
      validSyntax: false,
      typoSuggestion: null,
      hasMx: null,
      valid: false,
      reason: null
    };

    if (!EMAIL_RE.test(email)) {
      item.reason = "Invalid email syntax";
      results.push(item);
      continue;
    }

    item.validSyntax = true;

    const [, domain] = email.split("@");
    const suggestion = suggestDomain(domain, knownDomains);

    if (suggestion && suggestion !== domain) {
      item.typoSuggestion = email.replace(
        new RegExp(`${escapeRegExp(domain)}$`, "i"),
        suggestion
      );
    }

    if (checkMx) {
      item.hasMx = await hasMxRecord(domain);
      if (!item.hasMx) {
        item.reason = "Domain has no MX records";
        item.valid = false;
        results.push(item);
        continue;
      }
    }

    item.valid = true;
    results.push(item);
  }

  return {
    input,
    emails,
    allValid: results.every(r => r.valid),
    results
  };
}

validateEmails("linas@lekiammmm.lt; leonidas@gmail.com").then(result => console.log(result));
