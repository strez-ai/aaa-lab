"""Runs every test_* function in tests/test_*.py. Usage: python tests/run.py [text in the test name]"""
import concurrent.futures as cf, glob, importlib.util, os, queue, sys, time, traceback
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import harness

def main():
    want = sys.argv[1] if len(sys.argv) > 1 else ''; tests = []
    for f in sorted(glob.glob(os.path.join(here, 'test_*.py'))):
        spec = importlib.util.spec_from_file_location(os.path.basename(f)[:-3], f); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        tests += [(mod.__name__ + '.' + n, fn) for n, fn in vars(mod).items() if n.startswith('test_') and callable(fn) and want in mod.__name__ + '.' + n]
    server = harness.Server(); pool = queue.Queue(); size = min(len(tests), int(os.environ.get('WORKERS', 3))); browsers = []
    for _ in range(size): b = harness.Browser(); browsers.append(b); pool.put(b)
    def one(t):
        b = pool.get(); lab = harness.Lab(b, server); t0 = time.time(); err = None
        try: t[1](lab)
        except Exception as e: err = str(e) if isinstance(e, AssertionError) and str(e) else traceback.format_exc()
        try: lab.close()
        except Exception: pass
        pool.put(b); print(('FAIL ' if err else 'ok   ') + f'{t[0]} ({time.time() - t0:.1f}s)' + (f'\n     {err}' if err else ''), flush=True); return err
    try:
        with cf.ThreadPoolExecutor(max(size, 1)) as ex: res = list(ex.map(one, tests))
    finally:
        for b in browsers: b.close()
    bad = sum(1 for r in res if r); print(f'{len(res) - bad} passed, {bad} failed'); sys.exit(1 if bad or not res else 0)

if __name__ == '__main__': main()
