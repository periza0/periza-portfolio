const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8" }
});

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");

  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return json({ error: "Invalid request origin." }, 403);
      }
    } catch {
      return json({ error: "Invalid request origin." }, 403);
    }
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }

  const email = String(payload?.email || "").trim();
  const message = String(payload?.message || "").trim();
  const website = String(payload?.website || "").trim();

  if (website) {
    return json({ ok: true });
  }

  if (!emailPattern.test(email) || email.length > 254) {
    return json({ error: "Please enter a valid email address." }, 400);
  }

  if (!message || message.length > 5_000) {
    return json({ error: "Please enter a message up to 5,000 characters." }, 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !from || !to) {
    console.error("Contact form email environment variables are not configured.");
    return json({ error: "The contact form is temporarily unavailable." }, 503);
  }

  try {
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: "New portfolio contact message",
        text: `From: ${email}\n\n${message}`
      })
    });

    if (!resendResponse.ok) {
      console.error("Resend rejected the contact message:", await resendResponse.text());
      return json({ error: "Unable to send your message. Please try again later." }, 502);
    }
  } catch (error) {
    console.error("Contact form delivery failed:", error);
    return json({ error: "Unable to send your message. Please try again later." }, 502);
  }

  return json({ ok: true });
}

export function GET() {
  return json({ error: "Method not allowed." }, 405);
}
