"""Drives the real app in Chrome or Edge with nothing but Python's standard library.

It serves the repo, talks to the browser over the DevTools protocol, and swaps Firebase and Claude's
database for small stand-ins held in `Cloud`, so sync can be tested with several devices, failures and slow networks.
"""
import base64, http.server, json, os, pathlib, shutil, socket, struct, subprocess, tempfile, threading, time, urllib.parse, urllib.request

ROOT = pathlib.Path(os.environ.get('AAALAB_ROOT') or pathlib.Path(__file__).resolve().parent.parent)
CLAUDE_LIMIT, FIRESTORE_LIMIT = 256 * 1024, 1024 * 1024
NOW = '2027-01-11T09:00:00'  # a normal school day, after the December mocks and before the exams

APP_JS = 'export const initializeApp = () => ({});'
AUTH_JS = '''
let cb = null; const user = () => { const u = localStorage.getItem('__user'); return u ? { uid: u, email: u + '@example.test' } : null; };
export const getAuth = () => ({}); export const getRedirectResult = async () => null;
export const onAuthStateChanged = (a, f) => { cb = f; setTimeout(() => f(user()), 0); };
export const signOut = async () => { localStorage.removeItem('__user'); cb(null); };
export class GoogleAuthProvider { setCustomParameters(){} }
const again = async () => { if (window.__refuse) throw Object.assign(new Error('no'), { code: window.__refuse }); };
export const reauthenticateWithPopup = again, reauthenticateWithCredential = again; export class EmailAuthProvider { static credential(e, p){ return { e, p }; } }
export const deleteUser = async () => { localStorage.removeItem('__user'); localStorage.setItem('__deleted', '1'); cb(null); };
window.__signIn = u => { localStorage.setItem('__user', u); cb(user()); };
'''
STORE_JS = '''
const call = async (op, body) => { const r = await fetch('/__store/' + op, { method:'POST', body: JSON.stringify(Object.assign({ limit: %d }, body)) }); const j = await r.json(); if (j.error) throw Object.assign(new Error(j.error), { code: j.error }); return j; };
const snap = (id, j) => ({ id, exists: () => j.data != null, data: () => j.data, metadata: { hasPendingWrites:false, fromCache:false } });
export const getFirestore = () => ({}); export const doc = (db, ...p) => ({ path: p.join('/'), id: p[p.length - 1] });
export const getDoc = async r => snap(r.id, await call('get', { path: r.path }));
export const setDoc = async (r, data) => { await call('set', { path: r.path, data }); };
export const collection = (db, p) => p; export const where = (f, o, v) => ({ f, v }); export const query = (c, w) => ({ c, w });
export const getDocs = async q => { const j = await call('list', { path: q.c, field: q.w.f, value: q.w.v }); return { forEach: fn => j.docs.forEach(([id, data]) => fn({ id, data: () => data })) }; };
export const deleteDoc = async r => { await call('delete', { path: r.path }); };
export const runTransaction = async (db, fn) => { for (let i = 0; i < 6; i++) { let read = null, write = null;
  const out = await fn({ get: async r => { read = await call('get', { path: r.path }); return snap(r.id, read); }, set: (r, data) => { write = { path: r.path, data }; } });
  if (!write) return out; const j = await call('set', Object.assign({ ifVersion: read ? read.version : undefined }, write)); if (!j.conflict) return out; } throw Object.assign(new Error('aborted'), { code:'aborted' }); };
export const onSnapshot = (r, next, err) => { let on = true, seen = -1; (async () => { while (on) { try { const j = await call('get', { path: r.path, watch: true }); if (!on) return; if (j.version !== seen) { seen = j.version; next(snap(r.id, j)); } } catch(e) { if (!on) return; on = false; err && err(e); return; } await new Promise(f => setTimeout(f, 60)); } })(); return () => { on = false; }; };
''' % FIRESTORE_LIMIT
CLAUDE_JS = '''
window.claude = { use: async n => { const call = async (op, b) => { const r = await fetch('/__store/' + op, { method:'POST', body: JSON.stringify(Object.assign({ limit: %d }, b)) }); const j = await r.json(); if (j.error) throw { code: j.error, message: j.error }; return j; };
  if (n === 'user') return { id: async () => 'pedro' };
  if (n === 'db') return { doc: path => ({ get: async () => { const j = await call('get', { path }); return { exists: j.data != null, data: () => j.data }; }, set: async data => { await call('set', { path, data }); } }) };
  return null; } };
''' % CLAUDE_LIMIT


