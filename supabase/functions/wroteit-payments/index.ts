import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { handle } from "./payments.ts";

const key = Deno.env.get("WROTEIT_STRIPE_TEST_KEY") ?? "";
const signingSecret = Deno.env.get("WROTEIT_STRIPE_TEST_WEBHOOK") ?? "";
const stripe = key.startsWith("sk_test_") && signingSecret.startsWith("whsec_")
  ? new Stripe(key, {
    httpClient: Stripe.createFetchHttpClient(),
    maxNetworkRetries: 1,
  })
  : null;
const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  {
    auth: { persistSession: false, autoRefreshToken: false },
  },
);
const site =
  "https://wroteit-git-development-author-reader-experience-wroteit.vercel.app";
Deno.serve((req) =>
  handle(
    req,
    db,
    stripe,
    site,
    signingSecret,
  )
);
