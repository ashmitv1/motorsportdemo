import { NextResponse } from "next/server";
import { enquirySubmissionSchema } from "@/lib/validation/schemas";
import {
  checkEnquiryRateLimit,
  getClientIpFromHeaders,
} from "@/lib/security/rate-limit";
import { createEnquiryRecord } from "@/lib/data/repository";
import { getAppMode } from "@/config/site";

export async function POST(req: Request) {
  try {
    const ip = getClientIpFromHeaders(req.headers);
    const rate = await checkEnquiryRateLimit(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many enquiry submissions from this connection. Please wait a few minutes before trying again.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.max(1, Math.ceil((rate.resetAt - Date.now()) / 1000))),
          },
        }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = enquirySubmissionSchema.safeParse(body);
    if (!parsed.success) {
      // Check if honeypot triggered silently
      const honeypotIssue = parsed.error.issues.find((i) => i.path[0] === "website_url");
      if (honeypotIssue) {
        return NextResponse.json(
          { error: "Unable to process submission." },
          { status: 400 }
        );
      }

      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      });

      return NextResponse.json(
        {
          error: "Please correct the highlighted fields and try again.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const saved = await createEnquiryRecord({
      type: data.type,
      name: data.name,
      company: data.company || null,
      email: data.email || null,
      phone: data.phone || null,
      interest: data.interest || null,
      subject: data.subject || null,
      message: data.message,
    });

    return NextResponse.json(
      {
        id: saved.id,
        mode: getAppMode(),
        message:
          getAppMode() === "demo"
            ? "Your enquiry was saved to the local demo inbox."
            : "Thank you. Your enquiry has been received by our team.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error(
      "Enquiry submission failure:",
      err instanceof Error ? err.message : "unknown-error"
    );
    return NextResponse.json(
      {
        error:
          "We could not save your enquiry due to a server interruption. Please try again shortly.",
      },
      { status: 500 }
    );
  }
}
