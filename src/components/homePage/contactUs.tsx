
"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  Heart,
  Phone,
  Mail,
  MapPin,
  Send,
  User,
  MessageCircle,
  Clock,
} from "lucide-react";
import { FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";
import { BsYoutube } from "react-icons/bs";
import {
  ErrorMessage,
  FieldError,
  SuccessMessage,
} from "@/components/ui/messages";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { submitContactMessage } from "@/lib/api/contact";

type ContactFieldName = "name" | "email" | "phone" | "subject" | "message";
type ContactFieldErrors = Partial<Record<ContactFieldName, string>>;

const contactFieldClass =
  "w-full rounded-xl border border-gray-200 bg-white outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-gray-50 aria-invalid:border-red-400 aria-invalid:ring-red-100";

export default function ContactSection() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const field = e.target.name as ContactFieldName;

    setFormData({
      ...formData,
      [field]: e.target.value,
    });
    setSuccess("");
    setError("");
    setFieldErrors((previous) => {
      if (!previous[field]) return previous;
      return { ...previous, [field]: undefined };
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    const nextFieldErrors: ContactFieldErrors = {};

    if (!name) {
      nextFieldErrors.name = "Your name is required.";
    }
    if (!email) {
      nextFieldErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextFieldErrors.email = "Enter a valid email address.";
    }
    if (phone && !/^[+\d][\d\s-]{6,}$/.test(phone)) {
      nextFieldErrors.phone = "Enter a valid phone number.";
    }
    if (!subject) {
      nextFieldErrors.subject = "Please select a subject.";
    }
    if (!message) {
      nextFieldErrors.message = "Please write a message.";
    } else if (message.length < 5) {
      nextFieldErrors.message = "Message must be at least 5 characters.";
    } else if (message.length > 2000) {
      nextFieldErrors.message = "Message must be 2000 characters or fewer.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setSuccess("");
      return;
    }

    setFieldErrors({});
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await submitContactMessage({
        name,
        email,
        phone,
        subject,
        message,
      });
      setSuccess(
        "Your message has been submitted successfully! We will get back to you soon.",
      );
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error && submitError.message
          ? submitError.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-gradient-to-b from-red-50 to-white py-20 px-4"
    >
      <div className="max-w-7xl mx-auto">

        {/* Section Heading */}
        <div className="text-center mb-14">
          <span className="inline-flex items-center gap-2 bg-red-100 text-red-600 px-5 py-2 rounded-full text-sm font-semibold">
            <Heart size={17} fill="currentColor" />
            Get In Touch
          </span>

          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-5">
            Contact <span className="text-red-600">Us</span>
          </h2>

          <p className="text-gray-600 mt-4 max-w-xl mx-auto">
            Have questions, want to donate blood, or need help?
            We are always here to help you.
          </p>

          <div className="w-20 h-1 bg-red-600 rounded-full mx-auto mt-6" />
        </div>

        {/* Contact Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

          {/* Left Side - Contact Information */}
          <div className="space-y-8 lg:border-r lg:border-red-200 lg:pr-10">

            {/* Brand Logo */}
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-200">
                <Heart
                  size={30}
                  className="text-white"
                  fill="white"
                />
              </div>

              <div>
                <h2 className="text-2xl font-extrabold text-gray-900">
                  Blood<span className="text-red-600">Connect</span>
                </h2>
                <p className="text-sm text-gray-500">
                  Donate Blood, Save Lives
                </p>
              </div>
            </div>

            {/* Introduction */}
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Let&apos;s Save Lives Together
              </h3>

              <p className="text-gray-600 leading-7">
                Your message matters to us. Whether you want to
                become a donor, request blood, or ask a question,
                feel free to contact our team.
              </p>
            </div>

            {/* Phone */}
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Phone size={24} />
              </div>

              <div>
                <h4 className="font-bold text-gray-900">
                  Phone Number
                </h4>
                <p className="text-gray-600">+880 1234 567890</p>
                <p className="text-sm text-gray-400">
                  Available 9 AM - 9 PM
                </p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Mail size={24} />
              </div>

              <div>
                <h4 className="font-bold text-gray-900">
                  Email Address
                </h4>
                <p className="text-gray-600">
                  info@blooddonate.org
                </p>
                <p className="text-sm text-gray-400">
                  We reply within 24 hours
                </p>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <MapPin size={24} />
              </div>

              <div>
                <h4 className="font-bold text-gray-900">
                  Our Location
                </h4>
                <p className="text-gray-600">
                  Dhaka, Bangladesh
                </p>
                <p className="text-sm text-gray-400">
                  Bangladesh
                </p>
              </div>
            </div>

            {/* Working Hours */}
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Clock size={24} />
              </div>

              <div>
                <h4 className="font-bold text-gray-900">
                  Working Hours
                </h4>
                <p className="text-gray-600">
                  Saturday - Thursday
                </p>
                <p className="text-sm text-gray-400">
                  9:00 AM - 9:00 PM
                </p>
              </div>
            </div>

            {/* Social Media */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Connect With Us
              </h3>

              <p className="text-gray-500 text-sm mb-5">
                Follow us on social media and help us spread
                awareness about blood donation.
              </p>

              <div className="flex flex-wrap gap-3">

                {/* Facebook */}
                <a
                  href="https://facebook.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300"
                >
                  <FaFacebook size={21} />
                </a>

                {/* Instagram */}
                <a
                  href="https://instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-11 h-11 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-all duration-300"
                >
                  <span className="text-2xl font-bold"><FaInstagram /></span>
                </a>

                {/* Twitter / X */}
                <a
                  href="https://x.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="w-11 h-11 rounded-xl bg-gray-100 text-gray-800 flex items-center justify-center hover:bg-gray-900 hover:text-white transition-all duration-300"
                >
                  <span className="text-lg font-bold">𝕏</span>
                </a>

                {/* YouTube */}
                <a
                  href="https://youtube.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all duration-300"
                >
                  <BsYoutube size={21} />
                </a>

                {/* LinkedIn */}
                <a
                  href="https://linkedin.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center hover:bg-sky-600 hover:text-white transition-all duration-300"
                >
                  <FaLinkedin size={21} />
                </a>

                

              </div>
            </div>

            {/* CTA */}
            <div className="bg-red-600 rounded-2xl p-7 text-white">
              <div className="flex items-center gap-3 mb-3">
                <Heart size={26} fill="white" />

                <h3 className="text-xl font-bold">
                  Donate Blood, Save Lives
                </h3>
              </div>

              <p className="text-red-100 mb-5">
                A single donation can make a huge difference
                in someone&apos;s life.
              </p>

              <a
                href="/registration"
                className="inline-flex items-center gap-2 bg-white text-red-600 px-6 py-3 rounded-xl font-semibold hover:bg-red-50 transition"
              >
                Become a Donor <Send size={17} />
              </a>
            </div>
          </div>

          {/* Right Side - Contact Form */}
          <div className="bg-white p-6 md:p-10 rounded-3xl shadow-xl shadow-red-100/60 border border-red-100">

            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-900">
                Send Us a Message
              </h3>

              <p className="text-gray-500 mt-2">
                Fill out the form and we will get back to you soon.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <fieldset
                disabled={loading}
                className="m-0 min-w-0 space-y-5 border-0 p-0"
              >
                {/* Name */}
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Your Name *
                  </label>

                  <div className="relative">
                    <User
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      size={19}
                    />

                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      required
                      maxLength={120}
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={
                        fieldErrors.name ? "contact-name-error" : undefined
                      }
                      className={`${contactFieldClass} pl-12 pr-4 py-3.5`}
                    />
                  </div>
                  <FieldError
                    id="contact-name-error"
                    message={fieldErrors.name}
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Email Address *
                  </label>

                  <div className="relative">
                    <Mail
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      size={19}
                    />

                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      required
                      maxLength={254}
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? "contact-email-error" : undefined
                      }
                      className={`${contactFieldClass} pl-12 pr-4 py-3.5`}
                    />
                  </div>
                  <FieldError
                    id="contact-email-error"
                    message={fieldErrors.email}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Phone Number
                  </label>

                  <div className="relative">
                    <Phone
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      size={19}
                    />

                    <input
                      id="contact-phone"
                      type="tel"
                      name="phone"
                      maxLength={30}
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter your phone number"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={
                        fieldErrors.phone ? "contact-phone-error" : undefined
                      }
                      className={`${contactFieldClass} pl-12 pr-4 py-3.5`}
                    />
                  </div>
                  <FieldError
                    id="contact-phone-error"
                    message={fieldErrors.phone}
                  />
                </div>

                {/* Subject */}
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Subject *
                  </label>

                  <select
                    id="contact-subject"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.subject)}
                    aria-describedby={
                      fieldErrors.subject ? "contact-subject-error" : undefined
                    }
                    className={`${contactFieldClass} px-4 py-3.5`}
                  >
                    <option value="">Select a subject</option>
                    <option value="Blood Donation">Blood Donation</option>
                    <option value="Blood Request">Blood Request</option>
                    <option value="Become a Donor">Become a Donor</option>
                    <option value="Partnership">Partnership</option>
                    <option value="Other">Other</option>
                  </select>
                  <FieldError
                    id="contact-subject-error"
                    message={fieldErrors.subject}
                  />
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Your Message *
                  </label>

                  <div className="relative">
                    <MessageCircle
                      className="absolute left-4 top-4 text-gray-400"
                      size={19}
                    />

                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={5}
                      maxLength={2000}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Write your message here..."
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={
                        fieldErrors.message
                          ? "contact-message-error"
                          : undefined
                      }
                      className={`${contactFieldClass} pl-12 pr-4 py-3.5 resize-none`}
                    />
                  </div>
                  <FieldError
                    id="contact-message-error"
                    message={fieldErrors.message}
                  />
                </div>
              </fieldset>

              {success && (
                <SuccessMessage onDismiss={() => setSuccess("")}>
                  {success}
                </SuccessMessage>
              )}
              {error && <ErrorMessage>{error}</ErrorMessage>}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-red-600 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 text-white font-semibold py-4 rounded-xl transition duration-300 shadow-lg shadow-red-200"
              >
                {loading ? (
                  <>
                    <LoadingSpinner size={19} />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <Send size={19} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="mt-16 bg-red-50 border border-red-100 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-5">

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center text-red-600">
              <Heart size={28} fill="currentColor" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Every Drop Counts!
              </h3>

              <p className="text-gray-600">
                Together, we can make a difference.
              </p>
            </div>
          </div>

          <a
            href="/registration"
            className="bg-red-600 hover:bg-red-700 text-white px-7 py-3 rounded-xl font-semibold transition"
          >
            Join Our Community
          </a>
        </div>

      </div>
    </section>
  );
}