class Cloud:
    """The shared store both stand-ins read and write. Set `fail` to an error code to break it, `fail_ops` to say which calls."""
    def __init__(self):
        self.docs, self.lock = {}, threading.Lock()
        self.fail, self.fail_ops, self.slow_get, self.writes = None, ('get', 'set'), 0, 0

    def handle(self, op, b):
        if op == 'get' and self.slow_get: time.sleep(self.slow_get)
        with self.lock:
            if self.fail and op in self.fail_ops: return {'error': self.fail}
            if op == 'list': return {'docs': [[k.split('/', 1)[1], v[0]] for k, v in self.docs.items() if k.split('/')[0] == b['path'] and b['value'] in v[0].get(b['field'], [])]}
            data, version = self.docs.get(b['path'], (None, 0))
            if op == 'get': return {'data': data, 'version': version}
            if op == 'delete': self.docs.pop(b['path'], None); return {}
            if b.get('ifVersion') is not None and b['ifVersion'] != version: return {'conflict': True}
            if len(json.dumps(b['data'], ensure_ascii=False).encode()) > b['limit']: return {'error': 'invalid_argument'}
            self.writes += 1; self.docs[b['path']] = (b['data'], version + 1)
            return {'version': version + 1}


class Server:
    def __init__(self):
        self.clouds = {}
        outer = self

        class H(http.server.SimpleHTTPRequestHandler):
            def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
            def log_message(self, *a): pass
            def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
            def do_POST(self):
                body = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
                key = self.headers['Host'].split('.')[0]  # each test has its own hostname, so its own cloud
                out = json.dumps(outer.clouds[key].handle(self.path.rsplit('/', 1)[1], body)).encode()
                self.send_response(200); self.send_header('Content-Length', str(len(out))); self.end_headers(); self.wfile.write(out)

        class S(http.server.ThreadingHTTPServer):
            daemon_threads, request_queue_size = True, 128
            def handle_error(self, *a): pass
        self.httpd = S(('127.0.0.1', 0), H); self.port = self.httpd.server_address[1]
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()


