---
title: Receive events with webhooks
description: Subscribe to version events, check a delivery, and retry a failed notification without repeating the work.
sidebar:
  order: 4
  label: Receive webhooks
---

Use a webhook to notify another service when a version becomes ready or a build fails. A ready version can still be a preview. Check [promotion status](/channels) before telling anyone a release is live.

## Subscribe to version events

You need a [team owner or admin](/teams#roles) and a public HTTPS receiver you control. The receiver must accept a direct `POST` without a redirect.

1. In the team sidebar, open [**Webhooks**](https://my.spacefast.com/?to=/:team/webhooks) and select **Add webhook**.
2. Set **Endpoint URL** to your receiver. Under **Events**, use **Choose events** and select `version.ready` and `version.failed`.
3. Save the signing secret when you create the endpoint. Keep it on your server. Later API reads only return a preview of the secret.
4. [Verify the signature](/api/webhooks#verify-the-signature) against the original request body before processing an event. Check that your receiver is ready, then enable deliveries.

## Verify the first delivery

Publish a changed file to a [preview](/channels) in a test Space. Open **Deliveries** for the endpoint and find the `version.ready` event. Match its `event.spaceId` and `event.details.versionId` to your publish receipt.

Have the receiver save the event for processing and return a `2xx` response within 10 seconds. Use `spacefast-event-id` to avoid processing the same event twice. Use `spacefast-delivery-id` to look up the delivery.

## Recover a failed notification

Check the last response status and diagnostics in **Deliveries**. Fix the receiver before requesting another attempt. If Spacefast has scheduled a retry, wait for that attempt. For an exhausted delivery, [queue a redelivery](/api/webhooks#inspect-and-redeliver).

Confirm that the new attempt succeeds and the receiver records one notification for the event. Delivery order can vary. See the [webhook reference](/api/webhooks) for event filters, retry limits, and key rotation.
