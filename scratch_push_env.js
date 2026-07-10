const fs = require('fs');
const { execSync } = require('child_process');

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
  try {
    execSync(`npx vercel env add ${key} production --value "${val}" --yes --force`, { stdio: 'inherit' });
  } catch(e) {
    console.error(`Failed to push ${key} to production.`);
  }
}
console.log("Finished pushing all environment variables to Vercel!");
