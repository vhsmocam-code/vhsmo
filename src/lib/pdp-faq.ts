import { faq } from "@/lib/landing";
import { COD_FEE_DISPLAY as COD_FEE } from "@/lib/cod/fee";
import { DELIVERY_NOTE, DISPATCH_ETA } from "@/lib/shipping";

/** The product page's FAQ: whether it works alone, then the buying questions (shipping, payment,
 *  warranty), then the homepage's product questions. Answers only restate
 *  lib/shipping.ts and the legal policies. */
const buying = [
  {
    q: "Do I need my phone or internet to use it?",
    a: "No. VHSMO takes photos on its own and shoots 1,000+ of them on a full charge. You only need your phone to see them: the camera hosts its own Wi-Fi and sends them straight over, no internet needed. Posting them or sending them to friends uses your internet as usual.",
  },
  {
    q: "Is Cash On Delivery available?",
    a: `Yes. Pick Cash on Delivery at checkout and confirm with a one-time code sent to your email. COD orders carry a flat ₹${COD_FEE} fee; prepaid orders (UPI, cards, net banking via Razorpay) don't.`,
  },
  {
    q: "How soon will my VHSMO arrive?",
    a: `Shipping is free across India. Orders ship within ${DISPATCH_ETA}, with delivery taking ${DELIVERY_NOTE}. You'll get tracking by email, and you can check it any time on the Track Order page.`,
  },
  {
    q: "What if it arrives damaged or stops working?",
    a: "If your camera arrives damaged, dead on arrival or with a manufacturing defect, email team@vhsmo.com with your order number and a photo or video - we'll repair or replace it at no cost.\n\nEvery VHSMO also has a one-year limited warranty from delivery covering manufacturing defects and hardware faults under normal use.",
  },
  {
    q: "Can I return it if I change my mind?",
    a: "We don't accept change-of-mind or colour-preference returns, and orders can't be cancelled once placed - so pick your finish carefully. Damaged, defective or incorrect orders are always replaced or refunded.",
  },
  {
    q: "Does the app work on iPhone and Android?",
    a: "Yes - the VHSMO app is on the App Store and Google Play. Transfers happen over the camera's own direct Wi-Fi, so you don't need internet or a cloud account.",
  },
];

const skip = new Set(["How soon will my VHSMO ship?", "Do I need my phone to use a VHSMO?"]);

/** Same question as the homepage's, but this page also shows the two filters. */
const here: Record<string, string> = {
  "What makes VHSMO different from other cameras?":
    "VHSMO gives you the look of a real 2000s digicam without the usual hassle. Pocket-sized and ready when the moment starts. No screen pulling you away. No menus. Two filters, VHSMO Classic and B&W, that you switch in real time from the app. Then your photos transfer to your phone in seconds, locally and cloud-free.",
};

export const pdpFaq = [
  ...buying,
  ...faq.items.filter((i) => !skip.has(i.q)).map((i) => ({ ...i, a: here[i.q] ?? i.a })),
];
