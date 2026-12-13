---
title: Open an app in Expo Go
description: Build and check an iPhone or Android companion.
sidebar:
  order: 2
  label: Build a mobile companion
---

Put a [personal task list](/guides/recipes/spacepress-app) on a phone. The React Native screens use the same [app users](/users) and tasks as the website. Spacefast manages the SpacePress backend for both. The QR code opens the app in **Expo Go**. This workflow doesn't produce an App Store or Google Play release.

**Private beta.** Use a team with **Mobile Apps** enabled in [Labs](/labs). Start in the linked project for a published test Space. Check your [access rules](/protect-pages) before connecting the app.

**Prepare a task list for Expo Go.**

> In a local copy of the Field School test project, use the Spacefast mobile starter for iOS and Android. Reuse the generated sign-in flow and show the signed-in student’s open tasks. Keep the owner filter. Build locally and show me how to check isolation with two test accounts. Stop before publishing or changing access.

## Prepare a first build

```bash
sf mobile init --name "Field School" --platforms ios,android
```

Read `mobile/README.md` for the libraries available in the runtime. In `mobile/`, change a visible screen heading to **Field School**. Keep the generated `spacefast.js` module for sign-in and data calls. The phone downloads the screens, so never put credentials in them.

```bash
sf check
sf mobile build --json
```

Check the receipt for the opening URL and QR code. The build creates `public/mobile/` and updates `public/_headers`. If a screen imports an unavailable package, fix the file and line in the error. Make changes in `mobile/`. The next build replaces the generated files.

## Read the signed-in student's tasks

Use the `tasks` table and owner filter from the task app. On the live **test** Space, create an open task called **Pack a tripod**. Tasks created in a preview stay in its separate database.

In `mobile/App.js`, insert this component above `Home`. The starter already imports `useEffect`, `useState`, `Text`, `space`, and `useTheme`. Load the first few tasks when the screen opens.

```jsx
function OpenTasks() {
  const theme = useTheme();
  const [message, setMessage] = useState("Loading tasks…");
  useEffect(() => {
    let active = true;
    async function readTasks() {
      try {
        const { rows } = await space.list("tasks", {
          where: { done: false },
          limit: 5
        });
        if (active) setMessage(rows.map(row => row.title).join("\n") || "No open tasks");
      } catch {
        if (active) setMessage("Could not load tasks.");
      }
    }
    readTasks();
    return () => { active = false; };
  }, []);
  return <Text style={{ color: theme.text }}>{message}</Text>;
}
```

Add `<OpenTasks />` just below the signed-in message inside `Home`. Keep the sign-out control. Run `sf mobile build --json` again before publishing.

## Check what a phone can load

Publish the bundle to the linked test Space. Check each platform you built.

```bash
sf publish --json
sf share check --as public --path /mobile/ios.json
sf share check --as public --path /mobile/android.json
```

Expo Go must download the app before sign-in. If access is denied, review the screens with the Space owner. With their approval, [grant public viewer access](/share) only to `/mobile/**` on the live version. Repeat the checks. The backend still needs its own permissions on every table and action.

## Open the app twice

1. Visit `/mobile/` on the published Space from a computer. Scan the code with the phone's camera. Follow the install prompt if you need Expo Go.
2. Check for **Field School**. Sign in through the phone's browser and return to the app.
3. For a task list, sign in with the account you used on the web. Confirm the same tasks appear. Switch to a second test account and verify that the first account's tasks disappear.

After changing a screen, rebuild and publish again. If the old heading persists, check the version on the live channel and reopen the QR link.

Using an agent without a local project? [Create the mobile app](/api/reference/spaces/createspacemobileapp) and [bundle its source](/api/reference/spaces/createspacemobilebundle). Verify the returned commit is live before sharing `open.url` and `open.qr`.
