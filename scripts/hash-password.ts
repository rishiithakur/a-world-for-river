import bcrypt from "bcryptjs";

const password = process.argv[2];

if (!password) {
  console.error('Usage: npm run hash-password -- "the actual password"');
  process.exit(1);
}

// Normalize to lowercase for case-insensitive matching while preserving exact digits/symbols
bcrypt.hash(password.trim().toLowerCase(), 12).then((hash) => {
  // Next.js @next/env runs dotenv-expand, which treats `$` as variable expansion unless escaped as `\$`.
  const escaped = hash.replace(/\$/g, "\\$");
  console.log("\nAdd this to your .env.local (escaped for Next.js dotenv-expand):\n");
  console.log(`ACCESS_PASSWORD_HASH=${escaped}\n`);
});
