---
title: Require company sign-in for team members
description: Check who can still reach an Enterprise team before requiring SSO.
sidebar:
  order: 4
  label: Team sign-in
---

Member single sign-on (SSO) controls how teammates sign in to Spacefast. Use [visitor SSO](/sso) for a private Space and [app users](/users) for accounts inside an application.

A root team owner manages member sign-in in the dashboard. Work with your identity provider administrator. Check [Enterprise availability](/pricing) and [set up your own two-factor authentication](/authentication) before enforcement.

## Connect the identity provider

1. Choose OpenID Connect (OIDC) or SAML. Save the setup with sign-in off to get the return address. For SAML, this address is both the assertion consumer service URL and Spacefast's entity ID.
2. Allow the return address at your provider. Enter the OIDC issuer, client ID, and secret, or the SAML entity ID, sign-on URL, and signing certificates. [Check the saved configuration](/api/reference/teams/getteammembersignin).
3. [Add the team's email domain](/api/reference/teams/addteammembersignindomain). Publish the returned TXT record at the DNS provider. [Verify the pending domain](/api/reference/teams/verifyteammembersignindomain) once public DNS serves the record.
4. [Test the provider](/api/reference/teams/startteammembersignintest) in the same browser. A successful test confirms the connection. You still need a signed-in session through that provider to require SSO.

## Check for blocked members

An owner or admin can [list affected members](/api/reference/teams/listteammembersigninblocked) across the root team and its subteams. Look at each person's primary email address.

For example, if you verified `example.com` and a teammate's primary address ends in `example.org`, requiring SSO can block that teammate. They can make a verified `example.com` address primary. If your organization controls both domains, you can verify the second domain too.

## Require SSO

Turn on member sign-in. Sign in through the configured provider and check that you can open the team. Resolve blocked accounts before enabling **Require SSO**. Confirm that a member can still open the intended team and subteams. See [member sign-in requirements](/api/reference/teams/enableteammembersignin).

Turning member sign-in off ends the setup's SSO sessions and keeps the configuration. Removing the setup also changes the return address the next time you configure it.
