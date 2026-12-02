import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface NotificationPayload {
  type: "appointment_confirmation" | "appointment_reminder" | "contact_confirmation" | "admin_notification";
  to: string;
  data: Record<string, unknown>;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const payload: NotificationPayload = await req.json();

    const templates: Record<string, { subject: string; body: (d: Record<string, unknown>) => string }> = {
      appointment_confirmation: {
        subject: "Appointment Confirmation - FRIPET Fashion",
        body: (d) => `Dear ${d.name},

Your appointment has been confirmed.

Date: ${d.date}
Time: ${d.time}
Occasion: ${d.occasion || "General"}
${d.preferred_style ? `Preferred Style: ${d.preferred_style}` : ""}
Confirmation Code: ${d.confirmation_code}

We look forward to welcoming you to FRIPET Fashion.

Warm regards,
The FRIPET Team`,
      },
      appointment_reminder: {
        subject: "Appointment Reminder - FRIPET Fashion",
        body: (d) => `Dear ${d.name},

This is a reminder for your upcoming appointment.

Date: ${d.date}
Time: ${d.time}
Confirmation Code: ${d.confirmation_code}

We look forward to seeing you soon.

Warm regards,
The FRIPET Team`,
      },
      contact_confirmation: {
        subject: "We received your message - FRIPET Fashion",
        body: (d) => `Dear ${d.name},

Thank you for contacting FRIPET Fashion. We have received your message and will get back to you within 24 hours.

Your message:
${d.message}

Warm regards,
The FRIPET Team`,
      },
      admin_notification: {
        subject: `[FRIPET Admin] ${d.subject}`,
        body: (d) => `New ${d.type} notification:

${d.details}

View in FRIPET Studio: ${d.link || "https://fripetfashion.com.ng/admin"}`,
      },
    };

    const template = templates[payload.type];
    if (!template) {
      return new Response(JSON.stringify({ error: "Invalid notification type" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const emailBody = template.body(payload.data);
    const subject = template.subject;

    // Log the notification (in production, this would send via an email provider)
    console.log(`[Email Notification] To: ${payload.to}, Subject: ${subject}`);
    console.log(`[Email Body]\n${emailBody}`);

    return new Response(
      JSON.stringify({ success: true, message: "Notification processed", subject }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
