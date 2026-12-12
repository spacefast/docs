---
title: Forms and validation
description: Validate a submission and show field errors beside the form.
sidebar:
  order: 2
  label: Forms and validation
---

> **Private beta** To publish a SpacePress app, your team needs SpacePress turned on in [Labs](/labs). A team owner or admin can join the waitlist.

The [contact form starter](/guides/contact-form) gives you a working page and a server action. Use this example to customize its validation. The starter sends email, so [verify a sending domain](/email) before you test delivery. The guide also shows how to test storage alone.

## Generate a contact form

Run these commands in the project root. If you already have the starter, open the files below instead.

```bash
sf add form --dry-run
sf add form
```

The recipe keeps existing files by default. It writes `sp/contact.ts`, `sp/app/contact/page.tsx`, and a minimal app config if needed. If `/contact` still shows an old page, look for a [matching static file](/request-lifecycle).

## Show an error beside the field

The starter validates the name, email, and message on the server. In `sp/contact.ts`, add this check before the write inside `sendContactMessage`. Keep the existing length checks.

```ts
if (input.message.trim().length === 0) {
  throw new HttpError(422, "invalid_input", "Tell us how we can help.", "/message");
}
```

The pointer `"/message"` identifies the input. The starter uses `ctx.db.system.contactMessages.create(input)` after validation because direct visitor writes are disabled on the table. Keep the mutation limited to the expected fields.

In `sp/app/contact/page.tsx`, replace the **Message** label and text area with the following markup. The starter already calls `const sent = useFormState(sendContactMessage)`.

```tsx
<label>
  Message
  <textarea
    name="message"
    required
    maxLength={5000}
    defaultValue={sent.values.message ?? ""}
  />
</label>
{sent.error && sent.error.fields.message && <p role="alert">{sent.error.fields.message}</p>}
```

To avoid repeating the same alert, show the general error only when `sent.error && !sent.error.fields.message`. Check that each `name` matches the mutation's typed input. SpacePress sets the HTTP method and encoding for `<form action={sendContactMessage}>`.

## Test both outcomes

1. Run `sf check` and open `/contact` in a [preview](/channels).
2. Enter a name, a valid email address, and spaces for the message. Submit. The field error should appear and the other fields should keep their values. The mutation exits before creating a record.
3. Enter a message and submit again. Check the success message. Preview email stays in the preview. [Check storage and real email delivery](/guides/contact-form) separately.
4. Repeat with JavaScript disabled. The form posts and redirects back to the page. With JavaScript enabled, the form updates in place and disables submit buttons while the request runs.
