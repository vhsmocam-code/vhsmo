import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { emailAssetBase, sendEmail } from "@/lib/email";
import { ABANDONED_SUBJECT, renderAbandonedEmail } from "@/lib/email/templates";
import { ORDERS_TABLE } from "@/lib/orders/table";

export async function GET(request: NextRequest) {
  try {
    // Protect the endpoint
    const auth = request.headers.get("authorization");

    if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Orders older than 20 minutes
   const twentyMinutesAgo = new Date(Date.now() - 20 * 60 * 1000).toISOString();
const now = new Date().toISOString();


const { data: orders, error } = await supabase
  .from(ORDERS_TABLE)
  .select("*")
  .eq("payment_status", "pending")
  .eq("payment_method", "prepaid") // COD orders are never "abandoned"
  .eq("abandoned_email_sent", false)
  .gte("created_at", twentyMinutesAgo)
  .lte("created_at", now);



    if (error) throw error;

    if (!orders?.length) {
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
      try {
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

        // Mark ALL pending orders of this email as emailed
        await supabase
          .from(ORDERS_TABLE)
          .update({
            abandoned_email_sent: true,
          })
          .eq("email", order.email)
          .eq("payment_method", "prepaid")
          .eq("payment_status", "pending");

        emailsSent++;
      } catch (err) {
        console.error(`Failed sending email to ${order.email}`, err);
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
