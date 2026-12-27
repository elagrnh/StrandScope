"""Small loopback-only server. Run with python app.py [port]."""
import csv
import io
import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import lab

WEB = Path(__file__).resolve().parent / 'web'
SPEC = json.loads((WEB / 'lab.json').read_text(encoding='utf-8'))
MIME = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
        '.json': 'application/json', '.woff2': 'font/woff2'}
ASSETS = {'/' + p.relative_to(WEB).as_posix(): p for p in WEB.rglob('*') if p.suffix in MIME}


def compute(params):
    if not isinstance(params, dict):
        raise ValueError
    inputs = {}
    for key, (_, start, end, step, _) in SPEC['controls'].items():
        value = params.get(key, lab.DEFAULTS[key])
        if type(value) is not int or not start <= value <= end or (value-start) % step:
            raise ValueError
        inputs[key] = value
    if SPEC['name'] == 'StrandScope':
        inputs['pixels'] = params.get('pixels')
    return lab.run(**inputs)


class Handler(BaseHTTPRequestHandler):
    def send(self, data, mime):
        self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Content-Security-Policy', "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        path = ASSETS.get('/index.html' if self.path == '/' else self.path)
        if path is None:
            return self.send_error(404)
        if path.name == 'lab.json':
            return self.send(json.dumps(dict(SPEC, defaults=lab.DEFAULTS)).encode(), MIME['.json'])
        self.send(path.read_bytes(), MIME[path.suffix])

    def do_POST(self):
        if self.path not in ('/run', '/export'):
            return self.send_error(404)
        host = f'127.0.0.1:{self.server.server_port}'
        if self.headers.get('Host') != host or self.headers.get('Origin', 'http://'+host) != 'http://'+host:
            return self.send_error(403)
        if self.headers.get_content_type() != 'application/json':
            return self.send_error(415)
        try:
            size = int(self.headers.get('Content-Length', 0))
            if not 0 < size <= 350000:
                raise ValueError
            result = compute(json.loads(self.rfile.read(size)))
        except (ValueError, RecursionError):
            return self.send_error(400)
        if self.path == '/run':
            return self.send(json.dumps(result, allow_nan=False).encode(), MIME['.json'])
        buf = io.StringIO()
        csv.writer(buf).writerows(lab.rows(result))
        self.send(buf.getvalue().encode(), 'text/csv')


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv)>1 else 8700+int(SPEC['domain'][:2])
    with ThreadingHTTPServer(('127.0.0.1', port), Handler) as server:
        print(f"{SPEC['name']}  http://127.0.0.1:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
