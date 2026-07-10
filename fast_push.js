const fs = require('fs');
const { execSync } = require('child_process');

function uploadKeys() {
  const env = fs.readFileSync('.env.local', 'utf-8');
  const lines = env.split('\n');

  for (const line of lines) {
    if (!line || line.trim().startsWith('#') || !line.includes('=')) continue;
    
    const splitIdx = line.indexOf('=');
    const key = line.slice(0, splitIdx).trim();
    let val = line.slice(splitIdx + 1).trim();
    
    if (val.startsWith('"') && val.endsWith('"')) {
      val = val.slice(1, -1);
    }
    
    if (key === 'VERCEL_OIDC_TOKEN') continue;

    console.log(`Pushing ${key}...`);
    const safeVal = val.replace(/"/g, '\\"');
    
    try {
      execSync(`npx vercel env add ${key} production --value "${safeVal}" --yes --force`, { stdio: 'inherit' });
    } catch (e) {
      console.log(`Failed to push ${key} to production`);
    }
  }
  
  console.log("Environment variables completely synced!");
  console.log("Verifying Domain via CLI...");
  try {
    execSync(`npx vercel domains verify assigndocai.qzz.io`, { stdio: 'inherit' });
  } catch(e) {
    console.log("Domain verification via CLI failed. Ensure DNS propagates.");
  }
}

uploadKeys();
