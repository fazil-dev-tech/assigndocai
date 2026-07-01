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
    
    // Skip Vercel specific local tokens
    if (key === 'VERCEL_OIDC_TOKEN') continue;

    console.log(`Syncing ${key}...`);
    
    // First remove the key completely across all environments (ignoring errors if it doesn't exist)
    try {
      cp.execSync(`npx vercel env rm ${key} production preview development -y`, { stdio: 'ignore' });
    } catch (e) {
      // Ignored
    }

    // Now add it to each environment explicitly one by one!
    const environments = ['production', 'preview', 'development'];
    let success = true;
    for (const envName of environments) {
      try {
        cp.execSync(`npx vercel env add ${key} ${envName}`, { input: val, stdio: 'pipe' });
      } catch (e) {
        success = false;
        console.error(`❌ Failed to add ${key} to ${envName}:`, e.message);
      }
    }
    
    if (success) {
      console.log(`✅ Synced ${key} to all environments`);
    }
  }
}
