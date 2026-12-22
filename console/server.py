#!/usr/bin/env python3
"""NGF control panel: lets NGF's own team change stories, pictures and page text. Python standard library only.

Run:            DATA_DIR=/var/lib/ngf python3 server.py
Invite someone: DATA_DIR=/var/lib/ngf python3 server.py invite "Name" owner|editor   (prints a one-time link)

Everything the public can read is under DATA_DIR/public, which nginx serves. Accounts, drafts and history are private.
"""
import hashlib, hmac, json, os, re, secrets, smtplib, ssl, sys, threading, time, traceback
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DATA = Path(os.environ.get('DATA_DIR', '/var/lib/ngf'))
MAIL = Path(os.environ.get('MAIL_DIR', DATA)) / 'alerts.json'  # holds an email password, so on the server it is outside DATA and the nightly backup
PORT = int(os.environ.get('PORT', '4200'))
SITE = os.environ.get('SITE_URL', 'https://ngf.euvantage.co.in').rstrip('/')
WEB = Path(__file__).resolve().parent / 'web'
PUBLIC = DATA / 'public' / 'content'
UPLOADS = PUBLIC / 'uploads'
SECTIONS = ('namma-oor-kathai', 'community-stories', 'perspectives', 'news')
ENQUIRIES = ('general', 'volunteer', 'partnership', 'collaboration', 'other')
STATUSES = ('school', 'college', 'working', 'business', 'other')
SOCIAL = ('facebook', 'instagram', 'youtube', 'x', 'linkedin', 'whatsapp')
SLOTS = ('hero', 'belief', 'storytelling', 'education', 'livelihood', 'community')
MAX_UPLOAD, MAX_JSON = 6 * 1024 * 1024, 300 * 1024
IDLE, INVITE_LIFE, KEEP, MAX_MESSAGES = 8 * 3600, 7 * 86400, 100, 2000
LOCK = threading.RLock()
HASHING = threading.Lock()  # one password check at a time keeps memory small
FAILS = {}


class Bad(Exception):
    def __init__(self, code, status=400):
        super().__init__(code)
        self.code, self.status = code, status


def read(name, default):
    try:
        return json.loads((DATA / name).read_text('utf-8'))
    except FileNotFoundError:
        return default


def write(path, value, mode=0o600):
    """Writes to a new file, then swaps it in, so a crash never leaves half a file."""
    tmp = path.with_name(path.name + '.new')
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, mode)
    with os.fdopen(fd, 'w', encoding='utf-8') as f:
        json.dump(value, f, ensure_ascii=False)
        f.flush()
        os.fsync(f.fileno())
    os.chmod(tmp, mode)
    os.replace(tmp, path)


def waiting(sort):
    return sum(not m['done'] for m in read(INBOX[sort][0], []))


def content():
    """text: changed words by language and place; info: contact details and links; leaders: None means the built-in ones."""
    return {'stories': [], 'images': {}, 'text': {'en': {}, 'ta': {}}, 'info': {}, 'leaders': None, **read('content.json', {})}


def publish(c):
    live = [{k: s[k] for k in ('id', 'section', 'date', 'title', 'body', 'photo')} for s in c['stories'] if s['live']]
    live.sort(key=lambda s: s['date'], reverse=True)
    write(PUBLIC / 'site.json', {**content(), **c, 'stories': live}, 0o644)


def change(user, what, title, edit):
    """Applies one change, keeping a copy of everything as it was before so it can be undone."""
    with LOCK:
        before, now = content(), content()
        result = edit(now)
        h = read('history.json', [])
        h.append({'id': secrets.token_hex(6), 'at': int(time.time()), 'who': user, 'what': what, 'title': title, 'before': before})
        write(DATA / 'history.json', h[-KEEP:])
        write(DATA / 'content.json', now)
        publish(now)
        return result


def words(v, limit, need=False):
    v = v if isinstance(v, dict) else {}
    out = {}
    for lang in ('en', 'ta'):
        t = v.get(lang) or ''
        if not isinstance(t, str):
            raise Bad('invalid')
        t = re.sub(r'[\x00-\x08\x0b-\x1f\x7f]', '', t.replace('\r\n', '\n')).strip()
        if len(t) > limit:
            raise Bad('too-long')
        out[lang] = t
    if need and not (out['en'] or out['ta']):
        raise Bad('need-title')
    return out


