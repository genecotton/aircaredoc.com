const sender = "requests@aircaredoc.com";
const maxBodyBytes = 24_000;
const services = new Set([
  "AC diagnosis and repair",
  "Heating and heat pumps",
  "Seasonal tune-up",
  "Repair or replacement guidance",
  "Not sure yet",
]);

function respond(message, status) {
  return Response.json({ message }, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return respond("Please submit your request from the Air Care Doc website.", 403);
  }

  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/x-www-form-urlencoded") {
    return respond("Please submit the service request form.", 415);
  }

  if (Number(request.headers.get("Content-Length")) > maxBodyBytes) {
    return respond("Your request is too long. Please shorten the description.", 413);
  }

  const body = await request.text();
  if (body.length > maxBodyBytes) {
    return respond("Your request is too long. Please shorten the description.", 413);
  }

  const fields = new URLSearchParams(body);
  const name = fields.get("name")?.trim();
  const email = fields.get("email")?.trim();
  const phone = fields.get("phone")?.trim() ?? "";
  const zip = fields.get("zip")?.trim();
  const service = fields.get("service");
  const details = fields.get("details")?.trim();

  if (!name || name.length > 90 || !email || email.length > 150 ||
      !/^[^\s@<>;,]+@[^\s@<>;,]+\.[^\s@<>;,]+$/.test(email) ||
      phone.length > 40 || !/^\d{5}$/.test(zip ?? "") ||
      !services.has(service) || !details || details.length > 1500) {
    return respond("Check your contact details, ZIP code, service, and description.", 400);
  }

  if (fields.get("website")) {
    return respond("Thanks. Your request was sent to Air Care Doc.", 200);
  }

  const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_EMAIL_TOKEN, SERVICE_REQUEST_TO } = env;
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_EMAIL_TOKEN || !SERVICE_REQUEST_TO) {
    return respond("Online requests are temporarily unavailable. Please try again later.", 503);
  }

  const recipient = SERVICE_REQUEST_TO.trim();
  const message = [
    "New Air Care Doc service request",
    "",
    "Name: " + name,
    "Email: " + email,
    "Phone: " + (phone || "Not provided"),
    "Service ZIP code: " + zip,
    "Service: " + service,
    "",
    details,
  ].join("\n");

  try {
    const response = await fetch(
      "https://api.cloudflare.com/client/v4/accounts/" + encodeURIComponent(CLOUDFLARE_ACCOUNT_ID) + "/email/sending/send",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + CLOUDFLARE_EMAIL_TOKEN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: sender,
          to: recipient,
          reply_to: email,
          subject: "New Air Care Doc service request",
          text: message,
        }),
      },
    );

    const payload = await response.json();
    const accepted = [...(payload.result?.delivered ?? []), ...(payload.result?.queued ?? [])];
    if (response.ok && payload.success && accepted.some((address) => address.toLowerCase() === recipient.toLowerCase())) {
      return respond("Thanks. Your request was sent to Air Care Doc.", 200);
    }

    console.warn("Email Sending did not accept the request", response.status, payload.errors?.map(({ code }) => code));
  } catch {
    console.warn("Email Sending request failed");
  }

  return respond("We couldn’t send your request. Your details are still here so you can try again.", 502);
}
