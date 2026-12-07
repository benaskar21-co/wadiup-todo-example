import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const escape = (s) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function todoServer() {
  const tasks = new Map();
  return createServer(async (req, res) => {
    const path = req.url;
    const json = (status, value) => res.writeHead(status, {'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(value));
    if (req.method === 'GET' && path === '/') {
      return res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; form-action 'self'; frame-ancestors 'none'"}).end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Wadiup Todo</title><main><h1>Wadiup Todo</h1><p>Demo only. Tasks reset when this service restarts. Do not enter sensitive information.</p><form action="/api/tasks" method="post"><label for="title">New task</label> <input id="title" name="title" maxlength="120" required> <button type="submit">Add task</button></form><ul>${[...tasks.values()].map(t => `<li>${escape(t.title)} — ${t.done ? 'Done' : 'Open'} <form method="post" action="/api/tasks/${t.id}"><button type="submit">${t.done ? 'Reopen' : 'Complete'}</button></form></li>`).join('')}</ul></main></html>`);
    }
    if (req.method === 'GET' && path === '/api/tasks') return json(200, [...tasks.values()]);
    if (req.method !== 'POST') return json(404, {error:'Not found'});
    if (req.headers['sec-fetch-site'] === 'cross-site') return json(403, {error:'Cross-site submission rejected'});
    const html = req.headers['content-type']?.split(';')[0] === 'application/x-www-form-urlencoded';
    const finish = (status, task) => html ? res.writeHead(303, {Location:'/'}).end() : json(status, task);
    const existing = tasks.get(path?.match(/^\/api\/tasks\/([a-f0-9-]+)$/)?.[1]);
    if (existing) { existing.done = !existing.done; return finish(200, existing); }
    if (path !== '/api/tasks') return json(404, {error:'Not found'});
    let body = '';
    try {
      req.setEncoding('utf8');
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 2048) return json(413, {error:'Request too large'});
      }
      const value = html ? new URLSearchParams(body).get('title') : JSON.parse(body)?.title;
      const title = typeof value === 'string' ? value.trim() : '';
      if (!title || title.length > 120) return json(400, {error:'Enter 1–120 characters'});
      if (tasks.size >= 100) return json(409, {error:'Demo limit reached'});
      const task = {id:randomUUID(),title,done:false};
      tasks.set(task.id,task);
      return finish(201, task);
    } catch { return json(400, {error:'Invalid request'}); }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  todoServer().listen(Number(process.env.PORT || 3000), '0.0.0.0');
}