def text_value(v):
    """New words for one place on a page: a text, a list of texts, or None for the original words."""
    if v is None:
        return None
    if isinstance(v, list):
        if not 1 <= len(v) <= 40:
            raise Bad('too-long')
        out = [words({'en': x}, 3000)['en'] for x in v]
        return list(dict.fromkeys(x for x in out if x)) or None  # the website needs every line to be different
    return words({'en': v}, 3000)['en']


def link(v):
    v = words({'en': v}, 400)['en']
    if v and not re.fullmatch(r'https://[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+(:\d+)?([/?#][^\s<>"\\]*)?', v):
        raise Bad('bad-web-link')
    return v


def info(v):
    v = v if isinstance(v, dict) else {}
    out = {}
    if v.get('email'):
        out['email'] = words({'en': v['email']}, 120)['en']
        if not re.fullmatch(r'[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+', out['email'], re.A):
            raise Bad('bad-email')
    if v.get('office'):
        out['office'] = text_value(v['office'])
        if not isinstance(out['office'], list) or len(out['office']) > 8:
            raise Bad('invalid')
    social = v.get('social') if isinstance(v.get('social'), dict) else {}
    out['social'] = {k: link(social[k]) for k in SOCIAL if social.get(k)}
    return out


def person(b):
    """What both forms on the website ask for. The website checks these too, with friendlier words."""
    m = {'name': line(b.get('name'), 120), 'email': line(b.get('email'), 160), 'phone': line(b.get('phone'), 40)}
    if not m['name'] or not re.fullmatch(r'[^\s@<>?&"]+@[^\s@<>?&"]+\.[^\s@<>?&"]+', m['email']):
        raise Bad('invalid')
    if not re.fullmatch(r'\+?[\d\s()-]+', m['phone'], re.A) or not 10 <= len(re.sub(r'\D', '', m['phone'])) <= 15:
        raise Bad('invalid')
    return {'id': secrets.token_hex(8), 'at': int(time.time()), 'done': False, **m}


def line(v, n):
    return ' '.join(words({'en': v}, n)['en'].split())


def message(b):
    """A message from the contact form."""
    m = {**person(b), 'enquiry': b.get('enquiry'), 'organisation': line(b.get('organisation'), 160), 'message': words({'en': b.get('message')}, 5000)['en']}
    if len(m['message']) < 10 or m['enquiry'] not in ENQUIRIES:
        raise Bad('invalid')
    return m


def volunteer(b):
    """A volunteer registration. NGF can change the lists of areas and modes, so those are kept as words."""
    areas = b.get('interests')
    if not isinstance(areas, list) or not 1 <= len(areas) <= 40 or b.get('status') not in STATUSES:
        raise Bad('invalid')
    m = {**person(b), 'city': line(b.get('city'), 120), 'status': b['status'], 'statusOther': line(b.get('statusOther'), 120) if b['status'] == 'other' else '',
         'interests': [line(x, 300) for x in areas], 'mode': line(b.get('mode'), 300), 'why': words({'en': b.get('why')}, 3000)['en']}
    if not m['city'] or not m['mode'] or not all(m['interests']) or (m['status'] == 'other' and not m['statusOther']):
        raise Bad('invalid')
    return m


# What visitors send: the file it is kept in, what checks it, and how many one address may send before it has to wait.
# Volunteers often register together on one school or college connection, so they get more.
INBOX = {'message': ('messages.json', message, 10), 'volunteer': ('volunteers.json', volunteer, 60)}


def leaders(v):
    if not isinstance(v, list) or not 1 <= len(v) <= 12:
        raise Bad('invalid')
    out = []
    for p in v:
        if not isinstance(p, dict):
            raise Bad('invalid')
        if not any(words(p.get('name'), 80).values()):
            raise Bad('need-name')
        out.append({'name': words(p.get('name'), 80), 'role': words(p.get('role'), 120), 'bio': words(p.get('bio'), 3000), 'photo': photo(p.get('photo'))})
    return out


# ---------- email alerts ----------
NEWS = threading.Event()
GAP = int(os.environ.get('ALERT_GAP', '600'))  # at most one alert in this many seconds; later ones are counted together
EMAIL = re.compile(r'[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+', re.A)


