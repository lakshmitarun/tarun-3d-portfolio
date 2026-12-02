"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send, LoaderCircle } from "lucide-react";
import { contactSchema, type ContactInput } from "@/lib/contact";
import { Button } from "./ui/button";
export function ContactForm() {
  const [feedback, setFeedback] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema) });
  const submit = async (data: ContactInput) => {
    setFeedback("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) {
        setFeedback(
          result.error || "Unable to send your message. Please email directly.",
        );
        return;
      }
      setFeedback("Your message was sent. Thank you for getting in touch!");
      reset();
    } catch {
      setFeedback("Unable to connect. Please use the email link.");
    }
  };
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="contact-form">
      <div className="form-row">
        {(["name", "email"] as const).map((n) => (
          <div key={n}>
            <label htmlFor={n}>
              {n === "name" ? "Full name" : "Email address"}
            </label>
            <input
              id={n}
              type={n === "email" ? "email" : "text"}
              autoComplete={n}
              placeholder={n === "name" ? "Your name" : "you@company.com"}
              {...register(n)}
              aria-invalid={!!errors[n]}
              aria-describedby={errors[n] ? `${n}-error` : undefined}
            />
            {errors[n] && (
              <p className="field-error" id={`${n}-error`}>
                {errors[n]?.message}
              </p>
            )}
          </div>
        ))}
      </div>
      <label htmlFor="subject">Subject</label>
      <input
        id="subject"
        placeholder="What do you have in mind?"
        {...register("subject")}
        aria-invalid={!!errors.subject}
        aria-describedby="subject-error"
      />
      {errors.subject && (
        <p id="subject-error" className="field-error">
          {errors.subject.message}
        </p>
      )}
      <label htmlFor="message">Message</label>
      <textarea
        id="message"
        rows={5}
        placeholder="Tell me a little about the opportunity…"
        {...register("message")}
        aria-invalid={!!errors.message}
        aria-describedby="message-error"
      />
      {errors.message && (
        <p id="message-error" className="field-error">
          {errors.message.message}
        </p>
      )}
      <div className="honeypot" aria-hidden>
        <label htmlFor="website">Leave empty</label>
        <input
          id="website"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? (
          <LoaderCircle className="spin" size={16} />
        ) : (
          <Send size={16} />
        )}{" "}
        {isSubmitting ? "Sending…" : "Send Message"}
      </Button>
      <p className="form-note">
        Prefer your inbox?{" "}
        <a href="mailto:lakshmitaruntarun@gmail.com">Email me directly</a>.
      </p>
      <p role="status" className="form-feedback">
        {feedback}
      </p>
    </form>
  );
}
