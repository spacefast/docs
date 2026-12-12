---
title: Rate limits
description: The per-credential and per-IP request budgets, hourly publish and build limits, and how to back off from a 429
---

Two layers of limits sit in front of the API: a general per-minute request budget (600 per minute per credential, 300 per minute per IP), and hourly budgets on expensive actions. Use the rate-limit headers when present; they can be absent when accounting is unavailable.

## Default request budget

A fixed 60-second window applies to every `/v1` request:

| Keyed by | Limit |
| --- | --- |
| Credential ID, when the request authenticates | 600 per minute per credential |
| Client IP, when it does not | 300 per minute per IP |

Windows are fixed, not sliding, so the counter resets at the boundary rather than decaying. `OPTIONS` is exempt.

## Headers

Every rate-limited response carries three headers, whatever its status:

| Header | Value |
| --- | --- |
| `RateLimit-Limit` | The ceiling for the window that applied. |
| `RateLimit-Remaining` | Requests left in it. |
| `RateLimit-Reset` | Seconds until it resets. |

A `429` adds `Retry-After`, also in seconds.

When a stricter hourly limiter is the one that rejected you, these headers describe that limiter's window rather than the per-minute one. So the number you see on a publish 429 is the publish window, and waiting that long is the right move.

> [!WARNING]
> **The headers can be missing**
>
> Rate limiting fails open. If the accounting backend is unavailable, the request goes through anyway. The response then has no `RateLimit-*` headers, because there are no real numbers to report. Client code must not require them to be present.

## Hourly limits on publishes, builds, and Spaces

These are abuse protection, not plan features. Each has two buckets, one for a single credential (the actor) and one for the whole account.

The active budget depends on the action and caller. Read `RateLimit-Limit`, `RateLimit-Remaining`, and `RateLimit-Reset` on the response, and honor `Retry-After` when a request is refused. Space creation has a separate budget from publishing.

A plan change takes effect for these limits within about five seconds.

## Anonymous publishing

A credential-free `POST /v1/publish` pays its own budgets instead.

| Bucket | Limit |
| --- | --- |
| Per IP | 20 publishes per hour |
| Per network and user-agent fingerprint | 60 publishes per hour |
| Per unclaimed Space | 20 publishes per hour |
| Builds for one unclaimed Space | 20 per hour |

The first three fail with `anonymous_publish_rate_limited`.

## Rate-limit response (`429`)

```json
{
  "type": "https://spacefast.com/docs/errors/rate_limited",
  "title": "Rate limited",
  "status": 429,
  "detail": "Too many requests. Try again later.",
  "code": "rate_limited",
  "details": { "limit": 600, "resetSeconds": 24 },
  "requestId": "01J8ZQ7WYX3M4N5P6R7S8T9V0W"
}
```

Publish, build, and Space-creation rejections use the same `rate_limited` code with a `detail` naming the action, for example "Too many publishes from this account. Try again later." Anonymous publish rejections use `anonymous_publish_rate_limited`.

## Backing off

1. **Read Retry-After**

    It is the real remaining window in seconds. Sleep that long. Do not guess an interval and do not retry immediately.

2. **Add jitter**

    When several workers share a credential they all get the same `Retry-After`, so they will all wake at the same instant. Spread the wake-up across a second or two.

3. **Stay under the budget by watching RateLimit-Remaining**

    Slow down before you hit zero rather than absorbing 429s. On a bulk job, a small pause when `RateLimit-Remaining` drops below a tenth of `RateLimit-Limit` keeps the job moving.

4. **Retry only what is safe**

    `GET`, `HEAD`, and `OPTIONS` are always safe to repeat. A `POST` is safe to repeat when it carries an `Idempotency-Key`. See [Idempotency](/api/idempotency).

The [TypeScript SDK](/api/sdk) implements this loop already. Opt in per call with `{ retry: { maxAttempts: 3 } }`. It then honours `Retry-After`, backs off exponentially with jitter, and retries only idempotent requests.