def alerts():
    try:
        return json.loads(MAIL.read_text('utf-8'))
    except FileNotFoundError:
        return None


def send_mail(c, subject, text):
    """Sends through the Gmail account NGF chose. MAIL_TEST is a local stand-in for Gmail, used by the tests."""
    m = EmailMessage()
    m['Subject'], m['From'], m['To'], m['Auto-Submitted'] = subject, f'NGF website <{c["from"]}>', ', '.join(c['to']), 'auto-generated'
    m.set_content(text)
    test = os.environ.get('MAIL_TEST')
    try:
        with smtplib.SMTP('127.0.0.1', int(test), timeout=20) if test else smtplib.SMTP_SSL('smtp.gmail.com', 465, timeout=20, context=ssl.create_default_context()) as s:
            s.login(c['from'], c['password'])
            refused = s.send_message(m)
    except smtplib.SMTPAuthenticationError:
        raise Bad('mail-login')
    except smtplib.SMTPRecipientsRefused:
        raise Bad('mail-to')
    except (OSError, smtplib.SMTPException) as e:
        print('email alert:', type(e).__name__, flush=True)
        raise Bad('mail-fail')
    if refused:
        raise Bad('mail-to')


def send_alerts():
    """Says how many messages and volunteers are new, never who they are. Returns how long to wait before looking again."""
    c, now = alerts(), time.time()
    if not c:
        return 3600
    upto = int(now) - 1  # this second is not over yet, so more may still arrive in it
    n = {k: sum(not m['done'] and c['last'] < m['at'] <= upto for m in read(INBOX[k][0], [])) for k in INBOX}
    if not any(n.values()):
        return 3600
    due = c['tried'] + (GAP * 6 if c['problem'] == 'mail-login' else GAP)
    if now < due:
        return due - now
    en = [f'{n[k]} new {w}{"s" if n[k] > 1 else ""}' for k, w in (('message', 'message'), ('volunteer', 'volunteer registration')) if n[k]]
    ta = [f'{w}: {n[k]}' for k, w in (('message', 'புதிய செய்திகள்'), ('volunteer', 'புதிய தன்னார்வலர் பதிவுகள்')) if n[k]]
    try:
        send_mail(c, 'NGF website: ' + ', '.join(en), f'{" and ".join(en)} on the NGF website.\n{", ".join(ta)}\n\nSign in to read / படிக்க உள்நுழைக:\n{SITE}/console/\n')
        done = {'last': upto, 'problem': ''}
    except Bad as e:
        done = {'problem': e.code}
    with LOCK:
        latest = alerts()
        if latest and latest['id'] == c['id']:  # not turned off or set up again meanwhile
            write(MAIL, {**latest, **done, 'tried': int(now)})
    return GAP


def alert_loop():
    while True:
        try:
            wait = send_alerts()
        except Exception:
            traceback.print_exc()
            wait = GAP
        NEWS.wait(max(wait, 1))
        NEWS.clear()
        time.sleep(2)


def set_alerts(b):
    """Saves only what works: a test email is sent first."""
    old, to = alerts(), b.get('to')
    if not isinstance(to, list) or not 1 <= len(to) <= 5:
        raise Bad('bad-email')
    c = {'id': secrets.token_hex(8), 'from': line(b.get('from'), 120), 'to': list(dict.fromkeys(line(x, 120) for x in to)), 'last': int(time.time()) - 1, 'tried': 0, 'problem': ''}
    if not all(EMAIL.fullmatch(x) for x in [c['from'], *c['to']]):
        raise Bad('bad-email')
    c['password'] = re.sub(r'\s', '', str(b.get('password') or ''))[:100] or (old['password'] if old and old['from'] == c['from'] else '')
    if not c['password']:
        raise Bad('need-app-password')
    if not c['password'].isascii():
        raise Bad('mail-login')
    send_mail(c, 'NGF website: email alerts are on', f'You will get an email like this when someone sends a message or registers as a volunteer.\nயாராவது செய்தி அனுப்பும்போது அல்லது தன்னார்வலராகப் பதிவு செய்யும்போது உங்களுக்கு இதுபோன்ற மின்னஞ்சல் வரும்.\n\n{SITE}/console/\n')
    with LOCK:
        write(MAIL, c)


