import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { todoServer } from './server.js';

test('one server renders HTML and creates and completes a task through the API', async (t) => {
  const server = todoServer().listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const created = await fetch(`${base}/api/tasks`, {method:'POST', body: new URLSearchParams({title:'<b>Try Wadiup</b>'}), redirect:'manual'});
  assert.equal(created.status, 303);
  const [task] = await (await fetch(`${base}/api/tasks`)).json();
  assert.equal(task.done, false);
  assert.match(await (await fetch(base)).text(), /&lt;b&gt;Try Wadiup&lt;\/b&gt;/);
  const changed = await fetch(`${base}/api/tasks/${task.id}`, {method:'POST'});
  assert.equal((await changed.json()).done, true);
});