def find_browser():
    names = [os.environ.get('BROWSER_PATH'), shutil.which('google-chrome'), shutil.which('chromium'), shutil.which('msedge'),
             r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
             '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    for n in names:
        if n and os.path.exists(n): return n
    raise SystemExit('No Chrome or Edge found. Set BROWSER_PATH.')


class Browser:
    def __init__(self):
        self.dir = tempfile.mkdtemp(prefix='aaalab-test-')
        args = [find_browser(), '--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + self.dir, '--no-first-run', '--no-default-browser-check',
                '--disable-extensions', '--disable-background-networking', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
                '--disable-backgrounding-occluded-windows', '--host-resolver-rules=MAP *.localhost 127.0.0.1', 'about:blank']
        if os.name != 'nt': args.insert(1, '--no-sandbox')
        self.proc = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        f = pathlib.Path(self.dir, 'DevToolsActivePort')
        for _ in range(300):
            if f.exists() and len(f.read_text().splitlines()) == 2: break
            time.sleep(0.1)
        port, path = f.read_text().splitlines()
        self.sock = socket.create_connection(('127.0.0.1', int(port)), timeout=60); self.buf = b''
        key = base64.b64encode(os.urandom(16)).decode()
        self.sock.sendall(f'GET {path} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode())
        while b'\r\n\r\n' not in self.buf: self.buf += self.sock.recv(65536)
        self.buf = self.buf.split(b'\r\n\r\n', 1)[1]; self.n = 0; self.pages = {}

    def _read(self, n):
        while len(self.buf) < n:
            d = self.sock.recv(1 << 20)
            if not d: raise RuntimeError('browser closed')
            self.buf += d
        out, self.buf = self.buf[:n], self.buf[n:]
        return out

    def _message(self):
        data = b''
        while True:
            a, b = self._read(2); n = b & 127
            if n == 126: n = struct.unpack('>H', self._read(2))[0]
            elif n == 127: n = struct.unpack('>Q', self._read(8))[0]
            part = self._read(n)
            if a & 15 in (0, 1): data += part
            if a & 128 and a & 15 in (0, 1): return json.loads(data)

    def _send(self, method, params, session):
        self.n += 1; m = {'id': self.n, 'method': method, 'params': params}
        if session: m['sessionId'] = session
        d = json.dumps(m).encode(); mask = os.urandom(4); L = len(d)
        head = b'\x81' + (bytes([128 | L]) if L < 126 else b'\xfe' + struct.pack('>H', L) if L < 65536 else b'\xff' + struct.pack('>Q', L))
        pad = (mask * (L // 4 + 1))[:L]
        self.sock.sendall(head + mask + (int.from_bytes(d, 'big') ^ int.from_bytes(pad, 'big')).to_bytes(L, 'big'))
        return self.n

    def call(self, method, session=None, **params):
        want = self._send(method, params, session)
        while True:
            m = self._message()
            if m.get('id') == want:
                if 'error' in m: raise RuntimeError(f"{method}: {m['error']}")
                return m['result']
            if 'method' in m: self._event(m)

    def _event(self, m):
        p, s, page = m['params'], m.get('sessionId'), self.pages.get(m.get('sessionId'))
        if m['method'] == 'Fetch.requestPaused':
            url = p['request']['url']; js = next((v for k, v in (('firebase-app.js', APP_JS), ('firebase-auth.js', AUTH_JS), ('firebase-firestore.js', STORE_JS)) if k in url), None)
            if js: self._send('Fetch.fulfillRequest', {'requestId': p['requestId'], 'responseCode': 200, 'responseHeaders': [{'name': 'Content-Type', 'value': 'text/javascript'}, {'name': 'Access-Control-Allow-Origin', 'value': '*'}], 'body': base64.b64encode(js.encode()).decode()}, s)
            else: self._send('Fetch.failRequest', {'requestId': p['requestId'], 'errorReason': 'InternetDisconnected'}, s)
        elif m['method'] == 'Runtime.exceptionThrown' and page:
            d = p['exceptionDetails']; page.errors.append((d.get('exception') or {}).get('description') or d['text'])
        elif m['method'] == 'Page.javascriptDialogOpening': self._send('Page.handleJavaScriptDialog', {'accept': True}, s)

    def close(self):
        try: self.call('Browser.close')
        except Exception: pass
        try: self.proc.wait(10)
        except Exception: self.proc.kill()
        shutil.rmtree(self.dir, ignore_errors=True)


class Page:
    def __init__(self, br, base, ctx, init='', now=NOW, size=(1280, 800)):
        self.br, self.errors, self.ctx, self.base = br, [], ctx, base
        self.target = br.call('Target.createTarget', url='about:blank', browserContextId=ctx)['targetId']
        self.s = br.call('Target.attachToTarget', targetId=self.target, flatten=True)['sessionId']; br.pages[self.s] = self
        clock = f"(() => {{ const D = Date, off = new D('{now}').getTime() - D.now(); class T extends D {{ constructor(...a){{ a.length ? super(...a) : super(D.now() + off); }} static now(){{ return D.now() + off; }} }}; window.Date = T; }})();" if now else ''
        self.call('Page.enable'); self.call('Runtime.enable'); self.call('Fetch.enable', patterns=[{'urlPattern': 'https://*'}])
        self.call('Page.addScriptToEvaluateOnNewDocument', source=clock + init)
        self.call('Emulation.setDeviceMetricsOverride', width=size[0], height=size[1], deviceScaleFactor=1, mobile=size[0] < 700)

    def call(self, method, **p): return self.br.call(method, self.s, **p)

    def open(self, hash=''):
        self.call('Page.navigate', url='about:blank'); self.call('Page.navigate', url=self.base + '/index.html' + hash)
        self.wait("typeof EXAMQ !== 'undefined' && EXAMQ.length > 0 && document.getElementById('main').children.length > 0", 20); return self

    def js(self, code):
        r = self.call('Runtime.evaluate', expression=code, awaitPromise=True, returnByValue=True, replMode=True)
        if 'exceptionDetails' in r: raise AssertionError((r['exceptionDetails'].get('exception') or {}).get('description') or str(r['exceptionDetails']))
        return r['result'].get('value')

    def wait(self, cond, secs=15):
        end = time.time() + secs
        while time.time() < end:
            try:
                if self.js(f'!!({cond})'): return
            except (AssertionError, RuntimeError): pass
            time.sleep(0.05)
        try: state = self.js("location.href + ' ' + document.readyState + ' ' + (document.getElementById('main') || document.body || {}).innerText?.slice(0, 200)")
        except Exception as e: state = repr(e)
        raise AssertionError(f'timed out after {secs}s waiting for: {cond}\n     page: {state}\n     errors: {self.errors}')

    def shot(self, path): pathlib.Path(path).write_bytes(base64.b64decode(self.call('Page.captureScreenshot', format='png')['data']))
    def close(self): self.br.pages.pop(self.s, None); self.br.call('Target.closeTarget', targetId=self.target)


class Lab:
    """What each test gets: its own cloud, and as many separate devices as it asks for."""
    count, lock = 0, threading.Lock()

    def __init__(self, br, server):
        with Lab.lock: Lab.count += 1; self.key = f't{Lab.count}'
        self.br, self.cloud, self.ctxs = br, Cloud(), []
        server.clouds[self.key] = self.cloud; self.base = f'http://{self.key}.localhost:{server.port}'

    def device(self, claude=False, user=None, state=None, now=NOW, size=(1280, 800), hash='', open=True):
        ctx = self.br.call('Target.createBrowserContext')['browserContextId']; self.ctxs.append(ctx)
        first = ''
        if user: first += f"if (!localStorage.__booted) localStorage.setItem('__user', {json.dumps(user)});"
        if state is not None: first += f"if (!localStorage.__booted) localStorage.setItem('aaalab.v1', {json.dumps(json.dumps(state))});"
        init = "if (location.protocol === 'http:') { " + first + "localStorage.__booted = 1; }" + (CLAUDE_JS if claude else '')
        p = Page(self.br, self.base, ctx, init, now, size)
        return p.open(hash) if open else p

    def second_tab(self, page): return Page(self.br, self.base, page.ctx).open()

    def saved(self, uid='pedro', claude=False):
        """What is in the cloud, as an object."""
        d = self.cloud.docs.get(f'data/users/{uid}/progress' if claude else f'users/{uid}', (None,))[0]
        if not d: return None
        p = d['p']
        if p.startswith('AAA2.'): import gzip; p = gzip.decompress(base64.b64decode(p[5:])).decode()
        return json.loads(p)

    def close(self):
        for c in self.ctxs: self.br.call('Target.disposeBrowserContext', browserContextId=c)


def until(fn, secs=15, what='condition'):
    end = time.time() + secs
    while time.time() < end:
        if fn(): return
        time.sleep(0.05)
    raise AssertionError(f'timed out waiting for {what}')


def student(**kw):
    """A student who has finished setup. Pass cards, exam, settings and so on to add progress."""
    s = {'v': 1, 'ts': 1, 'cards': {}, 'settings': {'name': 'Sam', 'subjects': ['psych', 'maths', 'econ'], 'onboarded': True}}
    s['settings'].update(kw.pop('settings', {})); s.update(kw); return s
