/**
 * WebServicers — Central Integration Vault
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 2.2
 *
 * All secret fields (apiKey, secretKey, clientSecret, webhookSecret, smtpPass, token)
 * are stored ONLY in db.integration (configEnc, AES-256-GCM) and always returned masked.
 */

import { encrypt, decrypt } from "@/server/crypto";
import { prisma } from "@/server/prisma";

export interface IntegrationConfig {
  [key: string]: string;
}

export interface MaskedConfig {
  [key: string]: string;
}

/**
 * Mask a secret value for safe display to the client (e.g. "sk_live_..." -> "••••1234")
 */
export function maskSecret(value: string): string {
  if (!value || value.length === 0) return "";
  if (value.length <= 4) return "••••";
  return `••••${value.slice(-4)}`;
}

export function maskConfig(config: IntegrationConfig): MaskedConfig {
  const masked: MaskedConfig = {};
  for (const [key, value] of Object.entries(config)) {
    masked[key] = maskSecret(value);
  }
  return masked;
}

/**
 * Encrypt and store integration config. Returns the masked version for display.
 */
export async function encryptConfig(
  integrationId: string,
  config: IntegrationConfig,
): Promise<{ configEnc: string; configHash: MaskedConfig }> {
  "use server";
  const serialized = JSON.stringify(config);
  const encrypted = encrypt(serialized);
  const masked = maskConfig(config);

  await prisma.integration.update({
    where: { id: integrationId },
    data: {
      configEnc: encrypted,
      configHash: JSON.stringify(masked),
    },
  });

  return { configEnc: encrypted, configHash: masked };
}

/**
 * Decrypt integration config. Returns plaintext config for server-side use only.
 * Never return this to the client.
 */
export async function decryptConfig(integrationId: string): Promise<IntegrationConfig | null> {
  "use server";
  const integration = await prisma.integration.findUnique({
    where: { id: integrationId },
    select: { configEnc: true },
  });
  if (!integration || !integration.configEnc) return null;
  const decrypted = decrypt(integration.configEnc);
  return JSON.parse(decrypted) as IntegrationConfig;
}

/**
 * Get the masked config for client display.
 */
export async function getMaskedConfig(integrationId: string): Promise<MaskedConfig | null> {
  "use server";
  const integration = await prisma.integration.findUnique({
    where: { id: integrationId },
    select: { configHash: true },
  });
  if (!integration || !integration.configHash) return null;
  return JSON.parse(integration.configHash) as MaskedConfig;
}
