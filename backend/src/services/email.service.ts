import { getEmailEnvironmentValue } from "../config/email-runtime";

interface BookingEmailDetails {
  id: number;
  customer_name: string;
  phone: string;
  email: string | null;
  service_id: number;
  event_date: string | Date;
  location: string;
  notes: string | null;
}

interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  reply_to?: string;
}

function getRequiredEmailSetting(
  name: "RESEND_API_KEY" | "RESEND_FROM_EMAIL"
): string {
  const value = getEmailEnvironmentValue(name)?.trim();
  if (!value) {
    throw new Error(`${name} must be configured to send booking emails`);
  }

  return value;
}

async function sendEmail(message: EmailMessage): Promise<void> {
  const apiKey = getRequiredEmailSetting("RESEND_API_KEY");
  const from = getRequiredEmailSetting("RESEND_FROM_EMAIL");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [message.to],
      subject: message.subject,
      text: message.text,
      reply_to: message.reply_to,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend rejected an email with HTTP ${response.status}`);
  }
}

function createBookingMessages(
  booking: BookingEmailDetails
): {
  messages: Array<{ audience: "admin" | "customer"; message: EmailMessage }>;
  failures: string[];
} {
  const eventDate = String(booking.event_date).slice(0, 10);
  const customerEmail = booking.email?.trim();
  const adminEmail = getEmailEnvironmentValue("ADMIN_NOTIFICATION_EMAIL")?.trim();

  const adminText = [
    "A new booking request was submitted.",
    "",
    `Booking ID: ${booking.id}`,
    `Customer: ${booking.customer_name}`,
    `Phone: ${booking.phone}`,
    `Email: ${customerEmail || "Not provided"}`,
    `Service ID: ${booking.service_id}`,
    `Event date: ${eventDate}`,
    `Location: ${booking.location}`,
    `Notes: ${booking.notes || "None"}`,
  ].join("\n");

  const messages: Array<{
    audience: "admin" | "customer";
    message: EmailMessage;
  }> = [];
  const failures: string[] = [];

  if (adminEmail) {
    messages.push({
      audience: "admin",
      message: {
        to: adminEmail,
        subject: `New booking request #${booking.id}`,
        text: adminText,
        ...(customerEmail ? { reply_to: customerEmail } : {}),
      },
    });
  } else {
    failures.push(
      "admin notification failed: ADMIN_NOTIFICATION_EMAIL must be configured"
    );
  }

  if (customerEmail) {
    messages.push({
      audience: "customer",
      message: {
        to: customerEmail,
        subject: "We received your booking request",
        text: [
          `Hello ${booking.customer_name},`,
          "",
          `We received your booking request #${booking.id}.`,
          `Service ID: ${booking.service_id}`,
          `Event date: ${eventDate}`,
          `Location: ${booking.location}`,
          "",
          "This is a request, not a confirmed booking. Our team will contact you soon.",
          "",
          "Inshongore Decor",
        ].join("\n"),
      },
    });
  }

  return { messages, failures };
}

export async function sendBookingNotifications(
  booking: BookingEmailDetails
): Promise<string[]> {
  const { messages, failures } = createBookingMessages(booking);
  const results = await Promise.allSettled(
    messages.map(({ message }) => sendEmail(message))
  );

  const deliveryFailures = results.flatMap((result, index) => {
    if (result.status === "fulfilled") return [];

    const reason = result.reason;
    const details =
      reason instanceof Error ? reason.message : "Unknown email delivery error";
    return [`${messages[index].audience} notification failed: ${details}`];
  });

  return [...failures, ...deliveryFailures];
}
