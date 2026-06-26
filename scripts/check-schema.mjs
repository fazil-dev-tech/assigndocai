import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const envPath = path.join(process.cwd(), '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    envVars[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
});

const supabase = createClient(envVars.NEXT_PUBLIC_SUPABASE_URL, envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function main() {
  console.log("Checking 'users' table schema...");
  const { data: users, error: err1 } = await supabase.from('users').select('*').limit(1);
  console.log("Users:", users, err1);

  console.log("Checking 'reports' table schema...");
  const { data: reports, error: err2 } = await supabase.from('reports').select('*').limit(1);
  console.log("Reports:", reports, err2);
}

main();
