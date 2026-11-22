# Auth patterns for Apps Script web apps

Adapt names to the project. Test every pattern in a non-production deployment
before relying on it, and verify current CacheService/PropertiesService limits
in the official documentation.

## 1. One guard for every exposed function

```js
// Server: every function callable from google.script.run starts with the guard.
function listAbsensi(token, halaqahId) {
  const user = requireUser_(token, ['admin', 'ustadz']);
  if (user.role === 'ustadz' && !Halaqah.isOwnedBy(halaqahId, user.id)) throw authError_('FORBIDDEN');
  return Absensi.byHalaqah(halaqahId); // returns plain objects only
}

function authError_(code) {
  const e = new Error(code);
  e.name = 'AuthError';
  return e;
}
```

On the client, map `AuthError` codes to friendly messages and send the user
back to the login screen on `NOT_SIGNED_IN`.

## 2. Google-account identity

```js
function requireGoogleUser_(allowedRoles) {
  const email = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!email) throw authError_('NOT_SIGNED_IN'); // see deployment notes in SKILL.md
  const user = Users.findByEmail(email);
  if (!user || !user.active) throw authError_('FORBIDDEN');
  if (allowedRoles && !allowedRoles.includes(user.role)) throw authError_('FORBIDDEN');
  return user;
}
```

## 3. App-managed passwords

Salted, iterated HMAC-SHA256. Tune `ITERATIONS` so one hash takes roughly
200–500 ms in your project, store the count per user so it can be raised later.

```js
const ITERATIONS = 2000;

function hashPassword_(password, salt, iterations) {
  const key = Utilities.newBlob(salt).getBytes();
  let h = Utilities.computeHmacSha256Signature(Utilities.newBlob(password).getBytes(), key);
  for (let i = 1; i < iterations; i++) h = Utilities.computeHmacSha256Signature(h, key);
  return Utilities.base64Encode(h);
}

function newPasswordRecord_(password) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 200) throw new Error('WEAK_PASSWORD');
  const salt = Utilities.getUuid();
  return { salt, iterations: ITERATIONS, hash: hashPassword_(password, salt, ITERATIONS) };
}

function safeEqual_(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
```

## 4. Login, sessions, logout

```js
const SESSION_SECONDS = 6 * 60 * 60;   // CacheService maximum is 21600 s
const MAX_FAILS = 5, FAIL_WINDOW = 15 * 60;
// Built only when an unknown user logs in, so normal requests do not pay for an extra hash.
let dummy_;
const dummyRecord_ = () => dummy_ || (dummy_ = newPasswordRecord_('dummy-password-for-timing'));

function login(username, password) {
  const id = String(username || '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(id) || typeof password !== 'string' || password.length > 200) return { ok: false, error: 'INVALID_LOGIN' };
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('fail:' + id) || 0);
  if (fails >= MAX_FAILS) return { ok: false, error: 'RATE_LIMITED' };

  const user = Users.findByUsername(id);
  const known = Boolean(user && user.active);
  const rec = known ? user : dummyRecord_(); // unknown users still cost a hash, so timing reveals little
  const ok = safeEqual_(hashPassword_(password, rec.salt, rec.iterations), rec.hash) && known;
  if (!ok) {
    cache.put('fail:' + id, String(fails + 1), FAIL_WINDOW);
    return { ok: false, error: 'INVALID_LOGIN' }; // "Username atau password salah"
  }
  cache.remove('fail:' + id);
  const token = Utilities.getUuid() + Utilities.getUuid();
  cache.put('sess:' + token, JSON.stringify({ uid: user.id }), SESSION_SECONDS);
  return { ok: true, token, user: { name: user.name, role: user.role } };
}

function requireUser_(token, allowedRoles) {
  if (typeof token !== 'string' || !/^[0-9a-f-]{72}$/.test(token)) throw authError_('NOT_SIGNED_IN');
  const cache = CacheService.getScriptCache();
  const raw = cache.get('sess:' + token);
  if (!raw) throw authError_('NOT_SIGNED_IN');
  const user = Users.findById(JSON.parse(raw).uid); // role and active come from the sheet
  if (!user || !user.active) throw authError_('NOT_SIGNED_IN');
  if (allowedRoles && !allowedRoles.includes(user.role)) throw authError_('FORBIDDEN');
  cache.put('sess:' + token, raw, SESSION_SECONDS); // sliding expiry
  return user;
}

function logout(token) {
  if (typeof token === 'string') CacheService.getScriptCache().remove('sess:' + token);
  return { ok: true };
}
```

`CacheService` is best effort: entries can be evicted early, which logs the
user out. That is safe; tell users "Sesi berakhir, silakan login lagi".

## 5. Client token handling

```html
<script>
  const auth = {
    get token() { try { return sessionStorage.getItem('t') || ''; } catch (e) { return ''; } },
    set token(v) { try { v ? sessionStorage.setItem('t', v) : sessionStorage.removeItem('t'); } catch (e) {} },
  };
  function call(fn, ...args) {
    return new Promise((resolve, reject) => {
      google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler((err) => {
          if (/NOT_SIGNED_IN/.test(err && err.message)) { auth.token = ''; showLogin(); }
          reject(err);
        })[fn](auth.token, ...args);
    });
  }
</script>
```

## 6. Password reset by email code

1. User enters username → if it exists and has an email, store
   `hash(code)` in cache for 10 minutes and email a 6-digit code. Always reply
   "Jika akun ada, kode sudah dikirim".
2. Verify code with an attempt limit (for example 5), then set a new password
   record and remove every cached session for that user if you track them.

## 7. Admin bootstrap

Create the first admin by running a one-off function from the editor that reads
a temporary password from Script Properties, writes the hashed record, and
deletes the property. Never ship a default admin password.

## 8. Tests to run

- No token, garbage token, expired token → `NOT_SIGNED_IN`.
- Valid token, wrong role → `FORBIDDEN`.
- Ustadz requests another halaqah → `FORBIDDEN`.
- Disabled user with a live session → rejected on the next call.
- Six wrong passwords → `RATE_LIMITED`; same message for unknown username.
