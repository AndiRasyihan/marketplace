"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EMAIL_PATTERN } from "@/lib/listing";
import { supabase } from "@/lib/supabase";

export default function MessageSellerForm({ listingId }: { listingId: string }) {
  const [body, setBody] = useState("Hi, is this still available?");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return setError("Write a message first.");
    if (!EMAIL_PATTERN.test(email.trim())) return setError("Add your email so the seller can reply.");
    setError(null);
    setStatus("sending");
    const { error } = await supabase
      .from("messages")
      .insert({ listing_id: listingId, buyer_email: email.trim(), body: body.trim() });
    if (error) {
      setStatus("idle");
      setError("Your message didn't send. Please try again.");
      return;
    }
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-900">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">Message sent</p>
          <p className="text-sm">The seller will reply to {email.trim()}.</p>
          <button
            type="button"
            onClick={() => {
              setBody("");
              setStatus("idle");
            }}
            className="mt-2 cursor-pointer text-sm font-semibold underline underline-offset-2"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={send} noValidate className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="font-heading text-lg font-semibold text-slate-900">Message seller</h2>
      <div>
        <Label htmlFor="message" className="sr-only">Message</Label>
        <Textarea id="message" value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} rows={3} className="bg-white text-base" />
      </div>
      <div>
        <Label htmlFor="buyer-email" className="font-semibold text-slate-900">Your email</Label>
        <Input id="buyer-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5 h-11 bg-white text-base" />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <Button type="submit" disabled={status === "sending"} className="h-11 w-full cursor-pointer rounded-lg text-base font-semibold">
        {status === "sending" && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
        {status === "sending" ? "Sending..." : "Message Seller"}
      </Button>
    </form>
  );
}
