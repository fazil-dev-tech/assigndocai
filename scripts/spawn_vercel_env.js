const { spawn } = require('child_process');

const vars = {
  SMTP_USER: 'assigndocai.team@gmail.com',
  SMTP_PASS: 'jzev krhi zfij begc',
  EMAIL_USER: 'assigndocai.team@gmail.com'
};

async function addVar(key, val) {
  return new Promise((resolve) => {
    console.log(`Adding ${key}...`);
    try {
      require('child_process').execSync(`npx vercel env rm ${key} production preview development -y`, { stdio: 'ignore' });
    } catch(e) {}

    // Using shell: true so npx works properly on Windows
    const child = spawn('npx', ['vercel', 'env', 'add', key, 'production'], { shell: true });
    
    let resolved = false;
    let outputBuf = '';

    child.stdout.on('data', (data) => {
      const output = data.toString();
      outputBuf += output;
      process.stdout.write(output);
      // Wait for the prompt "What's the value of ..."
      if (outputBuf.includes('value of')) {
        child.stdin.write(val + '\n');
        outputBuf = ''; // reset to avoid multiple writes
      }
    });

    child.stderr.on('data', (data) => {
      process.stderr.write(data.toString());
    });

    child.on('close', () => {
      if (!resolved) {
        resolved = true;
        resolve();
      }
    });
  });
}

async function main() {
  for (const [k, v] of Object.entries(vars)) {
    await addVar(k, v);
    console.log(`✅ ${k} added`);
  }
}

main();
