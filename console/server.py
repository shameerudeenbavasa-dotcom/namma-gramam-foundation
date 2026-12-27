#!/usr/bin/env python3
"""NGF control panel: lets NGF's own team change stories, pictures and page text. Python standard library only.

Run:            DATA_DIR=/var/lib/ngf python3 server.py
Invite someone: DATA_DIR=/var/lib/ngf python3 server.py invite "Name" owner|editor|approver   (prints a one-time link)

Everything the public can read is under DATA_DIR/public, which nginx serves. Accounts, drafts and history are private.
"""
import datetime, hashlib, hmac, json, os, re, secrets, smtplib, ssl, sys, threading, time, traceback
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DATA = Path(os.environ.get('DATA_DIR', '/var/lib/ngf'))
MAIL = Path(os.environ.get('MAIL_DIR', DATA)) / 'alerts.json'  # holds an email password, so on the server it is outside DATA and the nightly backup
PORT = int(os.environ.get('PORT', '4200'))
SITE = os.environ.get('SITE_URL', 'https://ngf.euvantage.co.in').rstrip('/')
ORIGINS = {SITE, SITE.replace('://www.', '://') if '://www.' in SITE else SITE.replace('://', '://www.')}  # the address with and without www
WEB = Path(__file__).resolve().parent / 'web'
PUBLIC = DATA / 'public' / 'content'
UPLOADS = PUBLIC / 'uploads'
SECTIONS = ('namma-oor-kathai', 'community-stories', 'perspectives', 'news', 'programs')  # programs: shown under Flagship Initiatives
EVENT_WORDS = {'title': 160, 'place': 200, 'body': 20000}
ENQUIRIES = ('general', 'volunteer', 'partnership', 'collaboration', 'other')
STATUSES = ('school', 'college', 'working', 'business', 'other')
SOCIAL = ('facebook', 'instagram', 'youtube', 'x', 'linkedin', 'whatsapp')
SLOTS = ('hero', 'belief', 'storytelling', 'education', 'livelihood', 'community')
MAX_UPLOAD, MAX_JSON, MAX_OPEN = 6 * 1024 * 1024, 300 * 1024, 8 * 1024  # MAX_OPEN: before sign-in
IDLE, INVITE_LIFE, KEEP = 8 * 3600, 7 * 86400, 100
MAX_MESSAGES, NEARLY_FULL = 2000, 1600
LOCK = threading.RLock()
HASHING = threading.Lock()  # one password check at a time keeps memory small
HASH_QUEUE = threading.BoundedSemaphore(20)  # more than this many waiting are asked to try again
UPLOADING = threading.BoundedSemaphore(3)  # photos held in memory at the same time
TRIES = {}
PHOTO = re.compile(r'[0-9a-f]{24}\.(?:jpg|webp|png)')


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
    """How many are new, and how many are kept."""
    all_ = read(INBOX[sort][0], [])
    return sum(not m['done'] for m in all_), len(all_)


def content():
    """text: changed words by language and place; info: contact details and links; leaders: None means the built-in ones."""
    return {'stories': [], 'events': [], 'counters': [], 'images': {}, 'text': {'en': {}, 'ta': {}}, 'info': {}, 'leaders': None, **read('content.json', {})}


def publish(c):
    live = [{k: s[k] for k in ('id', 'section', 'date', 'title', 'body', 'photo')} for s in c['stories'] if s['live']]
    live.sort(key=lambda s: s['date'], reverse=True)
    c = {**content(), **c}
    events = [{k: e[k] for k in ('id', 'start', 'end', 'time', 'title', 'place', 'body', 'photo', 'join')} for e in c['events'] if e['live']]
    events.sort(key=lambda e: (e['start'], e['time']))
    write(PUBLIC / 'site.json', {**c, 'stories': live, 'events': events}, 0o644)


