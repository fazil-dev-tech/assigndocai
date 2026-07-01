const fs = require('fs');
const cp = require('child_process');

const env = fs.readFileSync('.env.local', 'utf8');
const lines = env.split('\n');

for (const line of lines) {
  if (line.trim() && !line.startsWith('#')) {
    const idx = line.indexOf('=');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (val.startsWith('"') && val.endsWith('"')) {
      val = val.slice(1, -1);
    }
    if (key === 'VERCEL_OIDC_TOKEN') continue;

    console.log(`Syncing ${key}...`);
    try {
      cp.execSync(`npx vercel env rm ${key} production preview development -y`, { stdio: 'ignore' });
    } catch (e) {
      // Ignore errors if variable doesn't exist
    }

    try {
      cp.execSync(`npx vercel env add ${key} production preview development`, { input: val, stdio: 'inherit' });
      console.log(`✅ Synced ${key}`);
    } catch (e) {
      console.error(`❌ Failed to add ${key}`);
    }
  }
}
