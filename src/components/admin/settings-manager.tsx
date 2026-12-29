"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, RotateCcw, Save } from "lucide-react";
import {
  resetDemoDataAction,
  saveAboutContentAction,
  saveContactSettingsAction,
} from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";
import type { AboutContent, ContactSettings } from "@/types/database";

const inputCls =
  "w-full border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E10600] focus:outline-none";
const labelCls =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA]";

export function SettingsManager({
  initialContact,
  initialAbout,
  isDemo,
}: {
  initialContact: ContactSettings;
  initialAbout: AboutContent;
  isDemo: boolean;
}) {
  const router = useRouter();
  const [contact, setContact] = useState<ContactSettings>(initialContact);
  const [about, setAbout] = useState<AboutContent>(initialAbout);
  const [savingContact, setSavingContact] = useState(false);
  const [savingAbout, setSavingAbout] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function submitContact(e: React.FormEvent) {
    e.preventDefault();
    setSavingContact(true);
    setFeedback(null);
    const res = await saveContactSettingsAction(contact);
    setSavingContact(false);
    setFeedback(res.ok ? { type: "ok", text: res.message || "Saved." } : { type: "err", text: res.error || "Failed." });
    router.refresh();
  }

  async function submitAbout(e: React.FormEvent) {
    e.preventDefault();
    setSavingAbout(true);
    setFeedback(null);
    const res = await saveAboutContentAction(about);
    setSavingAbout(false);
    setFeedback(res.ok ? { type: "ok", text: res.message || "Saved." } : { type: "err", text: res.error || "Failed." });
    router.refresh();
  }

  async function handleResetDemo() {
    if (!window.confirm("Reset all demo data back to the initial fictional seed?")) return;
    const res = await resetDemoDataAction();
    setFeedback(res.ok ? { type: "ok", text: res.message || "Reset done." } : { type: "err", text: res.error || "Failed." });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-[#262626] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E10600]">CMS</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold uppercase text-[#F5F5F5]">
          Website Settings & About Copy
        </h1>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Approved public settings only. Never store API keys, passwords or secrets here.
        </p>
      </div>

      {feedback ? (
        <div
          className={`flex items-center gap-2 border p-3.5 text-sm ${
            feedback.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-[#E10600]/50 bg-[#E10600]/10 text-[#FFB3B0]"
          }`}
        >
          {feedback.type === "ok" ? <CheckCircle2 className="h-4 w-4" /> : null}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      {/* Contact & Branding */}
      <form
        onSubmit={submitContact}
        className="space-y-5 border border-[#262626] bg-[#121212] p-6 sm:p-8"
      >
        <h2 className="font-display text-2xl font-bold uppercase text-[#F5F5F5]">
          Organisation, Contact & Socials
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Organisation Name</label>
            <input
              value={contact.organization_name}
              onChange={(e) => setContact({ ...contact, organization_name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Tagline</label>
            <input
              value={contact.tagline}
              onChange={(e) => setContact({ ...contact, tagline: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>General Email</label>
            <input
              type="email"
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>B2B Partnerships Email</label>
            <input
              type="email"
              value={contact.b2b_email}
              onChange={(e) => setContact({ ...contact, b2b_email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Phone</label>
            <input
              value={contact.phone}
              onChange={(e) => setContact({ ...contact, phone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>WhatsApp Number (digits w/ country code)</label>
            <input
              value={contact.whatsapp_number}
              onChange={(e) => setContact({ ...contact, whatsapp_number: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Location</label>
          <input
            value={contact.location}
            onChange={(e) => setContact({ ...contact, location: e.target.value })}
            className={inputCls}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Instagram URL</label>
            <input
              value={contact.socials.instagram}
              onChange={(e) =>
                setContact({
                  ...contact,
                  socials: { ...contact.socials, instagram: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>YouTube URL</label>
            <input
              value={contact.socials.youtube}
              onChange={(e) =>
                setContact({
                  ...contact,
                  socials: { ...contact.socials, youtube: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>X / Twitter URL</label>
            <input
              value={contact.socials.x}
              onChange={(e) =>
                setContact({
                  ...contact,
                  socials: { ...contact.socials, x: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>LinkedIn URL</label>
            <input
              value={contact.socials.linkedin}
              onChange={(e) =>
                setContact({
                  ...contact,
                  socials: { ...contact.socials, linkedin: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Form Privacy Notice</label>
          <textarea
            rows={2}
            value={contact.privacy_notice}
            onChange={(e) => setContact({ ...contact, privacy_notice: e.target.value })}
            className={inputCls}
          />
        </div>
        <Button type="submit" size="sm" disabled={savingContact}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {savingContact ? "Saving..." : "Save Contact Settings"}
        </Button>
      </form>

      {/* About Us Editable Copy */}
      <form
        onSubmit={submitAbout}
        className="space-y-5 border border-[#262626] bg-[#121212] p-6 sm:p-8"
      >
        <h2 className="font-display text-2xl font-bold uppercase text-[#F5F5F5]">
          About Us Content
        </h2>
        <div>
          <label className={labelCls}>Headline</label>
          <input
            value={about.headline}
            onChange={(e) => setAbout({ ...about, headline: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Introduction</label>
          <textarea
            rows={3}
            value={about.intro}
            onChange={(e) => setAbout({ ...about, intro: e.target.value })}
            className={inputCls}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Mission</label>
            <textarea
              rows={3}
              value={about.mission}
              onChange={(e) => setAbout({ ...about, mission: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Vision</label>
            <textarea
              rows={3}
              value={about.vision}
              onChange={(e) => setAbout({ ...about, vision: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>History</label>
          <textarea
            rows={3}
            value={about.history}
            onChange={(e) => setAbout({ ...about, history: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Philosophy</label>
          <textarea
            rows={2}
            value={about.philosophy}
            onChange={(e) => setAbout({ ...about, philosophy: e.target.value })}
            className={inputCls}
          />
        </div>
        <Button type="submit" size="sm" disabled={savingAbout}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {savingAbout ? "Saving..." : "Save About Content"}
        </Button>
      </form>

      {/* Demo Store Reset */}
      {isDemo ? (
        <div className="flex flex-wrap items-center justify-between gap-4 border border-amber-500/30 bg-amber-500/5 p-6">
          <div>
            <h3 className="font-display text-xl font-bold uppercase text-amber-200">
              Reset Local Demo Dataset
            </h3>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Restores all fictional drivers, events, results, media, articles and enquiries
              back to the clean initial presentation state.
            </p>
          </div>
          <Button type="button" variant="danger" size="sm" onClick={handleResetDemo}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Demo Data
          </Button>
        </div>
      ) : null}
    </div>
  );
}