def change(user, what, title, edit, **more):
    """Applies one change, keeping a copy of everything as it was before so it can be undone."""
    with LOCK:
        before, now = content(), content()
        result = edit(now)
        h = read('history.json', [])
        h.append(keep_version({'id': secrets.token_hex(6), 'at': int(time.time()), 'who': user, 'what': what, 'title': title, **more}, before))
        write(DATA / 'history.json', h[-KEEP:])
        write(DATA / 'content.json', now)
        publish(now)
        for old in h[:-KEEP]:
            version(old['id']).unlink(missing_ok=True)
        return result


def in_effect(history):
    """The changes that are not undone, oldest first. An undo has 'back': the change it went back to before."""
    on, before = [], {}
    for h in history:
        before[h['id']] = on
        on = before.get(h['back'], []) if 'back' in h else on + [h]
    return on


# history.json is a short list. What the website was before each change is in a file of its own, so the list stays quick to read.
def version(i):
    return DATA / 'versions' / f'{i}.json'


def keep_version(entry, before):
    write(version(entry['id']), before)
    return {**entry, 'photos': sorted(set(PHOTO.findall(json.dumps(before))))}


def split_history():
    """Earlier versions of this program kept everything in history.json."""
    h = read('history.json', [])
    if any('before' in x for x in h):
        write(DATA / 'history.json', [keep_version({k: v for k, v in x.items() if k != 'before'}, x['before']) if 'before' in x else x for x in h])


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


def tamil_of(c, path):
    """The words of a story, an event, or a leader changed in the panel, that this place stands for. None: ordinary page text."""
    k = path.split('.')
    if k[0] in ('story', 'event'):
        list_, parts = (c['stories'], ('title', 'body')) if k[0] == 'story' else (c.get('events', []), EVENT_WORDS)
        s = next((s for s in list_ if len(k) == 3 and s['id'] == k[1] and s['live'] and k[2] in parts), None)
        if not s:
            raise Bad('gone', 409)
        s['updated'] = str(time.time_ns())
        return s[k[2]]
    if path.startswith('about.leadership.people.') and c['leaders'] is not None:
        if len(k) != 5 or not k[3].isdigit() or int(k[3]) >= len(c['leaders']) or k[4] not in ('name', 'role', 'bio'):
            raise Bad('gone', 409)
        return c['leaders'][int(k[3])][k[4]]
    return None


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


def person(b, need_email=True):
    """What every form on the website asks for. The website checks these too, with friendlier words."""
    m = {'name': line(b.get('name'), 120), 'email': line(b.get('email'), 160), 'phone': line(b.get('phone'), 40)}
    if not m['name'] or (need_email or m['email']) and not re.fullmatch(r'[^\s@<>?&"]+@[^\s@<>?&"]+\.[^\s@<>?&"]+', m['email']):
        raise Bad('invalid')
    if not re.fullmatch(r'\+?[\d\s()-]+', m['phone'], re.A) or not 10 <= len(re.sub(r'\D', '', m['phone'])) <= 15:
        raise Bad('invalid')
    return {'id': secrets.token_hex(8), 'at': int(time.time()), 'done': False, 'once': once(b), **m}


def once(b):
    """A number the browser makes for each filled-in form, so sending it again after a lost reply does not save it twice."""
    v = b.get('once')
    return v if isinstance(v, str) and re.fullmatch(r'[0-9a-f]{24}', v) else ''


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


def today():
    """The date in India, wherever the server is."""
    return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date().isoformat()


def participant(b):
    """Someone who wants to join an event. Many villagers have no email address, so it may be left empty.
    The event's title and date are kept with it, so the list stays readable when the event is changed or deleted."""
    e = next((e for e in content()['events'] if e['id'] == b.get('event')), None)
    if not e or not e['live'] or not e['join'] or e['end'] < today():
        raise Bad('event-closed', 409)
    n = b.get('people')
    if not isinstance(n, int) or isinstance(n, bool) or not 1 <= n <= 100:
        raise Bad('invalid')
    m = {**person(b, need_email=False), 'city': line(b.get('city'), 120), 'people': n, 'note': words({'en': b.get('note')}, 1000)['en'],
         'event': e['id'], 'eventTitle': e['title'], 'eventDate': e['start']}
    if not m['city']:
        raise Bad('invalid')
    return m


