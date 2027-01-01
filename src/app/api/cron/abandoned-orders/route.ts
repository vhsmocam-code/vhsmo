import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { emailAssetBase, sendEmail } from "@/lib/email";
import { ABANDONED_SUBJECT, renderAbandonedEmail } from "@/lib/email/templates";
import { cleanEmail } from "@/lib/cod/core";
import { ORDERS_TABLE } from "@/lib/orders/table";

const REMIND_AFTER_MS = 20 * 60_000;
const REMIND_WITHIN_MS = 24 * 3_600_000;

export async function GET(request: NextRequest) {
  try {
    // Protect the endpoint
    const auth = request.headers.get("authorization");

    if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Old enough that the shopper isn't still paying, recent enough to matter.
    const minAge = new Date(Date.now() - REMIND_AFTER_MS).toISOString();
    const maxAge = new Date(Date.now() - REMIND_WITHIN_MS).toISOString();

    const { data: pending, error } = await supabase
      .from(ORDERS_TABLE)
      .select("id, email, customer_name")
      .eq("payment_status", "pending")
      .eq("payment_method", "prepaid") // COD orders are never "abandoned"
      .eq("abandoned_email_sent", false)
      .gte("created_at", maxAge)
      .lte("created_at", minAge);

    if (error) throw error;

    // Someone who retried and bought (online or COD) didn't abandon anything.
    let orders = pending ?? [];
    if (orders.length) {
      const { data: bought, error: boughtError } = await supabase
        .from(ORDERS_TABLE)
        .select("email")
        .in("payment_status", ["paid", "cod_confirmed"])
        .gte("created_at", maxAge);
      if (boughtError) throw boughtError;
      const buyers = new Set((bought ?? []).map((o) => cleanEmail(o.email)));
      orders = orders.filter((o) => !buyers.has(cleanEmail(o.email)));
    }

    if (!orders.length) {
      return NextResponse.json({
        success: true,
        message: "No abandoned orders.",
      });
    }

    // One email per customer
    const uniqueOrders = [
      ...new Map(orders.map((order) => [order.email, order])).values(),
    ];

    let emailsSent = 0;

    console.log(`Found ${orders.length} pending orders, ${uniqueOrders.length} unique customers.`);
    for (const order of uniqueOrders) {
      let claimed: string[] = [];
      try {
        // Mark ALL pending orders of this email BEFORE sending, so a failed
        // update can never turn into the same reminder every five minutes.
        const { data: rows, error: claimError } = await supabase
          .from(ORDERS_TABLE)
          .update({ abandoned_email_sent: true })
          .eq("email", order.email)
          .eq("payment_method", "prepaid")
          .eq("payment_status", "pending")
          .eq("abandoned_email_sent", false)
          .select("id");
        if (claimError) throw claimError;
        claimed = (rows ?? []).map((row) => row.id);
        if (!claimed.length) continue; // paid, or taken by another run

        const { html, text } = renderAbandonedEmail({
          name: order.customer_name,
          checkoutUrl: `${emailAssetBase()}/checkout`,
          assetBase: emailAssetBase(),
        });
        await sendEmail({
          to: order.email,
          subject: ABANDONED_SUBJECT,
          html,
          text,
          replyTo: "team@vhsmo.com",
          headers: {
            "List-Unsubscribe": "<mailto:team@vhsmo.com?subject=unsubscribe>",
          },
        });

        emailsSent++;
      } catch (err) {
        console.error(`Failed sending email to ${order.email}`, err);
        // Nothing went out: let the next run try again.
        if (claimed.length) {
          await supabase
            .from(ORDERS_TABLE)
            .update({ abandoned_email_sent: false })
            .in("id", claimed);
        }
      }
    }

    return NextResponse.json({
      success: true,
      totalPendingOrders: orders.length,
      uniqueCustomers: uniqueOrders.length,
      emailsSent,
    });
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      {
        success: false,
        error: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}
