import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { Readable } from 'node:stream';

let output;
try {
  output = await mkdtemp(join(tmpdir(), 'creditpath-'));
  execFileSync(process.execPath, [fileURLToPath(new URL('../build.mjs', import.meta.url)), output], { stdio: 'inherit' });
  const { default: worker } = await import(pathToFileURL(join(output, 'index.mjs')));
  const env = await localAdvisorEnvironment();
  const port = Number(process.env.PORT ?? 8000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT must be an integer from 0 to 65535.');

  const server = createServer(async (request, response) => {
    try {
      const init = { method: request.method, headers: request.headers };
      if (!['GET', 'HEAD'].includes(init.method)) {
        init.body = Readable.toWeb(request);
        init.duplex = 'half';
      }
      const origin = 'http://127.0.0.1:' + server.address().port;
      const result = await worker.fetch(new Request(origin + request.url, init), env);
      response.writeHead(result.status, Object.fromEntries(result.headers));
      if (result.body) Readable.fromWeb(result.body).pipe(response);
      else response.end();
    } catch {
      response.writeHead(500).end('CreditPath could not serve the request.');
    }
  });
  server.listen(port, '127.0.0.1');
  await once(server, 'listening');
  console.log('CreditPath is listening at http://127.0.0.1:' + server.address().port + '/');
  console.log(env.DB
    ? 'Connected AI is configured. Open the advisor and opt in to test the provider.'
    : 'Guide mode. Set a valid server-side OPENAI_API_KEY and restart to configure connected AI.');
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close());
  await once(server, 'close');
} catch (error) {
  if (error.code === 'EADDRINUSE') {
    console.error('The local port is in use. Close the existing server or run PORT=8001 node advisor/serve.mjs.');
  } else if (error.syscall === 'listen' && ['EPERM', 'EACCES'].includes(error.code)) {
    console.error('This environment denied the localhost listener. Run the launcher from a terminal that permits listening on 127.0.0.1.');
  } else if (error.code?.startsWith('SQLITE') || error.code === 'ERR_SQLITE_ERROR') {
    console.error('CreditPath could not initialize the local advisor quota database.');
  } else {
    console.error('CreditPath could not start:', error.message);
  }
  process.exitCode = 1;
} finally {
  if (output) await rm(output, { recursive: true, force: true });
}

async function localAdvisorEnvironment() {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return {};
  if (!/^sk-[A-Za-z0-9_-]{16,}$/.test(key)) {
    console.error('OPENAI_API_KEY has an unexpected format. Starting in guide mode.');
    return {};
  }
  const { DatabaseSync } = await import('node:sqlite');
  const filename = resolve(process.env.CREDITPATH_ADVISOR_DB ?? join(homedir(), '.creditpath', 'advisor.sqlite'));
  await mkdir(dirname(filename), { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(filename);
  database.exec('PRAGMA busy_timeout = 5000');
  const migration = await readFile(new URL('../0000_advisor_daily_usage.sql', import.meta.url), 'utf8');
  database.exec(migration.replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS '));
  return {
    OPENAI_API_KEY: key,
    OPENAI_MODEL: process.env.OPENAI_MODEL,
    DB: {
      prepare(sql) {
        const statement = database.prepare(sql);
        return { bind: value => ({ first: () => statement.get(value) }) };
      },
    },
  };
}
