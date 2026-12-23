# Wroteit payments · test mode only

The [development preview](https://wroteit-git-development-author-reader-experience-wroteit.vercel.app) uses a Supabase Edge Function for Stripe Connect and hosted Checkout. Real charges and bank transfers are disabled. Use test information only. Wroteit does not collect card or bank numbers.

## Connect a Stripe sandbox

1. Sign in to the [Stripe Dashboard](https://dashboard.stripe.com/) as the platform owner. Select a sandbox with Connect enabled. Keep the API key and webhook destination in the same sandbox.
2. Add a webhook destination for events on the platform account. Use the following URL.

   `https://mqysjokdnhyfxlnvuolr.supabase.co/functions/v1/wroteit-payments/webhook`

   Subscribe to `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded`, `charge.refunded` and `charge.dispute.created`.
3. Save these two values in [Wroteit’s Supabase Edge Function secrets](https://supabase.com/dashboard/project/mqysjokdnhyfxlnvuolr/functions/secrets).

   | Secret name | Value |
   | --- | --- |
   | `WROTEIT_STRIPE_TEST_KEY` | Sandbox secret key beginning with `sk_test_` |
   | `WROTEIT_STRIPE_TEST_WEBHOOK` | Signing secret beginning with `whsec_` from this specific destination |

   Never put either value in chat, Git, logs, screenshots or a public environment variable. Both secrets are required. A live key disables this integration. Remove the test key to pause it.
4. Open the preview as an author. Choose **Connect test payouts** on the dashboard. Complete hosted Express onboarding in Stripe using test data. Return to the dashboard and check for **Test payouts are connected**. If an onboarding link expires, request a new one there.
5. In the story studio, publish a sample chapter using test text. The sandbox allows one sample per story, priced from $1 to $100 USD. It is separate from the live chapter list. Use a different signed-in reader to open that story and test Checkout. Tips of $2, $5 and $10 are optional and never grant reading access.

## Acceptance checks

- Use [Stripe test payment methods](https://docs.stripe.com/testing) for success, decline and authentication. Check cancellation and refreshing the confirmation page.
- Verify that the platform receives a $0.50 application fee on a $5 payment and that the author receives $4.50 before applicable fees and taxes. The platform fee rounds to the nearest cent with half cents rounded up. Check the destination, transfer and processing fees separately in Stripe.
- Confirm the webhook receives a 200 response. Replay the completion event and check that only one order is paid. The server retrieves the session directly from Stripe before confirming the amount, currency, author destination, fee and buyer’s order.
- Confirm a test tip never unlocks a chapter. Verify a second reader cannot see purchased text. Issue a test refund and verify access is withdrawn. A refund or dispute blocks access to the test chapter. No test order grants a live entitlement.
- To run the offline handler tests, enter `supabase/functions/wroteit-payments` and run `deno test --allow-env payments_test.ts`. This uses simulated provider and database responses. The test does not need credentials or permission to make network calls.

## Before a future live release

Confirm the business country, supported author locations, currency, tax responsibilities, refund and dispute handling, and payout terms. Complete business and bank verification directly with Stripe. Use a separately approved production deployment with its own secrets, webhook, account mapping and live order records. Keep test accounts and test grants isolated. Connect each live author through Stripe and verify payout readiness. Reconcile transfers and reversals, connect successful purchases to the production entitlement service, and review access controls before authorizing real payments. Swapping a test key for a live one cannot enable real money here.

[Connect destination charges](https://docs.stripe.com/connect/destination-charges) · [Checkout fulfillment](https://docs.stripe.com/checkout/fulfillment) · [Webhook setup](https://docs.stripe.com/webhooks)
