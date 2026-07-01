const fs = require('fs');
const cp = require('child_process');

const keysToUpdate = ['SMTP_USER', 'SMTP_PASS', 'EMAIL_USER'];

const env = fs.readFileSync('.env.local', 'utf8');
const lines = env.split('\n');

for (const line of lines) {
  if (line.trim() && !line.startsWith('#')) {
    const idx = line.indexOf('=');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    if (!keysToUpdate.includes(key)) continue;

    let val = line.slice(idx + 1).trim();
    if (val.startsWith('"') && val.endsWith('"')) {
      val = val.slice(1, -1);
    }

    console.log(`Syncing ${key}...`);
    
    // First remove the key completely
    try {
      cp.execSync(`npx vercel env rm ${key} production preview development -y`, { stdio: 'ignore' });
    } catch (e) {
      // Ignored
    }

    // Now add it back
    try {
      cp.execSync(`npx vercel env add ${key} production`, { input: val, stdio: 'pipe' });
      console.log(`✅ Synced ${key} to production`);
    } catch (e) {
      console.error(`❌ Failed to add ${key} to production:`, e.message);
    }
  }
}
