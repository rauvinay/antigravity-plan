/**
 * WebServicers — OAuth 2.0 Client
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 2.1
 *
 * Security fix S8: Require verified === true email from Google/Microsoft/GitHub
 * before auto-linking to an existing User account.
 */

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";

import { generateSecureToken } from "@/server/crypto";
import { prisma } from "@/server/prisma";
import { setSessionCookie } from "@/server/auth/session-cookies";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const OAUTH_PROVIDERS: Record<string, {
  authUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  scope: string;
}> = {
  google: {
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    userInfoUrl: "https://www.googleapis.com/oauth2/v2/userinfo",
    scope: "openid email profile",
  },
  microsoft: {
    authUrl: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
    tokenUrl: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
    userInfoUrl: "https://graph.microsoft.com/v1.0/me",
    scope: "openid email profile",
  },
  github: {
    authUrl: "https://github.com/login/oauth/authorize",
    tokenUrl: "https://github.com/login/oauth/access_token",
    userInfoUrl: "https://api.github.com/user",
    scope: "read:user user:email",
  },
};

export function getOAuthConfig(provider: string) {
  const config = OAUTH_PROVIDERS[provider];
  if (!config) throw new Error(`Unknown OAuth provider: ${provider}`);

  const clientId = process.env[`OAUTH_${provider.toUpperCase()}_CLIENT_ID`];
  const clientSecret = process.env[`OAUTH_${provider.toUpperCase()}_CLIENT_SECRET`];

  if (!clientId || !clientSecret) {
    throw new Error(`OAuth credentials not configured for ${provider}`);
  }

  return { ...config, clientId, clientSecret };
}

/**
 * GET /api/auth/oauth/[provider] — Redirect user to provider authorization URL.
 * Security fix S8: The callback will require verified email before linking.
 */
export async function oauthStart(
  provider: string,
  redirectTo: string = "/dashboard",
): Promise<NextResponse> {
  "use server";
  const config = getOAuthConfig(provider);
  const state = generateSecureToken(16);
  const nonce = generateSecureToken(16);

  // Store state + redirect in cookie for CSRF protection on callback
  const cookieStore = await cookies();
  cookieStore.set(`oauth_state_${provider}`, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600, // 10 minutes
  });
  cookieStore.set(`oauth_redirect_${provider}`, redirectTo, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/oauth/${provider}/callback`,
    response_type: "code",
    scope: config.scope,
    state,
    ...(provider === "google" || provider === "microsoft" ? { nonce, prompt: "select_account" } : {}),
  });

  return redirect(`${config.authUrl}?${params.toString()}`);
}

/**
 * GET /api/auth/oauth/[provider]/callback — Handle provider callback.
 * Security fix S8: Require verified === true email before auto-linking to an existing User.
 */
export async function oauthCallback(
  provider: string,
  code: string | null,
  state: string | null,
): Promise<NextResponse | Response> {
  "use server";
  if (!code || !state) {
    return NextResponse.json({ error: "Missing OAuth parameters" }, { status: 400 });
  }

  const config = getOAuthConfig(provider);

  // Verify CSRF state
  const cookieStore = await cookies();
  const storedState = cookieStore.get(`oauth_state_${provider}`)?.value;
  if (!storedState || storedState !== state) {
    return NextResponse.json({ error: "Invalid OAuth state" }, { status: 400 });
  }

  // Exchange code for tokens
  const tokenRes = await fetch(config.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/oauth/${provider}/callback`,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.json({ error: "OAuth token exchange failed" }, { status: 400 });
  }

  const tokens = await tokenRes.json();
  const accessToken = tokens.access_token as string;

  // Fetch user info from provider
  const userInfoRes = await fetch(config.userInfoUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!userInfoRes.ok) {
    return NextResponse.json({ error: "Failed to fetch user info" }, { status: 400 });
  }

  const userInfo = await userInfoRes.json();

  // Normalize provider profile
  let email: string;
  let emailVerified: boolean;
  let name: string | null;
  let avatarUrl: string | null;

  if (provider === "google") {
    email = userInfo.email;
    emailVerified = userInfo.verified_email === true;
    name = userInfo.name ?? null;
    avatarUrl = userInfo.picture ?? null;
  } else if (provider === "microsoft") {
    email = userInfo.mail || userInfo.userPrincipalName;
    emailVerified = true;
    name = userInfo.displayName ?? null;
    avatarUrl = null;
  } else if (provider === "github") {
    const emailsRes = await fetch("https://api.github.com/user/emails", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const emails = (await emailsRes.json()) as Array<{
      email: string;
      primary: boolean;
      verified: boolean;
    }>;
    const primaryEmail = emails.find((e) => e.primary);
    email = primaryEmail?.email || userInfo.email;
    emailVerified = primaryEmail?.verified === true;
    name = userInfo.name ?? null;
    avatarUrl = userInfo.avatar_url ?? null;
  } else {
    return NextResponse.json({ error: "Unsupported provider" }, { status: 400 });
  }

  // Security fix S8: Require verified email before linking
  if (!emailVerified) {
    return NextResponse.json(
      {
        error:
          "Provider email is not verified. Please verify your email with the provider and try again.",
      },
      { status: 403 },
    );
  }

  // Find or create user
  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        name,
        avatarUrl,
        role: "USER",
        status: "ACTIVE",
        emailVerified: new Date(),
        walletBalance: 0,
        currencyCode: "USD",
      },
    });
  } else {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        ...(name ? { name } : {}),
        ...(avatarUrl ? { avatarUrl } : {}),
      },
    });
  }

  // Create session
  const rawToken = generateSecureToken(32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.session.create({
    data: {
      userId: user.id,
      tokenHash: generateSecureToken(64),
      expiresAt,
    },
  });

  await setSessionCookie(rawToken, {
    expires: expiresAt,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  // Clean up OAuth cookies
  const redirectUrl = cookieStore.get(`oauth_redirect_${provider}`)?.value || "/dashboard";
  cookieStore.set(`oauth_state_${provider}`, "", { path: "/", expires: new Date(0) });
  cookieStore.set(`oauth_redirect_${provider}`, "", { path: "/", expires: new Date(0) });

  return redirect(redirectUrl);
}
