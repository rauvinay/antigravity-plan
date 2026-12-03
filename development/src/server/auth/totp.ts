/**
 * WebServicers — TOTP (RFC 6238) Two-Factor Authentication
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 2.1
 */

import crypto from "crypto";

const TOTP_INTERVAL = 30; // seconds
const TOTP_DIGITS = 6;
const TOTP_ALGORITHM = "SHA1";

/**
 * Generate a TOTP secret (base32-encoded).
 */
export function generateTotpSecret(): string {
  const bytes = crypto.randomBytes(20);
  return base32Encode(bytes);
}

/**
 * Generate a TOTP code for the given secret at the current time.
 */
export function generateTotpCode(secret: string): string {
  const key = base32Decode(secret);
  const time = Math.floor(Date.now() / 1000 / TOTP_INTERVAL);
  return computeTotp(key, time);
}

/**
 * Verify a TOTP code against the secret, allowing a ±1 interval window for clock drift.
 */
export function verifyTotpCode(secret: string, code: string): boolean {
  const key = base32Decode(secret);
  const time = Math.floor(Date.now() / 1000 / TOTP_INTERVAL);
  for (let offset = -1; offset <= 1; offset++) {
    const expected = computeTotp(key, time + offset);
    if (timingSafeCompare(expected, code)) {
      return true;
    }
  }
  return false;
}

/**
 * Generate a Google Authenticator-compatible provisioning URI.
 */
export function getTotpProvisioningUri(secret: string, email: string, issuer: string = "WebServicers"): string {
  const encodedSecret = encodeURIComponent(secret);
  const encodedEmail = encodeURIComponent(email);
  const encodedIssuer = encodeURIComponent(issuer);
  return `otpauth://totp/${encodedIssuer}:${encodedEmail}?secret=${encodedSecret}&issuer=${encodedIssuer}&digits=${TOTP_DIGITS}&period=${TOTP_INTERVAL}&algorithm=${TOTP_ALGORITHM}`;
}

// --------------------------------------------------------------------------
// Internal helpers
// --------------------------------------------------------------------------

function base32Encode(bytes: Uint8Array): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let result = "";
  let bits = 0;
  let count = 0;
  for (const byte of bytes) {
    bits = (bits << 8) | byte;
    count += 8;
    while (count >= 5) {
      result += alphabet[(bits >>> (count - 5)) & 31];
      count -= 5;
    }
  }
  if (count > 0) {
    result += alphabet[(bits << (5 - count)) & 31];
  }
  // Pad to multiple of 8
  while (result.length % 8 !== 0) {
    result += "=";
  }
  return result;
}

function base32Decode(secret: string): Uint8Array {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const clean = secret.replace(/=+$/, "").toUpperCase();
  const bytes: number[] = [];
  let bits = 0;
  let count = 0;
  for (const char of clean) {
    const val = alphabet.indexOf(char);
    if (val === -1) continue;
    bits = (bits << 5) | val;
    count += 5;
    if (count >= 8) {
      bytes.push((bits >>> (count - 8)) & 0xff);
      count -= 8;
    }
  }
  return new Uint8Array(bytes);
}

function computeTotp(key: Uint8Array, time: number): string {
  const timeBuffer = new ArrayBuffer(8);
  const dataView = new DataView(timeBuffer);
  dataView.setBigUint64(0, BigInt(time), false);

  const hmac = crypto.createHmac(TOTP_ALGORITHM, key);
  hmac.update(Buffer.from(timeBuffer));
  const hash = hmac.digest();

  const offset = hash[hash.length - 1] & 0x0f;
  const binary =
    ((hash[offset] & 0x7f) << 24) |
    ((hash[offset + 1] & 0xff) << 16) |
    ((hash[offset + 2] & 0xff) << 8) |
    (hash[offset + 3] & 0xff);

  const code = (binary % Math.pow(10, TOTP_DIGITS)).toString().padStart(TOTP_DIGITS, "0");
  return code;
}

function timingSafeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}
