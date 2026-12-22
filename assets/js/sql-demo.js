// The editable database on the Chat-DB page. SQLite compiled to WebAssembly, served from this site and loaded on the first run.
// It holds the project's own sample store. Nothing typed here leaves the browser.
const V = new URL(import.meta.url).search, at = p => new URL(p + V, import.meta.url).href;
class Load extends Error { name = 'Load'; }

let ready = null;
async function open() {
  const [data] = await Promise.all([
    fetch(at('../data/store.json')).then(r => { if (!r.ok) throw new Load(); return r.json(); }),
    window.initSqlJs || new Promise((yes, no) => document.head.append(Object.assign(document.createElement('script'), { src: at('../vendor/sqljs/sql-wasm.js'), onload: yes, onerror: no }))),
  ]).catch(() => { throw new Load(); });
  const SQL = await window.initSqlJs({ locateFile: f => at('../vendor/sqljs/' + f) }).catch(() => { throw new Load(); }), db = new SQL.Database();
  db.create_function('YEAR', d => +String(d).slice(0, 4)); // MySQL's name for it, so the queries read the same as in the app
  for (const [name, { columns, rows }] of Object.entries(data)) {
    db.run(`CREATE TABLE ${name} (${columns.map(c => c.join(' ')).join(', ')})`);
    const add = db.prepare(`INSERT INTO ${name} VALUES (${columns.map(() => '?').join(',')})`); db.run('BEGIN'); rows.forEach(r => add.run(r)); db.run('COMMIT'); add.free();
  }
  return { SQL, bytes: db.export() };
}

const MAX = 12;
export async function query(sql) {
  ready ||= open().catch(e => { ready = null; throw e; });
  const { SQL, bytes } = await ready, db = new SQL.Database(bytes); // a fresh copy each time, so DROP TABLE is harmless
  db.create_function('YEAR', d => +String(d).slice(0, 4));
  try {
    const t0 = performance.now(), res = db.exec(sql).at(-1), ms = Math.max(1, Math.round(performance.now() - t0));
    if (!res) return { text: 'That ran, but it returned no rows.' };
    const table = document.createElement('table'), row = (cells, tag) => { const tr = document.createElement('tr'); cells.forEach(c => { const td = document.createElement(tag); if (tag === 'th') td.scope = 'col'; td.textContent = c === null ? 'NULL' : typeof c === 'number' && !Number.isInteger(c) ? +c.toFixed(2) : c; if (typeof c === 'number') td.className = 'num'; tr.append(td); }); return tr; };
    const head = document.createElement('thead'), body = document.createElement('tbody'); head.append(row(res.columns, 'th')); [...head.rows[0].cells].forEach((c, i) => { if (typeof res.values[0][i] === 'number') c.className = 'num'; }); res.values.slice(0, MAX).forEach(r => body.append(row(r, 'td'))); table.append(head, body);
    const n = res.values.length; return { table, text: `${n} ${n === 1 ? 'row' : 'rows'} in ${ms} ms${n > MAX ? `. Showing the first ${MAX}.` : '.'}` };
  } finally { db.close(); }
}
