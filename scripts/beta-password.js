// Sets the beta password lock. Usage (repo root): npm run beta-password
// Asks for the password twice (hidden) and writes ONLY its SHA-256 hash to apps/mobile/.env.local
// (git-ignored). The next web export or build has the lock. Same rule as the app: trimmed, lower case.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const readline = require("readline");

const ENV = path.join(__dirname, "..", "apps", "mobile", ".env.local");
const KEY = "EXPO_PUBLIC_BETA_PASSWORD_SHA256";

function ask(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => { if (s.includes(question)) rl.output.write(s); };
    rl.question(question, (answer) => { rl.close(); process.stdout.write("\n"); resolve(answer); });
  });
}

(async () => {
  if (process.argv.includes("--off")) {
    const kept = fs.existsSync(ENV) ? fs.readFileSync(ENV, "utf8").split("\n").filter((l) => !l.startsWith(KEY + "=")) : [];
    fs.writeFileSync(ENV, kept.join("\n").trim() + "\n");
    console.log("Beta lock removed from apps/mobile/.env.local.");
    return;
  }
  const a = (await ask("New beta password: ")).trim().toLowerCase();
  const b = (await ask("Type it again: ")).trim().toLowerCase();
  if (!a) return console.error("No password given. Nothing changed."), process.exit(1);
  if (a !== b) return console.error("The two passwords are different. Nothing changed."), process.exit(1);
  if (a.length < 6) console.warn("NOTE: Use 6 or more characters. A short password is easy to guess.");
  const hash = crypto.createHash("sha256").update(a, "utf8").digest("hex");
  const lines = fs.existsSync(ENV) ? fs.readFileSync(ENV, "utf8").split("\n").filter((l) => l && !l.startsWith(KEY + "=")) : [];
  lines.push(`${KEY}=${hash}`);
  fs.writeFileSync(ENV, lines.join("\n") + "\n");
  console.log("Beta lock set in apps/mobile/.env.local. Restart Expo or export the web app again to use it.");
})();
