import Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";

type Order = {
  id: string;
  buyer_id: string;
  author_id: string;
  account_id: string;
  session_id: string | null;
  chapter_id: string | null;
  story_id: string | null;
  cents: number;
  fee: number;
  state: string;
};
class Invalid extends Error {}
function check(value: unknown, message: string): asserts value {
  if (!value) throw new Invalid(message);
}
function uuid(value: unknown) {
  check(
    typeof value === "string" &&
      /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value),
    "Invalid identifier.",
  );
  return value;
}
function row<T>({ data, error }: { data: T; error: unknown }): T {
  if (error) throw new Error("Database operation failed.");
  return data;
}

async function reconcile(db: SupabaseClient, stripe: Stripe, order: Order) {
  if (!order.session_id || order.state === "reversed") return order.state;
  const session = await stripe.checkout.sessions.retrieve(order.session_id, {
    expand: ["payment_intent.latest_charge"],
  });
  check(
    !session.livemode && session.client_reference_id === order.id &&
      session.amount_total === order.cents && session.currency === "usd",
    "Checkout mismatch.",
  );
  let state = order.state;
  let intentId: string | undefined;
  if (session.status === "expired") state = "expired";
  else if (session.payment_status === "paid") {
    const intent = session.payment_intent;
    check(
      intent && typeof intent !== "string" && !intent.livemode &&
        intent.status === "succeeded" &&
        intent.amount_received === order.cents &&
        intent.currency === "usd" &&
        intent.application_fee_amount === order.fee &&
        intent.transfer_data?.destination === order.account_id &&
        intent.metadata.wroteit_order === order.id,
      "Payment mismatch.",
    );
    const charge = intent.latest_charge;
    check(
      charge && typeof charge !== "string" && charge.paid,
      "Unconfirmed payment.",
    );
    state = charge.amount_refunded > 0 || charge.disputed ? "reversed" : "paid";
    intentId = intent.id;
  }
  if (state !== order.state) {
    const updated = row(
      await db.from("connect_test_orders").update({
        state,
        intent_id: intentId,
      })
        .eq("id", order.id).eq("state", order.state).select("state")
        .maybeSingle(),
    );
    if (!updated) throw new Error("Concurrent change. Retry.");
  }
  return state;
}

async function webhook(
  req: Request,
  stripe: Stripe,
  db: SupabaseClient,
  secret: string,
) {
  check(secret.startsWith("whsec_"), "Webhook not configured.");
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      await req.text(),
      req.headers.get("stripe-signature") ?? "",
      secret,
      undefined,
      Stripe.createSubtleCryptoProvider(),
    );
  } catch {
    throw new Invalid("Invalid signature.");
  }
  check(!event.livemode, "Live events are disabled.");
  let lookup;
  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.expired" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    if (!event.data.object.metadata?.wroteit_order) return;
    lookup = db.from("connect_test_orders").select("*").eq(
      "session_id",
      event.data.object.id,
    );
  } else if (
    event.type === "charge.refunded" || event.type === "charge.dispute.created"
  ) {
    const intent = event.data.object.payment_intent;
    if (!intent || typeof intent !== "string") return;
    lookup = db.from("connect_test_orders").select("*").eq("intent_id", intent);
  } else return;
  const order = row(await lookup.maybeSingle());
  if (order) await reconcile(db, stripe, order);
  else if (event.type.startsWith("checkout.session.")) {
    throw new Error("Waiting for checkout record.");
  }
}

