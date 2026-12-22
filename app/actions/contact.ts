"use server"

import { headers } from "next/headers"
import { Resend } from "resend"

import {
  escapeHtml,
  validateContactFields,
  type ContactFields,
  type ContactFormState,
} from "@/lib/contact"
import { profile } from "@/lib/data/profile"

const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const DEFAULT_FROM_EMAIL = "Portfolio Contact <onboarding@resend.dev>"

const ipSubmissions = new Map<string, number[]>()

function isRateLimited(ip: string, now: number): boolean {
  if (ipSubmissions.size > 200) {
    for (const [key, timestamps] of ipSubmissions) {
      const fresh = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS)
      if (fresh.length === 0) {
        ipSubmissions.delete(key)
      } else {
        ipSubmissions.set(key, fresh)
      }
    }
  }

  const recent = (ipSubmissions.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  )

  if (recent.length >= RATE_LIMIT_MAX) {
    ipSubmissions.set(ip, recent)
    return true
  }

  recent.push(now)
  ipSubmissions.set(ip, recent)
  return false
}

function buildPlainTextEmail(fields: ContactFields): string {
  return [
    `New portfolio inquiry from ${fields.name}`,
    "",
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Subject: ${fields.subject}`,
    "",
    "Message:",
    fields.message,
  ].join("\n")
}

function buildHtmlEmail(fields: ContactFields): string {
  const safeName = escapeHtml(fields.name)
  const safeEmail = escapeHtml(fields.email)
  const safeSubject = escapeHtml(fields.subject)
  const safeMessage = escapeHtml(fields.message).replace(/\n/g, "<br />")

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f6f4f0;color:#171412;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#fbf9f5;border:1px solid rgba(23,20,18,0.12);border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:20px 28px;border-bottom:1px solid rgba(23,20,18,0.12);">
          <p style="margin:0 0 6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#77716e;">
            Portfolio <span style="color:#ff4829;">/</span> New Dispatch
          </p>
          <h1 style="margin:0;font-size:20px;line-height:1.25;letter-spacing:-0.02em;color:#171412;">
            ${safeSubject}
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px 28px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:20px;background:#efe9df;border-radius:8px;padding:14px 16px;">
            <tr>
              <td style="font-size:13px;line-height:1.6;color:#171412;">
                <strong>From:</strong> ${safeName}<br />
                <strong>Email:</strong> <a href="mailto:${safeEmail}" style="color:#ff4829;text-decoration:none;">${safeEmail}</a>
              </td>
            </tr>
          </table>
          <p style="margin:0 0 8px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#77716e;">
            Message
          </p>
          <div style="font-size:15px;line-height:1.65;color:#171412;">
            ${safeMessage}
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 28px;border-top:1px solid rgba(23,20,18,0.12);font-size:12px;color:#77716e;">
          Reply directly to this email to respond to ${safeName}.
        </td>
      </tr>
    </table>
  </body>
</html>`
}

export async function sendContactEmail(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const honeypot = String(formData.get("website") ?? "").trim()
  if (honeypot.length > 0) {
    return {
      status: "success",
      message: "Message dispatched. I will get back to you soon.",
      submittedAt: Date.now(),
    }
  }

  const rawFields: ContactFields = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    message: String(formData.get("message") ?? ""),
  }

  const { fields, errors, isValid } = validateContactFields(rawFields)

  if (!isValid) {
    return {
      status: "error",
      message: "Please review the highlighted fields below.",
      fieldErrors: errors,
      values: fields,
    }
  }

  const requestHeaders = await headers()
  const clientIp =
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip")?.trim() ||
    "unknown"

  if (isRateLimited(clientIp, Date.now())) {
    return {
      status: "error",
      message:
        "Too many messages sent recently. Please wait a few minutes or email me directly.",
      values: fields,
    }
  }

  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    console.warn("[contact] RESEND_API_KEY is not configured.")
    return {
      status: "error",
      message:
        "Email service is not configured yet. Please reach out directly via email below.",
      values: fields,
    }
  }

  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || profile.email
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL

  try {
    const resend = new Resend(apiKey)
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: fields.email,
      subject: `[Portfolio] ${fields.subject}`,
      text: buildPlainTextEmail(fields),
      html: buildHtmlEmail(fields),
    })

    if (error) {
      console.error("[contact] Resend API error:", error)
      return {
        status: "error",
        message:
          "Unable to send your message right now. Please try again or email me directly.",
        values: fields,
      }
    }

    return {
      status: "success",
      message: `Message dispatched. I'll reply to ${fields.email} soon.`,
      submittedAt: Date.now(),
    }
  } catch (err) {
    console.error("[contact] Unexpected error sending email:", err)
    return {
      status: "error",
      message:
        "Something went wrong while sending your message. Please try again or email me directly.",
      values: fields,
    }
  }
}
