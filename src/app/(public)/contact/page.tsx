"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          body: body.trim(),
          website,
          turnstileToken: "",
        }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok) {
        setError(data.error || "Could not send message.");
        return;
      }
      setSent(true);
      setName("");
      setEmail("");
      setSubject("");
      setBody("");
    } catch {
      setLoading(false);
      setError("Network error. Please try again.");
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Get in touch
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite sm:text-4xl">
          Contact Sourabh Labs
        </h1>
        <p className="mt-2 text-sm text-graphite-500">
          Report a bug, suggest a feature, or ask about collaboration.
        </p>
      </div>

      <GlassCard strength="strong" className="p-6 sm:p-8">
        {sent ? (
          <div className="space-y-4 py-6 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-teal" />
            <h2 className="font-display text-xl font-bold text-graphite">
              Message received
            </h2>
            <p className="text-sm text-graphite-500">
              Thanks for reaching out — I&apos;ll reply by email as soon as possible.
            </p>
            <GlassButton variant="secondary" onClick={() => setSent(false)}>
              Send another message
            </GlassButton>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="glass-label">
                  Name
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="glass-input"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="glass-label">
                  Email
                </label>
                <input
                  id="c-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label htmlFor="c-subject" className="glass-label">
                Subject
              </label>
              <input
                id="c-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="glass-input"
                placeholder="How can I help?"
              />
            </div>
            <div>
              <label htmlFor="c-body" className="glass-label">
                Message
              </label>
              <textarea
                id="c-body"
                required
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="glass-input resize-y"
                placeholder="Share details about your question or feedback..."
              />
            </div>
            {error && (
              <p className="rounded-xl bg-clay/10 px-4 py-3 text-sm font-medium text-clay-700">
                {error}
              </p>
            )}
            <GlassButton type="submit" disabled={loading} size="lg">
              <Send className="h-4 w-4" />
              {loading ? "Sending..." : "Send Message"}
            </GlassButton>
          </form>
        )}
      </GlassCard>
    </div>
  );
}
