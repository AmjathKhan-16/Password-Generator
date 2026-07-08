import { spawn } from 'node:child_process';
import net from 'node:net';

const HOST = '0.0.0.0';
const PORT = 3001;
const LOCAL_URL = `http://localhost:${PORT}`;

function printLink(status) {
  console.log('');
  console.log('========================================');
  console.log(` CipherSafe frontend: ${LOCAL_URL}`);
  console.log(` Status: ${status}`);
  console.log('========================================');
  console.log('');
}

function isPortBusy(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(true));
    server.once('listening', () => {
      server.close(() => resolve(false));
    });
    server.listen(port, HOST);
  });
}

const busy = await isPortBusy(PORT);

if (busy) {
  printLink('already running');
  console.log('Port 3001 is already in use, so open the link above in your browser.');
  console.log('To restart it: taskkill /F /IM node.exe, then npm run dev');
  process.exit(0);
}

printLink('starting Next.js dev server');

const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const child = spawn(command, ['next', 'dev', '-H', HOST, '-p', String(PORT)], {
  stdio: 'inherit',
  shell: true
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});

