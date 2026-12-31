import { SendEmailCommand } from "@aws-sdk/client-sesv2";
import { ses } from "./email/ses";

/** Site origin that serves the email images in public/email/ (emails need full links). */
export function emailAssetBase(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.vhsmo.com").replace(/\/+$/, "");
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  from = "VHSMO <team@vhsmo.com>",
  headers,
  replyTo,
}: {
  to: string;
  subject: string;
  html: string;
  /** Plain-text alternative, sent alongside the HTML. */
  text?: string;
  /** Sender; defaults to the team address. OTP emails use no-reply@. */
  from?: string;
  /** Extra message headers, e.g. List-Unsubscribe on marketing-style mail. */
  headers?: Record<string, string>;
  /** Where replies go; defaults to the sender. */
  replyTo?: string;
}) {
  try {
    const command = new SendEmailCommand({
      FromEmailAddress: from,
      ...(replyTo ? { ReplyToAddresses: [replyTo] } : {}),
      Destination: {
        ToAddresses: [to],
      },
      Content: {
        Simple: {
          ...(headers
            ? { Headers: Object.entries(headers).map(([Name, Value]) => ({ Name, Value })) }
            : {}),
          Subject: {
            Data: subject,
          },
          Body: {
            Html: {
              Data: html,
            },
            ...(text ? { Text: { Data: text } } : {}),
          },
        },
      },
    });

    const response = await ses.send(command);

    console.log("Success:", response.MessageId);

    return response;
  } catch (err) {
    console.error("SES Error:", err);
    throw err;
  }
}
