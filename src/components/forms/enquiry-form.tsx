"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PARTNERSHIP_INTERESTS } from "@/config/site";
import type { EnquiryType } from "@/types/database";

interface EnquiryFormProps {
  type: EnquiryType;
  privacyNotice: string;
}

interface FormValues {
  name: string;
  company: string;
  email: string;
  phone: string;
  interest: string;
  subject: string;
  message: string;
  website_url: string;
}

const initialValues: FormValues = {
  name: "",
  company: "",
  email: "",
  phone: "",
  interest: PARTNERSHIP_INTERESTS[0],
  subject: "",
  message: "",
  website_url: "",
};

export function EnquiryForm({ type, privacyNotice }: EnquiryFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isB2B = type === "b2b";

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          name: values.name,
          company: isB2B ? values.company : null,
          email: values.email,
          phone: values.phone,
          interest: isB2B ? values.interest : null,
          subject: isB2B ? null : values.subject,
          message: values.message,
          website_url: values.website_url,
        }),
      });

      const data = (await res.json()) as {
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok) {
        setErrorMsg(data.error || "Unable to submit your enquiry. Please try again.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      setSuccessMsg(
        data.message || "Your enquiry has been recorded. Our team will be in touch."
      );
      setValues(initialValues);
    } catch {
      setErrorMsg("Network error while submitting. Your details are preserved — please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputBase =
    "w-full border border-[#262626] bg-[#080808] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#71717A] transition-colors focus:border-[#E10600] focus:outline-none";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${type}-website-url`}>Leave empty</label>
        <input
          id={`${type}-website-url`}
          type="text"
          name="website_url"
          tabIndex={-1}
          autoComplete="off"
          value={values.website_url}
          onChange={handleChange}
        />
      </div>

      {successMsg ? (
        <div
          role="status"
          className="flex items-start gap-3 border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
          <div>
            <p className="font-semibold text-emerald-100">Enquiry Saved Successfully</p>
            <p className="mt-1 text-emerald-200/90">{successMsg}</p>
          </div>
        </div>
      ) : null}

      {errorMsg ? (
        <div
          role="alert"
          className="flex items-start gap-3 border border-[#E10600]/50 bg-[#E10600]/10 p-4 text-sm text-[#FFB3B0]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#E10600]" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${type}-name`}
            className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4D4D8]"
          >
            Full Name <span className="text-[#E10600]">*</span>
          </label>
          <input
            id={`${type}-name`}
            name="name"
            type="text"
            required
            value={values.name}
            onChange={handleChange}
            placeholder="Your full name"
            aria-invalid={Boolean(fieldErrors.name)}
            className={inputBase}
          />
          {fieldErrors.name ? (
            <p className="mt-1.5 text-xs text-[#FF6B66]">{fieldErrors.name}</p>
          ) : null}
        </div>

        {isB2B ? (
          <div>
            <label
              htmlFor={`${type}-company`}
              className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4D4D8]"
            >
              Company / Organisation <span className="text-[#E10600]">*</span>
            </label>
            <input
              id={`${type}-company`}
              name="company"
              type="text"
              required
              value={values.company}
              onChange={handleChange}
              placeholder="Company name"
              aria-invalid={Boolean(fieldErrors.company)}
              className={inputBase}
            />
            {fieldErrors.company ? (
              <p className="mt-1.5 text-xs text-[#FF6B66]">{fieldErrors.company}</p>
            ) : null}
          </div>
        ) : (
          <div>
            <label
              htmlFor={`${type}-subject`}
              className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4D4D8]"
            >
              Subject
            </label>
            <input
              id={`${type}-subject`}
              name="subject"
              type="text"
              value={values.subject}
              onChange={handleChange}
              placeholder="e.g. Training camp, event query"
              className={inputBase}
            />
          </div>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${type}-email`}
            className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4D4D8]"
          >
            Email Address {isB2B ? <span className="text-[#E10600]">*</span> : null}
          </label>
          <input
            id={`${type}-email`}
            name="email"
            type="email"
            required={isB2B}
            value={values.email}
            onChange={handleChange}
            placeholder="name@company.com"
            aria-invalid={Boolean(fieldErrors.email)}
            className={inputBase}
          />
          {fieldErrors.email ? (
            <p className="mt-1.5 text-xs text-[#FF6B66]">{fieldErrors.email}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={`${type}-phone`}
            className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4D4D8]"
          >
            Phone / Contact Number
          </label>
          <input
            id={`${type}-phone`}
            name="phone"
            type="tel"
            value={values.phone}
            onChange={handleChange}
            placeholder="+91 98000 00000"
            aria-invalid={Boolean(fieldErrors.phone)}
            className={inputBase}
          />
          {fieldErrors.phone ? (
            <p className="mt-1.5 text-xs text-[#FF6B66]">{fieldErrors.phone}</p>
          ) : null}
        </div>
      </div>

      {!isB2B ? (
        <p className="text-[11px] text-[#71717A]">
          Provide at least an email address or contact number so our team can respond.
        </p>
      ) : (
        <div>
          <label
            htmlFor={`${type}-interest`}
            className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4D4D8]"
          >
            Partnership Interest <span className="text-[#E10600]">*</span>
          </label>
          <select
            id={`${type}-interest`}
            name="interest"
            required
            value={values.interest}
            onChange={handleChange}
            className={inputBase}
          >
            {PARTNERSHIP_INTERESTS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {fieldErrors.interest ? (
            <p className="mt-1.5 text-xs text-[#FF6B66]">{fieldErrors.interest}</p>
          ) : null}
        </div>
      )}

      <div>
        <label
          htmlFor={`${type}-message`}
          className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4D4D8]"
        >
          {isB2B ? "Proposal / Partnership Message" : "Message"}{" "}
          <span className="text-[#E10600]">*</span>
        </label>
        <textarea
          id={`${type}-message`}
          name="message"
          rows={5}
          required
          value={values.message}
          onChange={handleChange}
          placeholder={
            isB2B
              ? "Share objectives, target events, timeline or activation ideas..."
              : "How can we help with training, events or motorsport enquiries?"
          }
          aria-invalid={Boolean(fieldErrors.message)}
          className={inputBase}
        />
        {fieldErrors.message ? (
          <p className="mt-1.5 text-xs text-[#FF6B66]">{fieldErrors.message}</p>
        ) : null}
      </div>

      <p className="border-l-2 border-[#262626] pl-3 text-[11px] leading-relaxed text-[#71717A]">
        {privacyNotice}
      </p>

      <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Submitting...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            {isB2B ? "Submit Partnership Enquiry" : "Send Enquiry"}
          </>
        )}
      </Button>
    </form>
  );
}
