"use client"

import * as React from "react"
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Mail,
  MapPin,
  Send,
} from "lucide-react"

import { sendContactEmail } from "@/app/actions/contact"
import {
  initialContactState,
  type ContactFields,
  type ContactFormState,
} from "@/lib/contact"
import { contactDetails, contactHeader, profile } from "@/lib/data/profile"
import { cn } from "@/lib/utils"

import "./contact.css"

const EMPTY_FIELDS: ContactFields = {
  name: "",
  email: "",
  subject: "",
  message: "",
}

export function Contact({ className }: { className?: string }) {
  const uid = React.useId().replace(/:/g, "")
  const headingId = `${uid}-heading`

  const [fields, setFields] = React.useState<ContactFields>(EMPTY_FIELDS)
  const [copied, setCopied] = React.useState(false)
  const copyTimerRef = React.useRef<number | null>(null)

  const [state, formAction, isPending] = React.useActionState(
    async (prevState: ContactFormState, formData: FormData) => {
      const result = await sendContactEmail(prevState, formData)
      if (result.status === "success") {
        setFields(EMPTY_FIELDS)
      }
      return result
    },
    initialContactState
  )

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const updateField = (key: keyof ContactFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  const hasFieldErrors = Boolean(
    state.fieldErrors && Object.keys(state.fieldErrors).length > 0
  )

  return (
    <section
      id="contact"
      className={cn("cnt-section", className)}
      aria-labelledby={headingId}
    >
      <div className="cnt-wrap">
        <p className="cnt-eyebrow">
          <span>{contactHeader.index}</span>
          <span aria-hidden="true" className="cnt-sep">
            /
          </span>
          <span>{contactHeader.eyebrow}</span>
        </p>

        <div className="cnt-grid">
          {/* Left column: Heading + Direct Contact Dossier */}
          <aside className="cnt-dossier" aria-label="Direct contact details">
            <h2 id={headingId} className="cnt-title">
              {contactHeader.heading}
            </h2>

            <dl className="cnt-ledger">
              <div className="cnt-ledger-row">
                <dt className="cnt-ledger-label">
                  <Mail className="size-3.5" aria-hidden="true" />
                  <span>Email</span>
                </dt>
                <dd className="cnt-ledger-value">
                  <a
                    href={`mailto:${profile.email}`}
                    className="cnt-email-link"
                  >
                    {profile.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className={cn("cnt-copy-btn", copied && "is-copied")}
                    aria-label={
                      copied
                        ? "Email address copied"
                        : `Copy ${profile.email} to clipboard`
                    }
                  >
                    {copied ? (
                      <>
                        <Check className="size-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </dd>
              </div>

              <div className="cnt-ledger-row">
                <dt className="cnt-ledger-label">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  <span>Location</span>
                </dt>
                <dd className="cnt-ledger-value cnt-ledger-stack">
                  <span className="cnt-value-strong">{profile.location}</span>
                  <span className="cnt-value-muted">
                    {contactDetails.timezone}
                  </span>
                </dd>
              </div>

              <div className="cnt-ledger-row">
                <dt className="cnt-ledger-label">
                  <Clock className="size-3.5" aria-hidden="true" />
                  <span>Response</span>
                </dt>
                <dd className="cnt-ledger-value">
                  <span className="cnt-value-muted">
                    {contactDetails.responseTime}
                  </span>
                </dd>
              </div>
            </dl>
          </aside>

          {/* Right column: Functional Contact Form */}
          <div className="cnt-card">
            <div className="cnt-card-bar">
              <span className="cnt-card-tag">Direct Dispatch</span>
              <span className="cnt-card-meta">Reply via email</span>
            </div>

            <form action={formAction} className="cnt-form" noValidate>
              {/* Hidden honeypot field to filter automated spam bots */}
              <div className="cnt-honeypot" aria-hidden="true">
                <label htmlFor={`${uid}-website`}>Website</label>
                <input
                  id={`${uid}-website`}
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div className="cnt-form-row">
                <div className="cnt-field">
                  <label htmlFor={`${uid}-name`} className="cnt-label">
                    Name <span className="cnt-required">*</span>
                  </label>
                  <input
                    id={`${uid}-name`}
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    value={fields.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    disabled={isPending}
                    aria-invalid={Boolean(state.fieldErrors?.name)}
                    aria-describedby={
                      state.fieldErrors?.name ? `${uid}-name-error` : undefined
                    }
                    className="cnt-input"
                  />
                  {state.fieldErrors?.name && (
                    <p
                      id={`${uid}-name-error`}
                      className="cnt-field-error"
                      role="alert"
                    >
                      {state.fieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="cnt-field">
                  <label htmlFor={`${uid}-email`} className="cnt-label">
                    Email <span className="cnt-required">*</span>
                  </label>
                  <input
                    id={`${uid}-email`}
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={fields.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    disabled={isPending}
                    aria-invalid={Boolean(state.fieldErrors?.email)}
                    aria-describedby={
                      state.fieldErrors?.email
                        ? `${uid}-email-error`
                        : undefined
                    }
                    className="cnt-input"
                  />
                  {state.fieldErrors?.email && (
                    <p
                      id={`${uid}-email-error`}
                      className="cnt-field-error"
                      role="alert"
                    >
                      {state.fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="cnt-field">
                <label htmlFor={`${uid}-subject`} className="cnt-label">
                  Subject <span className="cnt-required">*</span>
                </label>
                <input
                  id={`${uid}-subject`}
                  name="subject"
                  type="text"
                  required
                  placeholder="Project inquiry, internship opportunity, or hello"
                  value={fields.subject}
                  onChange={(e) => updateField("subject", e.target.value)}
                  disabled={isPending}
                  aria-invalid={Boolean(state.fieldErrors?.subject)}
                  aria-describedby={
                    state.fieldErrors?.subject
                      ? `${uid}-subject-error`
                      : undefined
                  }
                  className="cnt-input"
                />
                {state.fieldErrors?.subject && (
                  <p
                    id={`${uid}-subject-error`}
                    className="cnt-field-error"
                    role="alert"
                  >
                    {state.fieldErrors.subject}
                  </p>
                )}
              </div>

              <div className="cnt-field">
                <div className="cnt-label-row">
                  <label htmlFor={`${uid}-message`} className="cnt-label">
                    Message <span className="cnt-required">*</span>
                  </label>
                  <span className="cnt-char-count">
                    {fields.message.length}/2000
                  </span>
                </div>
                <textarea
                  id={`${uid}-message`}
                  name="message"
                  rows={5}
                  required
                  maxLength={2000}
                  placeholder="Tell me about the role, project scope, timeline, or anything you'd like to discuss..."
                  value={fields.message}
                  onChange={(e) => updateField("message", e.target.value)}
                  disabled={isPending}
                  aria-invalid={Boolean(state.fieldErrors?.message)}
                  aria-describedby={
                    state.fieldErrors?.message
                      ? `${uid}-message-error`
                      : undefined
                  }
                  className="cnt-input cnt-textarea"
                />
                {state.fieldErrors?.message && (
                  <p
                    id={`${uid}-message-error`}
                    className="cnt-field-error"
                    role="alert"
                  >
                    {state.fieldErrors.message}
                  </p>
                )}
              </div>

              {state.status !== "idle" && state.message && (
                <div
                  role="status"
                  aria-live="polite"
                  className={cn(
                    "cnt-banner",
                    state.status === "success"
                      ? "cnt-banner-success"
                      : "cnt-banner-error"
                  )}
                >
                  {state.status === "success" ? (
                    <CheckCircle2
                      className="cnt-banner-icon size-4 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className="cnt-banner-icon size-4 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <div className="cnt-banner-body">
                    <p className="cnt-banner-text">{state.message}</p>
                    {state.status === "error" && !hasFieldErrors && (
                      <a
                        href={`mailto:${profile.email}?subject=${encodeURIComponent(
                          fields.subject || "Portfolio Inquiry"
                        )}`}
                        className="cnt-banner-fallback"
                      >
                        <span>Email {profile.email} directly</span>
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="cnt-form-footer">
                <p className="cnt-form-note">
                  Delivered straight to{" "}
                  <span className="cnt-form-note-strong">{profile.email}</span>
                </p>

                <button
                  type="submit"
                  disabled={isPending}
                  className="cnt-submit"
                >
                  {isPending ? (
                    <>
                      <Loader2
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send className="size-3.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