export async function handle(
  req: Request,
  db: SupabaseClient,
  stripe: Stripe | null,
  site: string,
  secret: string,
) {
  const headers = {
    "Access-Control-Allow-Origin": site,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers":
      "authorization, apikey, x-client-info, content-type",
    "Cache-Control": "no-store",
  };
  const send = (body: unknown, status = 200) =>
    Response.json(body, { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return send({ error: "POST required." }, 405);
  try {
    if (new URL(req.url).pathname.endsWith("/webhook")) {
      if (!stripe) return send({ error: "Test connection unavailable." }, 503);
      await webhook(req, stripe, db, secret);
      return send({ received: true });
    }
    const input = await req.json().catch(() => null);
    check(input && typeof input.action === "string", "Invalid request.");
    if (!stripe) {
      return input.action === "status"
        ? send({ configured: false })
        : send({ error: "Stripe test mode is not configured." }, 503);
    }
    const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/i)
      ?.[1];
    const user = token ? (await db.auth.getUser(token)).data.user : null;
    if (!user && input.action !== "status") {
      return send({ error: "Sign in to continue." }, 401);
    }
    const orders = () => db.from("connect_test_orders");
    if (input.action === "confirm" && user) {
      const order = row(
        await orders().select("*").eq("id", uuid(input.order)).eq(
          "buyer_id",
          user.id,
        ).maybeSingle(),
      );
      check(order, "Checkout not found.");
      return send({
        state: await reconcile(db, stripe, order),
        chapter: !!order.chapter_id,
      });
    }
    const storyId = input.storyId ? uuid(input.storyId) : null;
    const story = storyId
      ? row(
        await db.from("stories").select("author_id").eq("id", storyId)
          .maybeSingle(),
      )
      : null;
    if (storyId) check(story, "Story not found.");
    const authorId = story?.author_id ?? uuid(input.authorId ?? user?.id);
    const author = row(
      await db.from("profiles").select("id").eq("id", authorId).eq(
        "author_enabled",
        true,
      ).maybeSingle(),
    );
    check(author, "Author unavailable.");
    const owner = user?.id === authorId;
    const account = row(
      await db.from("connect_test_authors").select("account_id").eq(
        "author_id",
        authorId,
      ).maybeSingle(),
    );
    if (input.action === "connect") {
      check(owner, "Only the author can connect payouts.");
      let id = account?.account_id;
      if (!id) {
        const created = await stripe.accounts.create({
          type: "express",
          capabilities: { transfers: { requested: true } },
          metadata: { wroteit_author: authorId },
        }, { idempotencyKey: "test-author-" + authorId });
        id = created.id;
        row(
          await db.from("connect_test_authors").insert({
            author_id: authorId,
            account_id: id,
          }),
        );
      }
      const link = await stripe.accountLinks.create({
        account: id,
        type: "account_onboarding",
        return_url: site + "/dashboard",
        refresh_url: site + "/dashboard",
      });
      return send({ url: link.url });
    }
    const acct = account && user
      ? await stripe.accounts.retrieve(account.account_id)
      : null;
    const ready = !!acct && acct.capabilities?.transfers === "active" &&
      acct.payouts_enabled;
    const chapter = storyId
      ? row(
        await db.from("connect_test_chapters").select("*")
          .eq("story_id", storyId).eq("author_id", authorId).maybeSingle(),
      )
      : null;
    const previous = chapter && user && !owner
      ? row(
        await orders().select("*").eq("buyer_id", user.id)
          .eq("chapter_id", chapter.id).in("state", ["pending", "paid"])
          .maybeSingle(),
      )
      : null;
    if (input.action === "status") {
      const paid = previous && await reconcile(db, stripe, previous) === "paid";
      return send({
        configured: true,
        ready: user ? ready : Boolean(account),
        owner,
        signedIn: !!user,
        chapter: chapter
          ? {
            title: chapter.title,
            cents: chapter.cents,
            body: owner || paid ? chapter.body : null,
          }
          : null,
      });
    }
    if (input.action === "publish") {
      check(ready && owner && storyId && !chapter, "Test chapter unavailable.");
      check(
        typeof input.title === "string" && input.title.trim() &&
          input.title.length <= 120 &&
          typeof input.body === "string" && input.body.trim() &&
          input.body.length <= 50000 &&
          Number.isInteger(input.cents) && input.cents >= 100 &&
          input.cents <= 10000,
        "Check your title, text and price.",
      );
      row(
        await db.from("connect_test_chapters").insert({
          author_id: authorId,
          story_id: storyId,
          title: input.title.trim(),
          body: input.body.trim(),
          cents: input.cents,
        }),
      );
      return send({ published: true });
    }
    check(
      user && !owner && ready && acct,
      "This author cannot accept test payments yet.",
    );
    const unlock = input.action === "unlock";
    check(
      unlock
        ? chapter && input.cents === chapter.cents
        : input.action === "tip" && [200, 500, 1000].includes(input.cents),
      "Invalid selection.",
    );
    const requestId = uuid(input.requestId);
    let order: Order | null = unlock && previous ? previous : row(
      await orders().select("*")
        .eq("buyer_id", user.id).eq("request_id", requestId).maybeSingle(),
    );
    if (order?.session_id && await reconcile(db, stripe, order) === "expired") {
      order = null;
    }
    if (!order) {
      order = row(
        await orders().insert({
          buyer_id: user.id,
          author_id: authorId,
          account_id: acct.id,
          request_id: requestId,
          chapter_id: unlock ? chapter.id : null,
          story_id: storyId,
          cents: unlock ? chapter.cents : input.cents,
        })
          .select("*").single(),
      );
    }
    check(
      order && order.state === "pending" && order.account_id === acct.id &&
        order.story_id === storyId &&
        order.cents === input.cents &&
        order.chapter_id === (unlock ? chapter.id : null),
      "Check your previous payment first.",
    );
    const back = site +
      (storyId ? "/story/" + storyId : "/profile/" + authorId);
    const metadata = { wroteit_order: order.id };
    const session = order.session_id
      ? await stripe.checkout.sessions.retrieve(order.session_id)
      : await stripe.checkout.sessions.create({
        mode: "payment",
        allowed_payment_method_types: ["card"],
        client_reference_id: order.id,
        metadata,
        line_items: [{
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: order.cents,
            product_data: {
              name: unlock ? "Wroteit test chapter" : "Wroteit test tip",
            },
          },
        }],
        payment_intent_data: {
          application_fee_amount: order.fee,
          transfer_data: { destination: acct.id },
          metadata,
        },
        success_url: back + "?order=" + order.id,
        cancel_url: back + "?cancelled=1",
      }, { idempotencyKey: "test-checkout-" + order.id });
    check(
      !session.livemode && session.status === "open" && session.url,
      "Refresh the page to check payment status.",
    );
    if (!order.session_id) {
      row(
        await orders().update({ session_id: session.id }).eq("id", order.id)
          .select("id").single(),
      );
    }
    return send({ url: session.url });
  } catch (e) {
    if (e instanceof Invalid) return send({ error: e.message }, 400);
    console.error("Test payment failed", e instanceof Error ? e.name : "Error");
    return send({
      error: "Unable to confirm this request. Refresh before retrying.",
    }, 502);
  }
}
