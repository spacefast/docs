---
title: Stream an AI response
description: Send a prompt from HTML to a Worker and display the reply as it arrives.
sidebar:
  order: 5
---

Add a writing exercise to a private workshop site. The browser sends a prompt to `/api/chat`. A [Worker](/functions) calls the model with a server-side key and streams plain text back. You can keep the site static.

Start with a new, private test Space linked to this project. A successful model request can incur provider charges. Check who can open the endpoint before setting a key. Keep it private until you have a plan for authorization and spending limits.

**Try the writing exercise without spending API credits.**

> Use the Spacefast AI route starter to add a writing exercise to this private HTML site. Check for an existing `/api/chat` route first. Keep the key on the server. Test the page locally with a simulated stream that splits a word across chunks, then with an interrupted response. Leave keys unset and skip paid requests and publishing.

## Add the route

Run the dry run in your project folder. If `functions/api/chat.ts` exists, compare the starter in a separate folder before changing your route.

```bash
sf add ai-route --dry-run
sf add ai-route
npm install ai @ai-sdk/openai
sf check
```

Open `functions/api/chat.ts`. Look for the provider, model, and `prompt` field. The starter handles `POST` and returns a text stream. You can change the model to one your provider project supports.

## Read the stream in the browser

Save this as `exercise.html` beside your home page. The button starts one request. The decoder preserves characters even if a chunk ends in the middle of a word or emoji.

```html exercise.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Writing exercise</title>
<button id="start">Get an exercise</button>
<pre id="answer"></pre>
<script type="module">
  const button = document.querySelector("#start");
  const output = document.querySelector("#answer");
  button.onclick = async () => {
    button.disabled = true;
    output.textContent = "Waiting…";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "Give me three writing exercises about light." })
      });
      if (!response.ok || !response.body) throw new Error();
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      output.textContent = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        output.textContent += value;
      }
      if (!output.textContent) output.textContent = "No text returned.";
    } catch {
      output.textContent = "Request failed. Check the Worker logs.";
    } finally {
      button.disabled = false;
    }
  };
</script>
</html>
```

## Try a private preview

Confirm that you control the live code on the private test Space. On a Space with a live version, `sf env set` queues a new version with the key. It replaces the live version when ready. The preview command below doesn't limit the key to the preview.

Set `OPENAI_API_KEY` as a write-only [Space variable](/environment-variables). If the key is already in your shell environment, the following command passes it through standard input. Replace `YOUR_TEST_SPACE` with the test Space ID or slug.

```bash
printf %s "$OPENAI_API_KEY" | sf env set OPENAI_API_KEY --secret --value-from-stdin --space YOUR_TEST_SPACE
sf publish --target preview --space YOUR_TEST_SPACE
```

Open `/exercise.html` on the preview and select **Get an exercise**. Watch the Network panel for `POST /api/chat`. For a long answer, the first text should appear while the request is still open. Short replies can arrive together.

If the starter returns `500` for a missing key, check the variable on that Space. With the key configured, a request with an empty prompt should return `400`. For interrupted or empty streams, check [Worker logs](/logs) and the model's availability. Keep provider keys out of browser code and screenshots.