# What visitors send: the file it is kept in, what checks it, and how many one address may send in 15 minutes and in a day.
# Volunteers and participants often register together on one school or college connection, so they get more.
INBOX = {'message': ('messages.json', message, 10, 30), 'volunteer': ('volunteers.json', volunteer, 60, 300), 'participant': ('participants.json', participant, 60, 300)}
FORMS = {'/api/contact': 'message', '/api/volunteer': 'volunteer', '/api/event': 'participant'}


def event_date(v):
    try:
        if isinstance(v, str) and re.fullmatch(r'20\d\d-\d\d-\d\d', v, re.A):
            return datetime.date.fromisoformat(v).isoformat()
    except ValueError:
        pass
    raise Bad('need-date')


def event(b):
    """An event as typed in the panel. Whether it is past, ongoing or upcoming follows from its dates."""
    e = {'live': b.get('live'), 'join': b.get('join'), 'start': event_date(b.get('start')), 'end': event_date(b.get('end') or b.get('start')), 'time': b.get('time') or '',
         **{k: words(b.get(k), n, k == 'title') for k, n in EVENT_WORDS.items()}, 'photo': photo(b.get('photo'))}
    if not isinstance(e['live'], bool) or not isinstance(e['join'], bool) or not isinstance(e['time'], str) or not re.fullmatch(r'(([01]\d|2[0-3]):[0-5]\d)?', e['time'], re.A):
        raise Bad('invalid')
    if e['end'] < e['start']:
        raise Bad('end-first')
    return e


def counters(v):
    """The numbers on the home page. An empty list hides them."""
    if not isinstance(v, list) or len(v) > 6:
        raise Bad('invalid')
    out = []
    for x in v:
        if not isinstance(x, dict) or not isinstance(x.get('plus'), bool):
            raise Bad('invalid')
        n = x.get('number')
        if not isinstance(n, int) or isinstance(n, bool) or not 1 <= n <= 999_999_999:
            raise Bad('bad-number')
        out.append({'number': n, 'plus': x['plus'], 'label': words(x.get('label'), 80, True)})
    return out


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
    return bool(refused)  # some of the addresses did not get it


def send_alerts():
    """Says how many messages, volunteers and participants are new, never who they are. Returns how long to wait before looking again."""
    c, now = alerts(), time.time()
    if not c:
        return 3600
    upto = int(now) - 1  # this second is not over yet, so more may still arrive in it
    kept = {k: read(INBOX[k][0], []) for k in INBOX}
    n = {k: sum(not m['done'] and c['last'] < m['at'] <= upto for m in kept[k]) for k in INBOX}
    full = any(len(v) >= NEARLY_FULL for v in kept.values())
    if not any(n.values()):
        return 3600
    due = c['tried'] + (GAP * 6 if c['problem'] == 'mail-login' else GAP)
    if now < due:
        return due - now
    en = [f'{n[k]} new {w}{"s" if n[k] > 1 else ""}' for k, w in (('message', 'message'), ('volunteer', 'volunteer registration'), ('participant', 'event registration')) if n[k]]
    ta = [f'{w}: {n[k]}' for k, w in (('message', 'புதிய செய்திகள்'), ('volunteer', 'புதிய தன்னார்வலர் பதிவுகள்'), ('participant', 'புதிய நிகழ்வுப் பதிவுகள்')) if n[k]]
    try:
        room = 'The list is nearly full. Please delete old entries in the panel.\nபட்டியல் கிட்டத்தட்ட நிரம்பிவிட்டது. பலகத்தில் பழையவற்றை நீக்குங்கள்.\n\n' if full else ''
        refused = send_mail(c, 'NGF website: ' + ', '.join(en), f'{" and ".join(en)} on the NGF website.\n{", ".join(ta)}\n\n{room}Sign in to read / படிக்க உள்நுழைக:\n{SITE}/console/\n')
        done = {'last': upto, 'problem': 'mail-to' if refused else ''}  # those who got it must not get the same alert again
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
    refused = send_mail(c, 'NGF website: email alerts are on', f'You will get an email like this when someone sends a message, registers as a volunteer or joins an event.\nயாராவது செய்தி அனுப்பும்போது, தன்னார்வலராகப் பதிவு செய்யும்போது அல்லது நிகழ்வில் சேரும்போது உங்களுக்கு இதுபோன்ற மின்னஞ்சல் வரும்.\n\n{SITE}/console/\n')
    if refused:
        raise Bad('mail-to')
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
        used = set(PHOTO.findall(json.dumps(content()))).union(*(x['photos'] for x in read('history.json', [])))
        for f in UPLOADS.iterdir():
            if f.name not in used and time.time() - f.stat().st_mtime > 86400:
                f.unlink()


