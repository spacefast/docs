---
title: Sign in and security
description: Sign in, secure your account, and connect the CLI.
sidebar:
  order: 3
  label: Your Spacefast account
---

To create a Spacefast account, you need an email address and the six-digit code sent to it. A password is optional, and you can add one later.

For company sign-in, see [team member SSO](/member-sign-in). To let visitors sign in to your application, see [app users](/users).

## Create an account

Type your email address on the sign-in page and press **Continue**. If the address has no account yet, Spacefast mails you a six-digit code. Enter the code to finish signing up.

There is no password signup. Add a password later from [**Account settings → Security**](https://my.spacefast.com/account/security).

Two other ways in create an account for you:

- A social provider. Spacefast supports WordPress.com, Google, and GitHub, and the sign-in page shows the ones that are turned on. The provider must have verified your email address. Otherwise Spacefast refuses the sign-in and tells you to verify it with the provider or use a mailed code instead.
- A team invitation link. The link already proves the inbox, so the accept page offers **Create account & join** with one optional **Name (optional)** field and no code to type.

## Sign in

Enter your email address and press **Continue**. Spacefast picks the right sign-in method for that account:

| What you see | When |
|---|---|
| **Six-digit code** field, buttons **Verify** and **Resend code** | The account has no password, or the address is new |
| **Password** field, button **Sign in** | The account has a password set |
| **WordPress.com** / **Google** / **GitHub** buttons under **or continue with** | Always, for the providers that are turned on |

The code is six digits and you get three tries. A fourth attempt stops working even with the correct code, so ask for a new one instead of guessing. Code sends are capped at five per ten minutes per address.

Forgot the password you set? Sign in with a mailed code. Codes keep working whether or not a password exists.

A secondary address on your account signs you in to that same account, and the code goes to the inbox you typed.

## Add a password

Go to [**Account settings → Security → Sign-in methods**](https://my.spacefast.com/account/security) and press **Set password**. Passwords are eight characters or more, and Spacefast rejects any password that appears in public breach lists.

The same section lists **Email code**, **Password**, and one row per social provider with **Connect** or **Disconnect**. You cannot remove your last way in. Try it and you get "That's your only way in. Set a password or connect another method first."

## Turn on two-factor

Two-factor lives at [**Account settings → Security → Two-factor authentication**](https://my.spacefast.com/account/security).

1. **Start enrollment**

    Press **Turn on two-factor**. The dialog asks for your password.

2. **Pair your authenticator app**

    Scan the QR code, or open **Can't scan?** and copy the setup key into the app by hand.

3. **Confirm the pairing**

    Type the six digits from the app into **Code from the app** and press **Verify and turn on**.

4. **Save your backup codes**

    Spacefast shows the backup codes once. Each one works once. Store them somewhere other than the phone running the authenticator app.

After that, signing in asks for a **Code** on a second screen. One field accepts three things: a code from your authenticator app, an emailed code (press **Send email code**), or a backup code. A checkbox reads **Remember this browser for 30 days** and is checked by default.

**Regenerate** on the **Backup codes** row mints a fresh set. The old codes stop working the moment the new ones exist.

> [!WARNING]
> **Lost your phone and your backup codes**
>
> There is no side door. Turn two-factor off, then set it up again for a fresh set. Turning it off needs a confirmation check first.

## Re-authentication for sensitive actions

Sensitive changes ask you to prove it's you again before they go through: setting or changing a password, connecting or disconnecting a provider, turning two-factor on or off, and adding, removing, or repointing account email addresses.

The screen is titled **Confirm it's you** and takes your password, an emailed code, or your authenticator code. One confirmation covers the next ten minutes, so several changes in a row ask only once. Signing in doesn't count as a confirmation.

## Sessions

A session lasts 30 days and refreshes every day you use it. You can keep up to five accounts signed in at once in the same browser and switch between them.

[**Account settings → Security → Sessions**](https://my.spacefast.com/account/security) lists every signed-in device with the browser, operating system, IP address, when it started, and when it expires. The one you are on is marked **This device**.

- **Revoke** on a row signs that browser out immediately.
- **Revoke other sessions** signs out everything except the device you are on.

Sessions are separate from agent access. To cut off an agent or a CLI, use [**Account settings → Connected apps**](https://my.spacefast.com/account/connected-apps). See [what agents are allowed to do](/agents/permissions).

## Log the CLI in

[`sf login`](/cli/reference/login#sf-login) does not store a browser session. It runs a browser approval flow and stores an API key scoped to what you approved.

1. **Run the command**

    Run [`sf login`](/cli/reference/login#sf-login). Add `--access read` if you want a credential that changes nothing.

2. **Take the code to the browser**

    The CLI prints an eight-character code and a link, and opens your browser when it can.

    ```text
    Complete device login in your browser.
    Code: ABCD-EFGH
    Link: https://my.spacefast.com/device?user_code=ABCD-EFGH
    ```

    On a machine with no browser, open the link from your phone or laptop instead. Dashes and letter case in the code are ignored.

3. **Approve it**

    The page says the client "is requesting access to your account". It shows the code to check against your terminal, the account you are signed in as (open the account menu and pick **Switch Account** if it is the wrong one), the **Client ID**, and the address the request was **Started from**. Under the requested access it says the access stays connected for 30 days, or until it goes 7 days unused.

    Pick the team reach under **Team Access**: **All teams** (including teams you join later), **Choose teams**, or **No team access** for sign-in only. Open **Customize Access** to untick anything you would rather not hand over. You can narrow the request, never widen it.

    Press **Allow**, or **Deny** to refuse it.

4. **Back in the terminal**

    The CLI picks the approval up within a few seconds and prints who you are and which teams the credential reaches. Run [`sf whoami`](/cli/reference/whoami#sf-whoami) any time to see it again.

About that credential:

| Fact | Value |
|---|---|
| Code lifetime | 30 minutes from `sf login` |
| Poll cadence | The CLI asks every 5 seconds until you approve |
| What the CLI receives | A one-time API key, not a session |
| Access lifetime | 30 days after approval |
| Idle lifetime | 7 days without use |
| Where it is stored | The macOS Keychain, or the Secret Service keyring on Linux when one is available. Otherwise `~/.spacefast/auth.json` with `0600` permissions |

Inside each team, the credential can't do more than your current role allows there. If your role changes, the new role applies from the credential's next request.

[`sf logout`](/cli/reference/logout#sf-logout) deletes the local login and revokes the key when the CLI minted it. To kill it from the browser instead, revoke the connection under [**Account settings → Connected apps**](https://my.spacefast.com/account/connected-apps). Requests made with an expired or revoked credential return `401` [`unauthorized`](/errors/unauthorized).

## Account settings

Every `/account` page opens as a dialog over the dashboard.

| Page | Path | What lives there |
|---|---|---|
| Profile | `/account/profile` | Name and photo from Gravatar, pending invitations, appearance, delete account |
| Emails | `/account/emails` | Verified addresses, add an address, make one primary, remove one |
| Security | `/account/security` | Sign-in methods, two-factor, sessions |
| Notifications | `/account/notifications` | System notifications, Invitations, Announcements, Tips and offers |
| Privacy | `/account/privacy` | Share usage information, do not sell or share my data, cookie preferences |
| Connected apps | `/account/connected-apps` | Every app, agent, and CLI acting as you, plus **Stop all agent access** |

Your primary address gets account mail, drives the Gravatar avatar, and is the address sign-in codes go to. Two-factor codes, password resets, and other security mail are never turned off by the notification switches.

## API reference

| Action | Endpoint |
|---|---|
| Read current account | [`GET /v1/me`](/api/reference/account/getme) |
| List sign-in methods | [`GET /v1/auth/methods`](/api/reference/account/listauthmethods) |
| Set or change password | [`POST /v1/auth/password`](/api/reference/account/setaccountpassword) |
| List account emails | [`GET /v1/auth/emails`](/api/reference/account/listaccountemails) |
| Add, verify, remove, or set primary email | [`POST /v1/auth/emails`](/api/reference/account/addaccountemail), [`/verify`](/api/reference/account/verifyaccountemail), [`/{emailId}/primary`](/api/reference/account/setprimaryaccountemail), [`DELETE /{emailId}`](/api/reference/account/deleteaccountemail) |
| Read or update email and privacy settings | [`GET /v1/me/settings`](/api/reference/account/getmysettings), [`PATCH /v1/me/settings`](/api/reference/account/updatemysettings) |
| Start device login | [`POST /v1/auth/device`](/api/reference/account/startdeviceauthorization) |
| Poll device login | [`POST /v1/auth/device/poll`](/api/reference/account/polldeviceauthorization) |
| List active credentials | [`GET /v1/me/credentials`](/api/reference/account/listcredentials) |
| Revoke a credential | [`DELETE /v1/me/credentials/{kind}/{credentialId}`](/api/reference/account/revokecredential) |
| List connected apps | [`GET /v1/me/grants`](/api/reference/account/listgrants) |
| Stop all agent access | [`DELETE /v1/me/grants`](/api/reference/account/revokeallgrants) |

API keys live on the team page, not under `/account`. See [API keys](/api-keys) and [API authentication](/api/authentication).
