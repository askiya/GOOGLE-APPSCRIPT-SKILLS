# Web app patterns

## Promise wrapper

```javascript
function callServer(name, ...args) {
  return new Promise((resolve, reject) => {
    google.script.run
      .withSuccessHandler(resolve)
      .withFailureHandler(error => reject(new Error(error.message || String(error))))
      [name](...args);
  });
}
```

## Thin facade

```javascript
function createRequest(input) {
  const requestId = Utilities.getUuid();
  try {
    const actor = AuthService.currentActor();
    const command = RequestValidator.create(input);
    Authorization.require(actor, 'request:create', command);
    return Result.ok(RequestService.create(command, actor), requestId);
  } catch (error) {
    console.error(JSON.stringify({ requestId, message: String(error.message || error) }));
    return Result.safeError(error, requestId);
  }
}
```

## HTML Service checklist

- Add `<base target="_top">` when navigation behavior requires it.
- Escape untrusted template values and avoid injecting raw HTML.
- Keep secrets and privileged configuration out of HTML templates.
- Bundle or deliberately load client assets; understand Content Security Policy and sandbox constraints.
- Serialize dates and server-only objects before returning them.
- Debounce search and prevent double form submission.

## HTTP checklist (Decoupled REST API)

- Parse `e.parameter`, `e.parameters`, and `e.postData.contents` defensively.
- From external browser clients, send `POST` using `Content-Type: text/plain;charset=utf-8` and `redirect: 'follow'` to avoid unsupported CORS preflight `OPTIONS` requests.
- Remember that Apps Script `doGet(e)` and `doPost(e)` do not expose HTTP request headers (`Authorization`, `X-API-Key`, etc.); pass session tokens in the JSON body and proxy secrets from edge/BFF proxies via query parameters verified in constant time.
- Authenticate external callers using a design suitable for the integration; a hidden `/exec` URL is not authentication.
- Verify webhook signatures when the provider supports them.
- Use idempotency keys for retried mutations.
- See `apps-script-hybrid-stack` (`templates/gas-rest-router.js` and `templates/frontend-gas-client.js`) for full decoupled REST starters.

Official references: [Web apps](https://developers.google.com/apps-script/guides/web), [Content Service](https://developers.google.com/apps-script/guides/content), and [HTML communication](https://developers.google.com/apps-script/guides/html/communication).