def photo(p):
    if not p:
        return None
    f, w, h = p.get('file'), p.get('w'), p.get('h')
    if not isinstance(f, str) or not re.fullmatch(r'[0-9a-f]{24}\.(jpg|webp|png)', f) or not (UPLOADS / f).is_file():
        raise Bad('photo-missing')
    if not all(isinstance(n, int) and not isinstance(n, bool) and 0 < n <= 6000 for n in (w, h)):
        raise Bad('invalid')
    return {'file': f, 'w': w, 'h': h, 'alt': words(p.get('alt'), 200)}


def kind(b):
    if b[:3] == b'\xff\xd8\xff':
        return 'jpg'
    if b[:8] == b'\x89PNG\r\n\x1a\n':
        return 'png'
    if b[:4] == b'RIFF' and b[8:12] == b'WEBP':
        return 'webp'
    raise Bad('not-photo')


def tidy():
    """Deletes uploads that no story, picture or undo step uses, once they are a day old."""
    with LOCK:
        used = set(re.findall(r'[0-9a-f]{24}\.(?:jpg|webp|png)', json.dumps([content(), read('history.json', [])])))
        for f in UPLOADS.iterdir():
            if f.name not in used and time.time() - f.stat().st_mtime > 86400:
                f.unlink()


# ---------- people ----------
def sha(t):
    return hashlib.sha256(t.encode()).hexdigest()


def pw_hash(pw, salt):
    with HASHING:
        return hashlib.scrypt(pw.encode(), salt=bytes.fromhex(salt), n=2 ** 14, r=8, p=1).hex()


def person_id(name):
    name = ' '.join(str(name or '').split())
    if not 2 <= len(name) <= 40:
        raise Bad('need-name')
    return name.casefold(), name


def invite(name, role):
    """Makes a one-time link where the person chooses their own password. For someone who exists it is a reset."""
    if role not in ('owner', 'editor'):
        raise Bad('invalid')
    key, name = person_id(name)
    token = secrets.token_urlsafe(24)
    with LOCK:
        people = read('people.json', {})
        p = people.setdefault(key, {'name': name, 'role': role, 'salt': '', 'hash': ''})
        p['role'] = role
        p['invite'] = {'hash': sha(token), 'until': int(time.time()) + INVITE_LIFE}
        write(DATA / 'people.json', people)
    return f'{SITE}/console/#setup={token}'


def invited(people, token):
    want = sha(str(token or ''))
    for key, p in people.items():
        i = p.get('invite')
        if i and i['until'] > time.time() and hmac.compare_digest(i['hash'], want):
            return key
    raise Bad('bad-link', 403)


def set_password(p, pw):
    if not isinstance(pw, str) or not 10 <= len(pw) <= 200:
        raise Bad('short-password')
    p['salt'] = secrets.token_hex(16)
    p['hash'] = pw_hash(pw, p['salt'])
    p.pop('invite', None)


def new_session(key):
    token = secrets.token_urlsafe(32)
    with LOCK:
        s = {k: v for k, v in read('sessions.json', {}).items() if v['until'] > time.time()}
        s[sha(token)] = {'who': key, 'until': int(time.time()) + IDLE}
        write(DATA / 'sessions.json', s)
    return token


def end_sessions(key, keep=None):
    s = read('sessions.json', {})
    write(DATA / 'sessions.json', {k: v for k, v in s.items() if v['who'] != key or k == keep})


def limited(keys, failed=False):
    now = time.time()
    with LOCK:
        for k in [k for k, v in FAILS.items() if v[-1] < now - 900]:
            del FAILS[k]
        if failed:
            for k in keys:
                FAILS.setdefault(k, []).append(now)
        elif any(len([t for t in FAILS.get(k, []) if t > now - 900]) >= n for k, n in keys.items()):
            raise Bad('wait', 429)


# ---------- web ----------
TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8'}


