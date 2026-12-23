function equal(actual: unknown, expected: unknown, context = "") {
  if (!Object.is(actual, expected)) {
    throw new Error(`Expected ${expected}, received ${actual}. ${context}`);
  }
}
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import { handle } from "./payments.ts";

// Both transports are in-memory. No provider key, database or network is used.
Deno.test("test checkout authorisation, settlement and reversal", async () => {
  const author = crypto.randomUUID(),
    reader = crypto.randomUUID(),
    story = crypto.randomUUID();
  const site = "https://example.test";
  const secret = "whsec_" + crypto.randomUUID();
  type Row = Record<string, unknown>;
  const tables: Record<string, Row[]> = {
    stories: [{ id: story, author_id: author }],
    profiles: [{ id: author, author_enabled: true }],
    connect_test_chapters: [],
    connect_test_orders: [],
    connect_test_authors: [],
  };
  let caller = author;
  const db = createClient("https://example.test", "local", {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (input, init) => {
        const r = new Request(input, init);
        const u = new URL(r.url);
        if (u.pathname === "/auth/v1/user") {
          return Response.json({ id: caller });
        }
        const table = tables[u.pathname.split("/").pop()!];
        let rows = table.filter((row) =>
          [...u.searchParams].every(([k, v]) =>
            k === "select" ||
            (v.startsWith("in.")
              ? v.slice(4, -1).split(",").includes(String(row[k]))
              : String(row[k]) === v.slice(3))
          )
        );
        if (r.method === "POST") {
          const values = await r.json();
          const obj = {
            ...values,
            id: crypto.randomUUID(),
            state: "pending",
            fee: Math.round(values.cents / 10),
          };
          table.push(obj);
          rows = [obj];
        }
        if (r.method === "PATCH") {
          const values = await r.json();
          for (const row of rows) Object.assign(row, values);
        }
        return Response.json(
          r.headers.get("accept")?.includes("object") ? rows[0] ?? null : rows,
        );
      },
    },
  });
  const stripe = new Stripe("local", { maxNetworkRetries: 0 });
  let session: Row = {};
  const account = {
    id: "acct_sample",
    payouts_enabled: true,
    capabilities: { transfers: "active" },
  };
  let checkoutCount = 0;
  Object.assign(stripe.accounts, {
    create: () => account,
    retrieve: () => account,
  });
  Object.assign(stripe.accountLinks, {
    create: () => ({ url: "https://connect.stripe.com/test" }),
  });
  Object.assign(stripe.checkout.sessions, {
    create: (params: Stripe.Checkout.SessionCreateParams) => {
      checkoutCount++;
      const amount = params.line_items![0].price_data!.unit_amount;
      const charge = params.payment_intent_data!;
      equal(charge.transfer_data!.destination, account.id);
      equal(charge.application_fee_amount, Math.round(amount! / 10));
      session = {
        id: "cs_test_" + checkoutCount,
        amount_total: amount,
        metadata: params.metadata,
        client_reference_id: params.client_reference_id,
        status: "open",
        currency: "usd",
        payment_status: "unpaid",
        livemode: false,
        url: "https://checkout.stripe.com/test",
      };
      return session;
    },
    retrieve: () => session,
  });
  const call = async (body: Row, expected = 200, auth = true) => {
    const response = await handle(
      new Request(site, {
        method: "POST",
        headers: auth ? { authorization: "Bearer sample" } : {},
        body: JSON.stringify({
          storyId: story,
          requestId: crypto.randomUUID(),
          ...body,
        }),
      }),
      db,
      stripe,
      site,
      secret,
    );
    const data = await response.json();
    equal(response.status, expected, JSON.stringify(data));
    return data;
  };
  await call({ action: "connect" }, 401, false);
  await call({ action: "connect" });
  await call({
    action: "publish",
    cents: 505,
    title: "Sample",
    body: "Test only",
  });
  await call({ action: "tip", cents: 500 }, 400);
  caller = reader;
  await call({ action: "connect" }, 400);
  await call({ action: "unlock", cents: 200 }, 400);
  await call({ action: "tip", cents: 201 }, 400);
  await call({ action: "tip", cents: 500 });
  equal((await call({ action: "status" })).chapter.body, null);
  await call({ action: "unlock", cents: 505 });
  await call({ action: "unlock", cents: 505 });
  equal(checkoutCount, 2);
  const order = session.client_reference_id;
  equal((await call({ action: "confirm", order })).state, "pending");
  caller = author;
  await call({ action: "confirm", order }, 400);
  caller = reader;
  const charge = { paid: true, amount_refunded: 0, disputed: false };
  const intent = {
    id: "pi_test",
    status: "succeeded",
    livemode: false,
    amount_received: 505,
    currency: "usd",
    metadata: session.metadata,
    application_fee_amount: 51,
    transfer_data: { destination: "wrong" },
    latest_charge: charge,
  };
  Object.assign(session, {
    payment_intent: intent,
    payment_status: "paid",
    status: "complete",
  });
  await call({ action: "confirm", order }, 400);
  intent.transfer_data.destination = account.id;
  const webhook = async (valid = true, live = false) => {
    const payload = JSON.stringify({
      type: "checkout.session.completed",
      livemode: live,
      data: { object: session },
    });
    const signature = valid
      ? await stripe.webhooks.generateTestHeaderStringAsync({ payload, secret })
      : "invalid";
    return (await handle(
      new Request(site + "/webhook", {
        method: "POST",
        body: payload,
        headers: { "stripe-signature": signature },
      }),
      db,
      stripe,
      site,
      secret,
    )).status;
  };
  equal(await webhook(false), 400);
  equal(await webhook(true, true), 400);
  equal(await webhook(), 200);
  equal(await webhook(), 200);
  equal(
    tables.connect_test_orders.filter((r) => r.state === "paid").length,
    1,
  );
  equal((await call({ action: "status" })).chapter.body, "Test only");
  equal(
    (await call({ action: "status" }, 200, false)).chapter.body,
    null,
  );
  charge.amount_refunded = 505;
  equal((await call({ action: "status" })).chapter.body, null);
  equal(tables.connect_test_orders[1].state, "reversed");
});
