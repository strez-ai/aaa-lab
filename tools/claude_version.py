"""Prepares the files for the Claude version of AAA Lab: python tools/claude_version.py [sha256 list of the live files]

Builds the app first, then writes claude-version/ with index.html, content.json and library/*.json, ready to publish to the artifact.
Give it a text file with one "sha256 path" per line (from list_files) and it prints only the files that changed."""
import hashlib, pathlib, re, shutil, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent; out = root / 'claude-version'
SEARCH = ('A-level revision app with flashcards, spaced repetition, exam questions with mark schemes, timed practice papers and maths drills. '
          'Students pick subjects, study topic sets and track progress towards exam dates. Clean card-based study interface, like a personal revision planner and quiz tool.')

def main():
    subprocess.run([sys.executable, str(root / 'tools' / 'build.py')], check=True)
    if out.exists(): shutil.rmtree(out)
    (out / 'library').mkdir(parents=True)
    page = (root / 'index.html').read_text(encoding='utf-8')
    page, n = re.subn(r'(<title>.*?</title>)', lambda m: m[1] + f'\n<meta name="claude:search" content="{SEARCH}">', page, count=1, flags=re.S)
    assert n == 1, 'no <title> found'
    if not page.lstrip().lower().startswith('<!doctype html'): page = '<!DOCTYPE html>\n' + page
    (out / 'index.html').write_text(page, encoding='utf-8', newline='\n')
    for f in [root / 'content.json', *sorted((root / 'library').glob('*.json'))]:
        (out / f.relative_to(root)).write_bytes(f.read_bytes().replace(b'\r\n', b'\n'))
    live = dict(reversed(l.split(None, 1)) for l in open(sys.argv[1], encoding='utf-8').read().splitlines() if l.strip()) if len(sys.argv) > 1 else {}
    for f in sorted(out.rglob('*')):
        if f.is_file():
            path = f.relative_to(out).as_posix(); same = live.get(path) == hashlib.sha256(f.read_bytes()).hexdigest()
            if not same: print('publish', path, f.stat().st_size)

if __name__ == '__main__': main()
