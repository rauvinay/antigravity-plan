"use client";

import * as React from "react";

export type IntegrationSlug =
  | "stripe"
  | "paypal"
  | "razorpay"
  | "payu"
  | "cashfree"
  | "coinpayments"
  | "bank_manual"
  | "dataforseo"
  | "seranking"
  | "semrush"
  | "ahrefs"
  | "serper"
  | "mangools"
  | "openai"
  | "anthropic"
  | "gemini"
  | "openrouter"
  | "grok"
  | "mistral"
  | "google"
  | "microsoft"
  | "github"
  | "gsc"
  | "ga4"
  | "turnstile"
  | "recaptcha"
  | "hcaptcha"
  | "smtp"
  | "sendgrid"
  | "mailgun"
  | "ses"
  | "twilio"
  | "vonage"
  | "r2"
  | "s3"
  | "ftp"
  | "local"
  | "perfectpanel"
  | "slack"
  | "wordpress"
  | "shopify"
  | "mailchimp"
  | "google_translate"
  | "deepl"
  | "azure_translator";

interface IntegrationIconProps {
  slug: IntegrationSlug;
  size?: number;
  className?: string;
}

const icons: Record<IntegrationSlug, React.FC<{ size?: number }>> = {
  stripe: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Stripe"
    >
      <path
        d="M22 4H2C0.9 4 0 4.9 0 6v12c0 1.1 0.9 2 2 2h20c1.1 0 2-0.9 2-2V6c0-1.1-0.9-2-2-2zM4 6h16v12H4V6z"
        fill="#008CD6"
      />
    </svg>
  ),
  paypal: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="PayPal"
    >
      <path
        d="M12 2c5.53 0 10 4.47 10 10s-4.47 10-10 10S2 17.53 2 12 6.47 2 12 2zm0-2a12 12 0 0 0-1 23 11.96 11.96 0 0 0 9.66-5.62l1.28-1.42c.8-.89 1.58-1.79 2.34-2.68 1.43-1.69 2.5-3.57 3.24-5.61H18c-.21.44-.43.88-.66 1.3-1.37 2.51-3.14 4.5-5.34 5.88-1.82 1.15-3.9 1.82-6.16 1.82-1.28 0-2.54-.16-3.76-.48V8h1.94c.58 0 .89-.32.89-.72 0-.36-.28-.64-.85-.64H12v3.45c0 .64-.36 1.06-1 1.06s-1-.39-1-1V6h-2c-.6 0-.96.32-.96.72 0 .4.36.72.96.72h1.94v8.19c0 .54.26.93.84.93.57 0 .93-.39.93-.93V6c0-.44-.32-.72-.84-.72H10C6.48 6 4 8.48 4 12s2.48 6 6 6c1.33 0 2.54-.27 3.69-.74V22c0 1.1.46 2 1 2 1.65 0 3-1.35 3-3v-1.58h.02c.02-.02 1.54-1.27 2.98-2.68z"
        fill="#003087"
      />
    </svg>
  ),
  razorpay: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Razorpay"
    >
      <path
        d="M12 22c5.53 0 10-4.47 10-10S17.53 2 12 2 2 6.47 2 12s4.47 10 10 10z"
        fill="#020929"
      />
      <path
        d="M12 4.5c4.14 0 7.5 3.36 7.5 7.5s-3.36 7.5-7.5 7.5S4.5 16.14 4.5 12 7.86 4.5 12 4.5z"
        fill="#fff"
      />
      <path
        d="M12 8.5c1.93 0 3.5 1.57 3.5 3.5s-1.57 3.5-3.5 3.5S8.5 13.93 8.5 12 10.07 8.5 12 8.5z"
        fill="#000"
      />
    </svg>
  ),
  payu: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="PayU"
    >
      <path
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"
        fill="#ff8a00"
      />
      <path
        d="M12 6.5c-3.03 0-5.5 2.47-5.5 5.5S8.97 17.5 12 17.5 17.5 15.03 17.5 12 15.03 6.5 12 6.5z"
        fill="#fff"
      />
    </svg>
  ),
  cashfree: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Cashfree"
    >
      <path
        d="M12 22C6.48 22 2 17.52 2 12S6.48 2 12 2s10 4.48 10 10-4.48 10-10 10zm0-18c-4.42 0-8 3.58-8 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8z"
        fill="#1c2031"
      />
      <path
        d="M12 6.5c-3.04 0-5.5 2.46-5.5 5.5S8.96 17.5 12 17.5s5.5-2.46 5.5-5.5S15.04 6.5 12 6.5z"
        fill="#3b7dff"
      />
    </svg>
  ),
  coinpayments: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="CoinPayments"
    >
      <circle cx="12" cy="12" r="10" stroke="#2E3A46" strokeWidth="2" />
      <path
        d="M12 6L8 12l4 4 6-6z"
        fill="#2E3A46"
      />
    </svg>
  ),
  bank_manual: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Bank Transfer"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" stroke="#5b62d4" strokeWidth="2" fill="none" />
      <path d="M3 12h18M12 3v18" stroke="#5b62d4" strokeWidth="2" />
    </svg>
  ),
  dataforseo: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="DataForSEO"
    >
      <rect width="18" height="18" x="3" y="3" rx="3" fill="#131014" />
      <path d="M7 7h10v10H7z" fill="#00C4CC" />
    </svg>
  ),
  seranking: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SE Ranking"
    >
      <circle cx="12" cy="12" r="10" fill="#25539A" />
      <path d="M12 6l3 6-6 3z" fill="#fff" />
    </svg>
  ),
  semrush: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Semrush"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" fill="#32B469" />
      <path d="M7 7l10 10M17 7L7 17" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  ahrefs: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Ahrefs"
    >
      <circle cx="12" cy="12" r="10" fill="#0028FF" />
      <path d="M8 8l8 8M16 8L8 16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
  serper: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Serper"
    >
      <rect width="18" height="18" x="3" y="3" rx="3" fill="#0F172A" />
      <path d="M7 7h10v10H7z" fill="#3B82F6" />
    </svg>
  ),
  mangools: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mangools"
    >
      <circle cx="12" cy="12" r="10" fill="#5014D1" />
      <path d="M12 6l-4 6 8 0z" fill="#FFD166" />
    </svg>
  ),
  openai: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="OpenAI"
    >
      <path d="M12 22c5.53 0 10-4.47 10-10S17.53 2 12 2 2 6.47 2 12 6.47 22 12 22z" fill="#000" />
      <path d="M7 7h10v10H7z" fill="#fff" />
    </svg>
  ),
  anthropic: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Anthropic"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#D97706" />
    </svg>
  ),
  gemini: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Gemini"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#4285F4" />
    </svg>
  ),
  openrouter: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="OpenRouter"
    >
      <circle cx="12" cy="12" r="10" fill="#C94C4C" />
      <path d="M12 6l4 8-8 0z" fill="#fff" />
    </svg>
  ),
  grok: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Grok"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#000" />
    </svg>
  ),
  mistral: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mistral"
    >
      <circle cx="12" cy="12" r="10" fill="#F0A500" />
      <path d="M12 6l-2 8 4 0z" fill="#fff" />
    </svg>
  ),
  google: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Google"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#4285F4" />
      <path d="M12 6.5c-3.03 0-5.5 2.47-5.5 5.5S8.97 17.5 12 17.5 17.5 15.03 17.5 12 15.03 6.5 12 6.5z" fill="#34A853" />
    </svg>
  ),
  microsoft: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Microsoft"
    >
      <rect width="10" height="10" x="2" y="2" fill="#F25022" />
      <rect width="10" height="10" x="12" y="2" fill="#7FBA00" />
      <rect width="10" height="10" x="2" y="12" fill="#00A4EF" />
      <rect width="10" height="10" x="12" y="12" fill="#FFB900" />
    </svg>
  ),
  github: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="GitHub"
    >
      <path d="M12 2c5.53 0 10 4.47 10 10S17.53 22 12 22 2 17.53 2 12 6.47 2 12 2zm0 2a8 8 0 0 0-8 8c0 4.42 2.87 8.17 6.84 9.53.5.09.68-.22.68-.48v-2.23c-3.38.72-4.1-1.61-4.1-1.61-1.13-2.9-2.8-3.89-2.8-3.89-2.31-1.64.17-1.61.17-1.61 2.53.18 3.86 2.6 3.86 2.6 2.25 3.96 5.9 2.82 6.84 2.25.19-2.18.77-3.67 1.47-4.52-2.78-.3-5.71-1.39-5.71-6.21 0-1.37.49-2.5 1.3-3.39-.13-.33-.58-1.66.07-3.46 0 0 1.05-.34 3.4 1.31a9.56 9.56 0 0 1 5.04 0c2.35-1.65 3.4-1.31 3.4-1.31.65 1.8.2 3.11.07 3.46.82.89 1.3 2.02 1.3 3.39 0 4.82-2.93 5.91-5.72 6.21.44.39.82 1.08.82 2.21v3.49c0 .26.18.57.68.48C9.21 20.17 12.09 16.42 12 12c0-4.41-3.59-8-8-8" fill="#24292E" />
    </svg>
  ),
  gsc: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Google Search Console"
    >
      <circle cx="12" cy="12" r="10" stroke="#34A853" strokeWidth="2" />
      <path d="M12 6v12M6 12h12" stroke="#34A853" strokeWidth="2" />
    </svg>
  ),
  ga4: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="GA4"
    >
      <circle cx="12" cy="12" r="10" fill="#34A853" />
      <path d="M8 8l8 8M16 8L8 16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
  turnstile: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Cloudflare Turnstile"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#F38020" />
    </svg>
  ),
  recaptcha: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="reCAPTCHA"
    >
      <circle cx="12" cy="12" r="10" fill="#EA4335" />
      <path d="M12 6l-4 6 8 0z" fill="#fff" />
    </svg>
  ),
  hcaptcha: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="hCaptcha"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#666" />
    </svg>
  ),
  smtp: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SMTP"
    >
      <path d="M4 4h16v16H4z" fill="none" stroke="#5b62d4" strokeWidth="2" />
      <path d="M4 4l8 8 8-8" stroke="#5b62d4" strokeWidth="2" />
    </svg>
  ),
  sendgrid: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SendGrid"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#1DA9DF" />
    </svg>
  ),
  mailgun: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mailgun"
    >
      <circle cx="12" cy="12" r="10" fill="#274C77" />
      <path d="M7 7l10 10M17 7L7 17" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  ses: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Amazon SES"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#FF9900" />
    </svg>
  ),
  twilio: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Twilio"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#F22F46" />
    </svg>
  ),
  vonage: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Vonage"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#00A891" />
    </svg>
  ),
  r2: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Cloudflare R2"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#F38020" />
    </svg>
  ),
  s3: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Amazon S3"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#FD9644" />
    </svg>
  ),
  ftp: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="FTP"
    >
      <path d="M4 4h16v16H4z" fill="none" stroke="#5b62d4" strokeWidth="2" />
    </svg>
  ),
  local: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Local"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#23d5a2" />
    </svg>
  ),
  perfectpanel: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="PerfectPanel"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" fill="#121129" />
      <path d="M7 7l10 10M17 7L7 17" stroke="#23d5a2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  slack: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Slack"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#4A154B" />
    </svg>
  ),
  wordpress: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="WordPress"
    >
      <circle cx="12" cy="12" r="10" fill="#21759B" />
      <path d="M12 7l-2 5 4 1 4-1z" fill="#fff" />
    </svg>
  ),
  shopify: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Shopify"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#96BF48" />
    </svg>
  ),
  mailchimp: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mailchimp"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#FFE400" />
    </svg>
  ),
  google_translate: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Google Translate"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#4285F4" />
      <circle cx="12" cy="12" r="3" fill="#EA4335" />
    </svg>
  ),
  deepl: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="DeepL"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" fill="#1A0ABD" />
      <path d="M7 7l10 10M17 7L7 17" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  azure_translator: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Azure Translator"
    >
      <path d="M12 2L2 12l10 10 10-10z" fill="#00A4EF" />
      <rect width="12" height="8" x="6" y="8" fill="none" stroke="#fff" strokeWidth="2" />
    </svg>
  ),
};

export function IntegrationIcon({
  slug,
  size = 20,
  className,
}: IntegrationIconProps) {
  const Icon = icons[slug];
  if (!Icon) return null;
  return (
    <span className={className} aria-label={slug}>
      <Icon size={size} />
    </span>
  );
}