# ---------- people ----------
def sha(t):
    return hashlib.sha256(t.encode()).hexdigest()


def pw_hash(pw, salt):
    """Slow on purpose. Never call it while holding LOCK: everyone else would have to wait."""
    if not HASH_QUEUE.acquire(blocking=False):
        raise Bad('busy', 503)
    try:
        with HASHING:
            return hashlib.scrypt(pw.encode(), salt=bytes.fromhex(salt), n=2 ** 14, r=8, p=1).hex()
    finally:
        HASH_QUEUE.release()


def person_id(name):
    name = ' '.join(str(name or '').split())
    if not 2 <= len(name) <= 40:
        raise Bad('need-name')
    return name.casefold(), name


def invite(name, role):
    """Makes a one-time link where the person chooses their own password. For someone who exists it is a reset."""
    if role not in ('owner', 'editor', 'approver'):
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


def new_password(pw):
    if not isinstance(pw, str) or not 10 <= len(pw) <= 200:
        raise Bad('short-password')
    salt = secrets.token_hex(16)
    return {'salt': salt, 'hash': pw_hash(pw, salt)}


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


def limited(limits):
    """Counts one try, or refuses it. limits: {(what, seconds): how many}. Returns a function that takes the try back, for when it was right.
    Counting comes first, so many tries sent at the same moment cannot all slip through."""
    now = time.time()
    with LOCK:
        for k in [k for k, v in TRIES.items() if v[-1] < now - k[1]]:
            del TRIES[k]
        for k, most in limits.items():
            if k in TRIES:
                TRIES[k] = [t for t in TRIES[k] if t > now - k[1]]
            if len(TRIES.get(k, [])) >= most:
                raise Bad('wait', 429)
        for k in limits:
            TRIES.setdefault(k, []).append(now)

    def forget():
        with LOCK:
            for k in limits:
                if now in TRIES.get(k, []):
                    TRIES[k].remove(now)
                    if not TRIES[k]:
                        del TRIES[k]
    return forget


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

    unread = 0

    def body(self, limit):
        if not 0 <= self.unread <= limit:
            raise Bad('too-big', 413)
        n, self.unread = self.unread, 0
        b = self.rfile.read(n)
        if len(b) != n:
            self.close_connection = True
            raise Bad('invalid')
        return b

    def skip_body(self):
        """Lets what was refused pass by in small pieces, so it neither fills the memory nor upsets the next request."""
        if not 0 <= self.unread <= MAX_UPLOAD:
            self.close_connection = True
            return
        while self.unread:
            part = self.rfile.read(min(self.unread, 65536))
            if not part:
                self.close_connection = True
                return
            self.unread -= len(part)

    def run(self, work):
        try:
            try:
                work()
            except Bad as e:
                self.skip_body()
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
        try:
            self.unread = int(self.headers.get('Content-Length', ''))
        except ValueError:
            self.unread = -1
        self.run(self.post)

    def get(self):
        p = self.path.split('?')[0]
        if p == '/console/api/state':
            key, me = self.who()
            if me['role'] == 'approver':  # only what is on the website already, and the answers about it
                c = content()
                live = [s for s in c['stories'] if s['live']]
                gone = {'story.' + s['id'] for s in c['stories'] if not s['live']} | {'event.' + e['id'] for e in c['events'] if not e['live']}
                return self.send(200, {'me': {'name': me['name'], 'role': me['role']}, **c, 'stories': live, 'events': [e for e in c['events'] if e['live']], 'people': None, 'history': [],
                                       'approvals': {k: v for k, v in read('approvals.json', {}).items() if not k.isdigit() and '.'.join(k.split('.')[:2]) not in gone}})
            people, a = read('people.json', {}), alerts()
            past = read('history.json', [])
            last = past[-1] if past else None
            brief = lambda h: {k: h[k] for k in ('id', 'at', 'who', 'what', 'title')}
            count = {k: waiting(k) for k in INBOX}
            return self.send(200, {
                'alerts': {'on': bool(a), 'problem': a['problem'] if a else '', **({'from': a['from'], 'to': a['to']} if a and me['role'] == 'owner' else {})},
                'me': {'name': me['name'], 'role': me['role']}, **content(), 'approvals': read('approvals.json', {}), 'newMessages': count['message'][0], 'newVolunteers': count['volunteer'][0], 'newParticipants': count['participant'][0],
                'nearlyFull': {k: n[1] >= NEARLY_FULL for k, n in count.items()}, 'room': {k: MAX_MESSAGES - n[1] for k, n in count.items()}, 'today': today(), 'most': MAX_MESSAGES, 'nearly': NEARLY_FULL,
                'history': [brief(h) for h in in_effect(past)[::-1][:40]], 'newest': last and last['id'],
                # the last thing done was an undo: it can be taken back
                'undone': brief(last) if last and 'back' in last and not any(h['id'] == last['back'] and 'back' in h for h in past) else None,
                'people': [{'name': x['name'], 'role': x['role'], 'ready': bool(x['hash']), 'approved': sum(v['who'] == x['name'] for v in read('approvals.json', {}).values())} for x in people.values()] if me['role'] == 'owner' else None})
        if p in ('/console/api/messages', '/console/api/volunteers', '/console/api/participants'):
            if self.who()[1]['role'] == 'approver':
                raise Bad('not-allowed', 403)
            return self.send(200, {'list': read(INBOX[p[len('/console/api/'):-1]][0], [])[::-1]})
        name = {'/console/': 'index.html', '/console/app.js': 'app.js', '/console/approve.js': 'approve.js', '/console/events.js': 'events.js', '/console/helper.js': 'helper.js', '/console/text.js': 'text.js', '/console/messages.js': 'messages.js', '/console/style.css': 'style.css'}.get(p)
        if not name:
            raise Bad('not-found', 404)
        f = WEB / name
        self.send(200, f.read_bytes(), TYPES[f.suffix])

    def contact(self, sort):
        """Open to everyone: it only ever adds a message, and never shows one."""
        raw = self.body(40 * 1024)
        if self.headers.get_content_type() != 'application/json' or self.headers.get('Origin', SITE) not in ORIGINS:  # only the website's own form
            raise Bad('not-found', 404)
        file, check, most, day = INBOX[sort]
        who = sort + ':' + self.ip()
        limited({(who, 900): most, (who, 86400): day, (sort + ':all', 900): most * 30})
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
            again = next((x for x in all_ if m['once'] and x.get('once') == m['once']), None)
            if again:  # sent again after a lost reply, perhaps with a correction
                again.update({k: v for k, v in m.items() if k not in ('id', 'at', 'done')})
            elif len(all_) >= MAX_MESSAGES:
                raise Bad('full', 503)
            else:
                all_.append(m)
            write(DATA / file, all_)
        NEWS.set()
        self.send(200, {'ok': 1})

    def ip(self):
        return self.headers.get('X-Real-IP') or self.client_address[0]

    def upload(self):
        if not UPLOADING.acquire(timeout=30):
            raise Bad('busy', 503)
        try:
            raw = self.body(MAX_UPLOAD)
            name = f'{secrets.token_hex(12)}.{kind(raw)}'
            tidy()
            if sum(f.stat().st_size for f in UPLOADS.iterdir()) > 3 * 1024 ** 3:
                raise Bad('full')
            with open(UPLOADS / name, 'wb') as f:
                f.write(raw)
            os.chmod(UPLOADS / name, 0o644)
        finally:
            UPLOADING.release()
        self.send(200, {'file': name})

    def post(self):
        p = self.path.split('?')[0]
        if p in FORMS:
            return self.contact(FORMS[p])
        if not p.startswith('/console/api/') or self.headers.get('X-NGF') != '1':  # other websites cannot send this header
            raise Bad('not-found', 404)
        p = p[len('/console/api/'):]
        open_ = p in ('login', 'setup-name', 'setup')
        key, me = (None, None) if open_ else self.who()  # who is asking comes first: a stranger's request is never read into memory
        if me and me['role'] == 'approver' and p not in ('approve', 'password', 'logout'):
            raise Bad('not-allowed', 403)
        if p == 'upload':
            return self.upload()
        raw = self.body(MAX_OPEN if open_ else MAX_JSON)
        try:
            b = json.loads(raw or b'{}')
        except ValueError:
            raise Bad('invalid')
        if not isinstance(b, dict):
            raise Bad('invalid')

        if p == 'login':
            key = ' '.join(str(b.get('name') or '').split()).casefold()[:40]
            forget = limited({('ip:' + self.ip(), 900): 10, ('who:' + key, 900): 40})
            who = read('people.json', {}).get(key)
            h = pw_hash(str(b.get('password') or '')[:200], who['salt'] if who and who['hash'] else '00' * 16)
            if not who or not who['hash'] or not hmac.compare_digest(h, who['hash']):
                raise Bad('wrong-login', 403)
            forget()
            return self.send(200, {'ok': 1}, extra=[self.cookie(new_session(key), IDLE * 3)])
        if p in ('setup-name', 'setup'):
            forget = limited({('link:' + self.ip(), 900): 20})
            people = read('people.json', {})
            key = invited(people, b.get('token'))
            forget()
            if p == 'setup-name':
                return self.send(200, {'name': people[key]['name']})
            new = new_password(b.get('password'))
            with LOCK:
                people = read('people.json', {})
                key = invited(people, b.get('token'))  # still good: it may have been used meanwhile
                people[key].update(new)
                people[key].pop('invite', None)
                write(DATA / 'people.json', people)
                end_sessions(key)
            return self.send(200, {'ok': 1}, extra=[self.cookie(new_session(key), IDLE * 3)])

        by = me['name']
        if p == 'logout':
            with LOCK:
                s = read('sessions.json', {})
                s.pop(self.session, None)
                write(DATA / 'sessions.json', s)
            return self.send(200, {'ok': 1}, extra=[self.cookie('', 0)])
        if p == 'password':
            forget = limited({('pw:' + key, 900): 10})
            if not hmac.compare_digest(pw_hash(str(b.get('old') or '')[:200], me['salt']), me['hash']):
                raise Bad('wrong-old', 403)
            forget()
            new = new_password(b.get('password'))
            with LOCK:
                people = read('people.json', {})
                if people.get(key, {}).get('hash') != me['hash']:  # removed, or already changed, meanwhile
                    raise Bad('wrong-old', 403)
                people[key].update(new)
                people[key].pop('invite', None)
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

            def same(x):
                return all(x.get(k) == s[k] for k in ('section', 'live', 'date', 'title', 'body', 'photo'))

            def edit(c):
                s['updated'] = str(time.time_ns())
                if not sid:
                    s['made'] = s['updated']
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
            with LOCK:
                stories = content()['stories']
                if not sid and once(b):
                    s['once'] = once(b)
                    first = next((x for x in stories if x.get('once') == s['once']), None)
                    if first:  # saved before, but the reply was lost: carry on with that one
                        sid, b['updated'] = first['id'], first['made']
                now = next((x for x in stories if x['id'] == sid), None) if sid else None
                out = now if now and same(now) else change(by, 'story-edit' if sid else 'story-add', s['title'], edit)
            return self.send(200, {'ok': 1, 'story': out})
        if p == 'story-delete':
            with LOCK:
                s = next((x for x in content()['stories'] if x['id'] == b.get('id')), None)
                if not s:
                    raise Bad('gone', 409)
                change(by, 'story-delete', s['title'], lambda c: c.update(stories=[x for x in c['stories'] if x['id'] != s['id']]))
            return self.send(200, {'ok': 1})
        if p == 'event':
            e, eid = event(b), b.get('id')

            def edit(c):
                e['updated'] = str(time.time_ns())
                if not eid:
                    if len(c['events']) >= 500:
                        raise Bad('full')
                    e.update(id=secrets.token_hex(6), made=e['updated'], once=once(b))
                    c['events'].append(e)
                    return e
                old = next((x for x in c['events'] if x['id'] == eid), None)
                if not old:
                    raise Bad('gone', 409)
                if old['updated'] != b.get('updated'):  # someone else saved it in the meantime
                    raise Bad('changed', 409)
                old.update(e)
                return old
            with LOCK:
                events = content()['events']
                if not eid and once(b):
                    first = next((x for x in events if x.get('once') == once(b)), None)
                    if first:  # saved before, but the reply was lost: carry on with that one
                        eid, b['updated'] = first['id'], first['made']
                now = next((x for x in events if x['id'] == eid), None) if eid else None
                out = now if now and all(now[k] == e[k] for k in e) else change(by, 'event-edit' if eid else 'event-add', e['title'], edit)
            return self.send(200, {'ok': 1, 'event': out})
        if p == 'event-delete':
            with LOCK:
                e = next((x for x in content()['events'] if x['id'] == b.get('id')), None)
                if not e:
                    raise Bad('gone', 409)
                change(by, 'event-delete', e['title'], lambda c: c.update(events=[x for x in c['events'] if x['id'] != e['id']]))
            return self.send(200, {'ok': 1})
        if p == 'image':
            slot = b.get('slot')
            if slot not in SLOTS:
                raise Bad('invalid')
            ph = photo(b.get('photo'))
            change(by, 'image' if ph else 'image-reset', slot, lambda c: c['images'].__setitem__(slot, ph) if ph else c['images'].pop(slot, None))
            return self.send(200, {'ok': 1})
        if p in ('text', 'approve'):
            todo = b.get('changes')
            if not isinstance(todo, list) or not (p == 'text') <= len(todo) <= 120:
                raise Bad('invalid')
            for x in todo:
                if not isinstance(x, dict) or x.get('lang') not in ('en', 'ta') or not re.fullmatch(r'[A-Za-z]{2,30}(\.[A-Za-z0-9]{1,30}){1,6}', str(x.get('path'))):
                    raise Bad('invalid')
                x['value'] = (words({'ta': x.get('value')}, 20000)['ta'] if x['path'].startswith(('story.', 'event.')) else text_value(x.get('value')))

            def edit(c):
                for x in todo:
                    own = tamil_of(c, x['path']) if p == 'approve' else None
                    if own:  # a leader, a story or an event, kept outside the page text
                        if own['ta'] not in (x.get('was'), x['value']):
                            raise Bad('changed', 409)
                        if len(x['value'] or '') > {'title': 160, 'place': 200, 'name': 80, 'role': 120, 'bio': 3000}.get(x['path'].split('.')[-1], 20000):
                            raise Bad('too-long')
                        own['ta'] = x['value'] or ''
                        continue
                    now = c['text'][x['lang']]
                    if now.get(x['path']) not in (x.get('was'), x['value']):  # someone else saved it in the meantime
                        raise Bad('changed', 409)
                    if x['value'] is None:
                        now.pop(x['path'], None)
                    else:
                        now[x['path']] = x['value']
            if p == 'text':
                change(by, 'text', words(b.get('title'), 200), edit)
                return self.send(200, {'ok': 1})
            # approving Tamil text (web/approve.js); a correction to the website is saved together with its approval
            items = b.get('items')
            if not isinstance(items, list) or not 1 <= len(items) <= 120 or not all(isinstance(x, dict) and re.fullmatch(r'\d{1,2}|[A-Za-z]{2,30}(\.[A-Za-z0-9]{1,30}){1,6}', str(x.get('key'))) for x in items):
                raise Bad('invalid')
            keys = {str(x['key']) for x in items}
            if not all(x['lang'] == 'ta' and x['path'] in keys for x in todo) or (me['role'] == 'approver' and any(k.isdigit() for k in keys)):
                raise Bad('invalid')
            new = {str(x['key']): words({'ta': x.get('text')}, 21000, True)['ta'] for x in items}
            with LOCK:
                all_ = read('approvals.json', {})
                for x in items:
                    old = all_.get(str(x['key']))
                    if old and old['at'] != x.get('seen') and old['text'] != new[str(x['key'])]:  # a colleague answered in the meantime
                        raise Bad('changed', 409)
                if todo:
                    change(by, 'text', words(b.get('title'), 200), edit)
                at = int(time.time())
                for k, text in new.items():
                    if all_.get(k, {}).get('text') != text:
                        all_[k] = {'text': text, 'who': by, 'at': at}
                if len(all_) > 2000:
                    raise Bad('full')
                write(DATA / 'approvals.json', all_)
            return self.send(200, {'ok': 1})
        if p in ('info', 'leaders', 'counters'):
            value = {'info': info, 'leaders': leaders, 'counters': counters}[p](b.get('value'))

            def edit(c):
                if c[p] not in (b.get('was'), value):
                    raise Bad('changed', 409)
                c[p] = value
            change(by, p, words(b.get('title'), 200), edit)
            return self.send(200, {'ok': 1})
        if p in ('message-clear', 'volunteer-clear', 'participant-clear'):  # only the finished ones that were on the screen
            ids, file = b.get('ids'), INBOX[p.split('-')[0]][0]
            if not isinstance(ids, list) or not all(isinstance(i, str) for i in ids):
                raise Bad('invalid')
            ids = set(ids)
            with LOCK:
                write(DATA / file, [m for m in read(file, []) if not (m['done'] and m['id'] in ids)])
            return self.send(200, {'ok': 1})
        if p in ('message-done', 'message-delete', 'volunteer-done', 'volunteer-delete', 'participant-done', 'participant-delete'):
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
                all_ = read('history.json', [])
                h = next((x for x in all_ if x['id'] == b.get('id')), None)
                if not h:
                    raise Bad('gone', 409)
                if all_[-1]['id'] != b.get('newest'):  # a colleague's change that was not on the screen would be lost too
                    raise Bad('newer', 409)
                before = json.loads(version(h['id']).read_text('utf-8'))
                change(by, 'undo', {'what': h['what'], 'title': h['title']}, lambda c: (c.clear(), c.update(before)), back=h['id'])
            return self.send(200, {'ok': 1})

        if me['role'] != 'owner':
            raise Bad('owner-only', 403)
        if p == 'invite':
            k, _ = person_id(b.get('name'))
            if k == key:
                raise Bad('yourself')
            return self.send(200, {'link': invite(b.get('name'), b.get('role'))})
        if p == 'alerts':
            limited({('mail', 900): 15})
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
    (DATA / 'versions').mkdir(mode=0o700, exist_ok=True)
    if sys.argv[1:2] == ['invite']:
        return print(invite(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'editor'))
    with LOCK:
        split_history()
        publish(content())
    threading.Thread(target=alert_loop, daemon=True).start()
    print(f'NGF console on http://127.0.0.1:{PORT}/console/', flush=True)
    ThreadingHTTPServer.request_queue_size = 128  # the default of 5 turns people away when several arrive at once
    server = ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
    server.daemon_threads = True
    server.serve_forever()


if __name__ == '__main__':
    main()