class Handler(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    server_version, sys_version, timeout = 'ngf', '', 40

    def log_message(self, *a):
        pass

    def send(self, status, body, ctype='application/json; charset=utf-8', extra=()):
        if not isinstance(body, bytes):
            body = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        for k, v in (('Content-Type', ctype), ('Content-Length', str(len(body))), ('Cache-Control', 'no-store'), ('X-Robots-Tag', 'noindex, nofollow'),
                     ('X-Content-Type-Options', 'nosniff'), ('Referrer-Policy', 'same-origin'), ('Content-Security-Policy',
                      "default-src 'self'; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"), *extra):
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def cookie(self, token, age):
        return ('Set-Cookie', f'ngf_console={token}; Path=/console/; Max-Age={age}; HttpOnly; Secure; SameSite=Strict')

    def who(self):
        m = re.search(r'(?:^|;\s*)ngf_console=([\w-]+)', self.headers.get('Cookie', ''))
        if m:
            with LOCK:
                all_, k = read('sessions.json', {}), sha(m[1])
                s = all_.get(k)
                p = s and read('people.json', {}).get(s['who'])
                if s and p and s['until'] > time.time():
                    if s['until'] < time.time() + IDLE - 600:  # still in use: keep it going
                        s['until'] = int(time.time()) + IDLE
                        write(DATA / 'sessions.json', all_)
                    self.session = k
                    return s['who'], p
        raise Bad('sign-in', 401)

    def body(self, limit):
        try:
            n = int(self.headers.get('Content-Length', ''))
        except ValueError:
            n = -1
        if not 0 <= n <= limit:
            self.close_connection = True
            raise Bad('too-big', 413)
        b = self.rfile.read(n)
        if len(b) != n:
            raise Bad('invalid')
        return b

    def run(self, work):
        try:
            work()
        except Bad as e:
            self.send(e.status, {'error': e.code})
        except (ConnectionError, TimeoutError):
            self.close_connection = True
        except Exception as e:  # never show details to the browser
            print('error', self.path.split('?')[0], type(e).__name__, e, file=sys.stderr, flush=True)
            self.close_connection = True
            self.send(500, {'error': 'server'})

    def do_GET(self):
        self.run(self.get)

    def do_POST(self):
        self.run(self.post)

    def get(self):
        p = self.path.split('?')[0]
        if p == '/console/api/state':
            key, me = self.who()
            people, a = read('people.json', {}), alerts()
            return self.send(200, {
                'alerts': {'on': bool(a), 'problem': a['problem'] if a else '', **({'from': a['from'], 'to': a['to']} if a and me['role'] == 'owner' else {})},
                'me': {'name': me['name'], 'role': me['role']}, **content(), 'newMessages': waiting('message'), 'newVolunteers': waiting('volunteer'),
                'history': [{k: h[k] for k in ('id', 'at', 'who', 'what', 'title')} for h in reversed(read('history.json', []))][:40],
                'people': [{'name': x['name'], 'role': x['role'], 'ready': bool(x['hash'])} for x in people.values()] if me['role'] == 'owner' else None})
        if p in ('/console/api/messages', '/console/api/volunteers'):
            self.who()
            return self.send(200, {'list': read(INBOX[p[len('/console/api/'):-1]][0], [])[::-1]})
        name = {'/console/': 'index.html', '/console/app.js': 'app.js', '/console/helper.js': 'helper.js', '/console/text.js': 'text.js', '/console/messages.js': 'messages.js', '/console/style.css': 'style.css'}.get(p)
        if not name:
            raise Bad('not-found', 404)
        f = WEB / name
        self.send(200, f.read_bytes(), TYPES[f.suffix])

    def contact(self, sort):
        """Open to everyone: it only ever adds a message, and never shows one."""
        raw = self.body(40 * 1024)
        if self.headers.get_content_type() != 'application/json' or self.headers.get('Origin', SITE) != SITE:  # only the website's own form
            raise Bad('not-found', 404)
        file, check, most = INBOX[sort]
        keys = {sort + ':' + (self.headers.get('X-Real-IP') or self.client_address[0]): most, sort + ':all': most * 10}
        limited(keys)
        limited(keys, True)
        try:
            b = json.loads(raw)
        except ValueError:
            raise Bad('invalid')
        if not isinstance(b, dict):
            raise Bad('invalid')
        if b.get('website'):  # a hidden box that only spam programs fill in
            return self.send(200, {'ok': 1})
        m = check(b)
        with LOCK:
            all_ = read(file, [])
            if len(all_) >= MAX_MESSAGES:
                raise Bad('full', 503)
            write(DATA / file, all_ + [m])
        NEWS.set()
        self.send(200, {'ok': 1})

    def post(self):
        p = self.path.split('?')[0]
        if p in ('/api/contact', '/api/volunteer'):
            return self.contact('message' if p == '/api/contact' else 'volunteer')
        raw = self.body(MAX_UPLOAD if p == '/console/api/upload' else MAX_JSON)  # always read it all, so a refusal cannot upset the next request
        if not p.startswith('/console/api/') or self.headers.get('X-NGF') != '1':  # other websites cannot send this header
            raise Bad('not-found', 404)
        p = p[len('/console/api/'):]
        if p == 'upload':
            self.who()
            name = f'{secrets.token_hex(12)}.{kind(raw)}'
            tidy()
            if sum(f.stat().st_size for f in UPLOADS.iterdir()) > 3 * 1024 ** 3:
                raise Bad('full')
            with open(UPLOADS / name, 'wb') as f:
                f.write(raw)
            os.chmod(UPLOADS / name, 0o644)
            return self.send(200, {'file': name})
        try:
            b = json.loads(raw or b'{}')
        except ValueError:
            raise Bad('invalid')
        if not isinstance(b, dict):
            raise Bad('invalid')
        ip = self.headers.get('X-Real-IP') or self.client_address[0]

        if p == 'login':
            key = ' '.join(str(b.get('name') or '').split()).casefold()[:40]
            keys = {'ip:' + ip: 10, 'who:' + key: 40}
            limited(keys)
            who = read('people.json', {}).get(key)
            h = pw_hash(str(b.get('password') or '')[:200], who['salt'] if who and who['hash'] else '00' * 16)
            if not who or not who['hash'] or not hmac.compare_digest(h, who['hash']):
                limited(keys, True)
                raise Bad('wrong-login', 403)
            return self.send(200, {'ok': 1}, extra=[self.cookie(new_session(key), IDLE * 3)])
        if p in ('setup-name', 'setup'):
            keys = {'link:' + ip: 20}
            limited(keys)
            with LOCK:
                people = read('people.json', {})
                try:
                    key = invited(people, b.get('token'))
                except Bad:
                    limited(keys, True)
                    raise
                if p == 'setup-name':
                    return self.send(200, {'name': people[key]['name']})
                set_password(people[key], b.get('password'))
                write(DATA / 'people.json', people)
                end_sessions(key)
            return self.send(200, {'ok': 1}, extra=[self.cookie(new_session(key), IDLE * 3)])

        key, me = self.who()
        by = me['name']
        if p == 'logout':
            with LOCK:
                s = read('sessions.json', {})
                s.pop(self.session, None)
                write(DATA / 'sessions.json', s)
            return self.send(200, {'ok': 1}, extra=[self.cookie('', 0)])
        if p == 'password':
            keys = {'pw:' + key: 10}
            limited(keys)
            if not hmac.compare_digest(pw_hash(str(b.get('old') or '')[:200], me['salt']), me['hash']):
                limited(keys, True)
                raise Bad('wrong-old', 403)
            with LOCK:
                people = read('people.json', {})
                set_password(people[key], b.get('password'))
                write(DATA / 'people.json', people)
                end_sessions(key, self.session)
            return self.send(200, {'ok': 1})

        if p == 'story':
            if b.get('section') not in SECTIONS or not isinstance(b.get('live'), bool):
                raise Bad('invalid')
            date = b.get('date') or ''
            if not isinstance(date, str) or not re.fullmatch(r'20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])', date):
                raise Bad('need-date')
            s = {'section': b['section'], 'live': b['live'], 'date': date, 'title': words(b.get('title'), 160, True), 'body': words(b.get('body'), 20000), 'photo': photo(b.get('photo'))}
            sid = b.get('id')

            def edit(c):
                s['updated'] = str(time.time_ns())
                if not sid:
                    if len(c['stories']) >= 500:
                        raise Bad('full')
                    s['id'] = secrets.token_hex(6)
                    c['stories'].append(s)
                    return s
                old = next((x for x in c['stories'] if x['id'] == sid), None)
                if not old:
                    raise Bad('gone', 409)
                if old['updated'] != b.get('updated'):  # someone else saved it in the meantime
                    raise Bad('changed', 409)
                old.update(s)
                return old
            out = change(by, 'story-edit' if sid else 'story-add', s['title'], edit)
            return self.send(200, {'ok': 1, 'story': out})
        if p == 'story-delete':
            with LOCK:
                s = next((x for x in content()['stories'] if x['id'] == b.get('id')), None)
                if not s:
                    raise Bad('gone', 409)
                change(by, 'story-delete', s['title'], lambda c: c.update(stories=[x for x in c['stories'] if x['id'] != s['id']]))
            return self.send(200, {'ok': 1})
        if p == 'image':
            slot = b.get('slot')
            if slot not in SLOTS:
                raise Bad('invalid')
            ph = photo(b.get('photo'))
            change(by, 'image' if ph else 'image-reset', slot, lambda c: c['images'].__setitem__(slot, ph) if ph else c['images'].pop(slot, None))
            return self.send(200, {'ok': 1})
        if p == 'text':
            todo = b.get('changes')
            if not isinstance(todo, list) or not 1 <= len(todo) <= 120:
                raise Bad('invalid')
            for x in todo:
                if not isinstance(x, dict) or x.get('lang') not in ('en', 'ta') or not re.fullmatch(r'[A-Za-z]{2,30}(\.[A-Za-z0-9]{1,30}){1,6}', str(x.get('path'))):
                    raise Bad('invalid')
                x['value'] = text_value(x.get('value'))

            def edit(c):
                for x in todo:
                    now = c['text'][x['lang']]
                    if now.get(x['path']) != x.get('was'):  # someone else saved it in the meantime
                        raise Bad('changed', 409)
                    if x['value'] is None:
                        now.pop(x['path'], None)
                    else:
                        now[x['path']] = x['value']
            change(by, 'text', words(b.get('title'), 200), edit)
            return self.send(200, {'ok': 1})
        if p in ('info', 'leaders'):
            value = {'info': info, 'leaders': leaders}[p](b.get('value'))

            def edit(c):
                if c[p] != b.get('was'):
                    raise Bad('changed', 409)
                c[p] = value
            change(by, p, words(b.get('title'), 200), edit)
            return self.send(200, {'ok': 1})
        if p in ('message-done', 'message-delete', 'volunteer-done', 'volunteer-delete'):
            sort, act = p.split('-')
            with LOCK:
                all_ = read(INBOX[sort][0], [])
                m = next((x for x in all_ if x['id'] == b.get('id')), None)
                if not m:
                    raise Bad('gone', 409)
                if act == 'delete':
                    all_.remove(m)
                else:
                    m['done'] = b.get('done') is True
                write(DATA / INBOX[sort][0], all_)
            return self.send(200, {'ok': 1})
        if p == 'undo':
            with LOCK:
                h = next((x for x in read('history.json', []) if x['id'] == b.get('id')), None)
                if not h:
                    raise Bad('gone', 409)
                change(by, 'undo', {'what': h['what'], 'title': h['title']}, lambda c: (c.clear(), c.update(h['before'])))
            return self.send(200, {'ok': 1})

        if me['role'] != 'owner':
            raise Bad('owner-only', 403)
        if p == 'invite':
            k, _ = person_id(b.get('name'))
            if k == key:
                raise Bad('yourself')
            return self.send(200, {'link': invite(b.get('name'), b.get('role'))})
        if p == 'alerts':
            limited({'mail': 15})
            limited({'mail': 15}, True)
            set_alerts(b)
            return self.send(200, {'ok': 1})
        if p == 'alerts-off':
            with LOCK:
                MAIL.unlink(missing_ok=True)
            return self.send(200, {'ok': 1})
        if p == 'person-remove':
            k, _ = person_id(b.get('name'))
            if k == key:
                raise Bad('yourself')
            with LOCK:
                people = read('people.json', {})
                people.pop(k, None)
                write(DATA / 'people.json', people)
                end_sessions(k)
            return self.send(200, {'ok': 1})
        raise Bad('not-found', 404)


def main():
    os.umask(0o022)
    UPLOADS.mkdir(parents=True, exist_ok=True)
    if sys.argv[1:2] == ['invite']:
        return print(invite(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'editor'))
    with LOCK:
        publish(content())
    threading.Thread(target=alert_loop, daemon=True).start()
    print(f'NGF console on http://127.0.0.1:{PORT}/console/', flush=True)
    ThreadingHTTPServer.request_queue_size = 128  # the default of 5 turns people away when several arrive at once
    server = ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
    server.daemon_threads = True
    server.serve_forever()


if __name__ == '__main__':
    main()
