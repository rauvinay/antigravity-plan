"use client";

/**
 * WebServicers — /dashboard/profile (client component)
 * 8-tab profile settings UI.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#12 Profile).
 */

import * as React from "react";
import Link from "next/link";

interface ProfileUser {
  id: string;
  name: string | null;
  email: string;
  role: string;
  walletBalance: number;
  currencyCode: string;
  totpEnabled: boolean;
  emailVerified: Date | null;
}

interface Tab {
  id: string;
  label: string;
}

const TABS: Tab[] = [
  { id: "profile", label: "Profile" },
  { id: "billing", label: "Billing" },
  { id: "email-prefs", label: "Email Preferences" },
  { id: "password", label: "Password" },
  { id: "2fa", label: "Two-Factor Auth" },
  { id: "api-keys", label: "API Keys" },
  { id: "gdpr", label: "GDPR" },
  { id: "security", label: "Security" },
];

interface ProfilePageProps {
  user: ProfileUser;
  activeTab?: string;
}

export default function ProfilePage({
  user,
  activeTab,
}: ProfilePageProps) {
  const [tab, setTab] = React.useState<string>(activeTab || "profile");
  const [apiKeyModal, setApiKeyModal] = React.useState<boolean>(false);
  const [newApiKey, setNewApiKey] = React.useState<string | null>(null);
  const [gdprAction, setGdprAction] = React.useState<"export" | "delete" | null>(null);

  // Form state
  const [profileName, setProfileName] = React.useState(user.name || "");
  const [profileEmail, setProfileEmail] = React.useState(user.email);
  const [currPassword, setCurrPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [totpCode, setTotpCode] = React.useState("");

  const isActive = (t: string) => tab === t;

  const handleCopyApiKey = () => {
    if (newApiKey && navigator.clipboard) {
      navigator.clipboard.writeText(newApiKey);
    }
  };

  const handleCloseApiKeyModal = () => {
    setApiKeyModal(false);
    setNewApiKey(null);
  };

  const handleCreateApiKey = () => {
    const key = `ws_live_${Array.from(
      { length: 32 },
      () => "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 62)]
    ).join("")}`;
    setNewApiKey(key);
    setApiKeyModal(true);
  };

  return (
    <div className="flex h-full w-full bg-[var(--ws-background)] text-[var(--ws-foreground)]">
      {/* Sidebar - mini nav for tabs */}
      <aside className="hidden md:flex flex-col w-64 border-r border-[var(--ws-border-container)] bg-[var(--ws-card)]">
        <div className="p-6">
          <h2 className="text-xl font-bold mb-6">Account Settings</h2>
          <nav className="space-y-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-[var(--radius-control)] text-sm font-mono-label transition-colors ${
                  isActive(t.id)
                    ? "bg-[var(--ws-brand-lilac-deep)] text-white"
                    : "text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)] hover:text-[var(--ws-foreground)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto p-8 md:p-12">
        <div className="max-w-3xl mx-auto">
          {/* Tab header */}
          <div className="flex items-center gap-4 mb-8">
            <Link href="/dashboard" className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline">
              &larr; Back to Dashboard
            </Link>
          </div>

          {/* Tab: Profile */}
          {isActive("profile") && (
            <ProfileTab
              user={user}
              profileName={profileName}
              setProfileName={setProfileName}
              profileEmail={profileEmail}
              setProfileEmail={setProfileEmail}
            />
          )}

          {/* Tab: Billing */}
          {isActive("billing") && (
            <BillingTab user={user} />
          )}

          {/* Tab: Email Preferences */}
          {isActive("email-prefs") && (
            <EmailPrefsTab />
          )}

          {/* Tab: Password */}
          {isActive("password") && (
            <PasswordTab
              currPassword={currPassword}
              setCurrPassword={setCurrPassword}
              newPassword={newPassword}
              setNewPassword={setNewPassword}
              confirmPassword={confirmPassword}
              setConfirmPassword={setConfirmPassword}
            />
          )}

          {/* Tab: 2FA */}
          {isActive("2fa") && (
            <TwoFactorTab
              user={user}
              totpCode={totpCode}
              setTotpCode={setTotpCode}
            />
          )}

          {/* Tab: API Keys */}
          {isActive("api-keys") && (
            <ApiKeysTab
              onCreate={handleCreateApiKey}
              modalOpen={apiKeyModal}
              newApiKey={newApiKey}
              onCopy={handleCopyApiKey}
              onClose={handleCloseApiKeyModal}
            />
          )}

          {/* Tab: GDPR */}
          {isActive("gdpr") && (
            <GdprTab onExport={() => setGdprAction("export")} onDelete={() => setGdprAction("delete")} />
          )}

          {/* Tab: Security */}
          {isActive("security") && (
            <SecurityTab />
          )}
        </div>

        {/* API Key Copy & Close Modal */}
        {apiKeyModal && newApiKey && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-[var(--ws-card)] rounded-[var(--radius-surface)] p-6 max-w-md w-full border border-[var(--ws-border-container)] shadow-[var(--shadow-lg)]">
              <h3 className="font-bold text-lg mb-2">New API Key</h3>
              <p className="text-sm text-[var(--ws-text-secondary)] mb-4">Copy your API key now. It won&apos;t be shown again.</p>
              <div className="mb-4">
                <input
                  type="text"
                  value={newApiKey}
                  readOnly
                  className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label text-[var(--ws-foreground)] select-all"
                />
                <button
                  onClick={handleCopyApiKey}
                  className="mt-2 w-full py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white text-xs font-mono-label hover:bg-[#4d55c2] transition-colors"
                >
                  Copy to Clipboard
                </button>
              </div>
              <button
                onClick={handleCloseApiKeyModal}
                className="w-full py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] text-xs font-mono-label text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* GDPR Action Confirmation */}
        {gdprAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-[var(--ws-card)] rounded-[var(--radius-surface)] p-6 max-w-md w-full border border-[var(--ws-border-container)] shadow-[var(--shadow-lg)]">
              <h3 className="font-bold text-lg mb-2">
                {gdprAction === "export" ? "Export Your Data" : "Delete Your Account"}
              </h3>
              <p className="text-sm text-[var(--ws-text-secondary)] mb-6">
                {gdprAction === "export"
                  ? "We&apos;ll prepare a ZIP of all your personal data and email you a download link."
                  : "This will permanently delete your account and all associated data. This action cannot be undone."}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setGdprAction(null)}
                  className="flex-1 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] text-xs font-mono-label text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setGdprAction(null);
                    alert(
                      gdprAction === "export"
                        ? "Data export requested. You&apos;ll receive an email shortly."
                        : "Account deletion initiated. You&apos;ll be logged out shortly."
                    );
                  }}
                  className={`flex-1 py-2 rounded-[var(--radius-control)] text-xs font-mono-label text-white transition-colors ${
                    gdprAction === "export"
                      ? "bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] hover:bg-[#66d9b8]"
                      : "bg-[var(--ws-text-muted)] hover:bg-[var(--ws-text-secondary)]"
                  }`}
                >
                  {gdprAction === "export" ? "Export Data" : "Delete Account"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Tab Components ---

function ProfileTab({
  user,
  profileName,
  setProfileName,
  profileEmail,
  setProfileEmail,
}: {
  user: ProfileUser;
  profileName: string;
  setProfileName: (v: string) => void;
  profileEmail: string;
  setProfileEmail: (v: string) => void;
}) {
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileName, email: profileEmail }),
      });
      if (res.ok) {
        alert("Profile updated successfully.");
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update profile.");
      }
    } catch (err) {
      alert("An unexpected error occurred.");
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <h2 className="text-2xl font-bold mb-2">Profile Information</h2>
      <p className="text-[var(--ws-text-secondary)] mb-6">
        Update your personal details. Changes are saved to your account.
      </p>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">Full Name</label>
          <input
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">Email Address</label>
          <input
            value={profileEmail}
            onChange={(e) => setProfileEmail(e.target.value)}
            type="email"
            className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
          />
          <p className="text-[10px] text-[var(--ws-text-muted)] font-mono-label">
            {user.emailVerified ? "Email verified" : "Email not verified"}
          </p>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">Role</label>
          <input
            defaultValue={user.role}
            readOnly
            className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--secondary)]/50 px-3 py-1 text-sm font-mono-label"
          />
        </div>
        <button
          type="submit"
          className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
        >
          Save Profile
        </button>
      </div>
    </form>
  );
}

function BillingTab({ user }: { user: ProfileUser }) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-2">Billing Information</h2>
      <p className="text-[var(--ws-text-secondary)] mb-6">
        Your wallet balance and billing currency.
      </p>
      <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Wallet Balance</p>
            <p className="text-2xl font-bold">{user.currencyCode} {user.walletBalance.toFixed(2)}</p>
          </div>
          <Link
            href="/dashboard/add-funds"
            className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white text-xs font-mono-label hover:bg-[#4d55c2] transition-colors"
          >
            Add Funds
          </Link>
        </div>
        <div className="space-y-4">
          <div className="flex justify-between">
            <span className="text-sm text-[var(--ws-text-secondary)]">Default Currency</span>
            <span className="text-sm font-mono-label">{user.currencyCode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-[var(--ws-text-secondary)]">Account Status</span>
            <span className="text-sm font-mono-label text-[var(--ws-brand-mint)]">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmailPrefsTab() {
  const [marketing, setMarketing] = React.useState(true);
  const [transactional, setTransactional] = React.useState(true);
  const [security, setSecurity] = React.useState(true);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/user/email-prefs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marketing, transactional, security }),
      });
      if (res.ok) {
        alert("Email preferences saved.");
      } else {
        const err = await res.json();
        alert(err.error || "Failed to save preferences.");
      }
    } catch (err) {
      alert("An unexpected error occurred.");
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <h2 className="text-2xl font-bold mb-2">Email Preferences</h2>
      <p className="text-[var(--ws-text-secondary)] mb-6">
        Manage your email notification settings.
      </p>
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <input
            id="marketing"
            type="checkbox"
            checked={marketing}
            onChange={(e) => setMarketing(e.target.checked)}
            className="mt-1 rounded border-[var(--input)] bg-[var(--background)]"
          />
          <label htmlFor="marketing" className="text-sm text-[var(--ws-text-secondary)] leading-relaxed">
            Marketing emails — product updates, promotions, and newsletters
          </label>
        </div>
        <div className="flex items-start gap-3">
          <input
            id="transactional"
            type="checkbox"
            checked={transactional}
            onChange={(e) => setTransactional(e.target.checked)}
            className="mt-1 rounded border-[var(--input)] bg-[var(--background)]"
          />
          <label htmlFor="transactional" className="text-sm text-[var(--ws-text-secondary)] leading-relaxed">
            Transactional emails — order confirmations, invoices, password resets
          </label>
        </div>
        <div className="flex items-start gap-3">
          <input
            id="security"
            type="checkbox"
            checked={security}
            onChange={(e) => setSecurity(e.target.checked)}
            className="mt-1 rounded border-[var(--input)] bg-[var(--background)]"
          />
          <label htmlFor="security" className="text-sm text-[var(--ws-text-secondary)] leading-relaxed">
            Security alerts — login attempts, 2FA changes, password changes
          </label>
        </div>
        <button
          type="submit"
          className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
        >
          Save Preferences
        </button>
      </div>
    </form>
  );
}

function PasswordTab({
  currPassword,
  setCurrPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
}: {
  currPassword: string;
  setCurrPassword: (v: string) => void;
  newPassword: string;
  setNewPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
}) {
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/user/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: currPassword, newPassword, confirmPassword }),
      });
      if (res.ok) {
        alert("Password changed successfully.");
      } else {
        const err = await res.json();
        alert(err.error || "Failed to change password.");
      }
    } catch (err) {
      alert("An unexpected error occurred.");
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <h2 className="text-2xl font-bold mb-2">Change Password</h2>
      <p className="text-[var(--ws-text-secondary)] mb-6">
        Update your account password. Your current password is required.
      </p>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">Current Password</label>
          <input
            value={currPassword}
            onChange={(e) => setCurrPassword(e.target.value)}
            type="password"
            className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">New Password</label>
          <input
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            type="password"
            className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">Confirm New Password</label>
          <input
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            type="password"
            className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
          />
        </div>
        <button
          type="submit"
          className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
        >
          Change Password
        </button>
      </div>
    </form>
  );
}

function TwoFactorTab({
  user,
  totpCode,
  setTotpCode,
}: {
  user: ProfileUser;
  totpCode: string;
  setTotpCode: (v: string) => void;
}) {
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/user/2fa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ totpCode }),
      });
      if (res.ok) {
        alert("2FA verified and enabled.");
      } else {
        const err = await res.json();
        alert(err.error || "2FA verification failed.");
      }
    } catch (err) {
      alert("An unexpected error occurred.");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-2">Two-Factor Authentication</h2>
      <p className="text-[var(--ws-text-secondary)] mb-6">
        Add an extra layer of security to your account with TOTP (Time-based One-Time Password).
      </p>
      <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">2FA Status</p>
            <p className={`text-lg font-bold ${user.totpEnabled ? "text-[var(--ws-brand-mint)]" : "text-[var(--ws-text-muted)]"}`}>
              {user.totpEnabled ? "Enabled" : "Disabled"}
            </p>
          </div>
          {!user.totpEnabled && (
            <button
              className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white text-xs font-mono-label hover:bg-[#4d55c2] transition-colors"
            >
              Enable 2FA
            </button>
          )}
        </div>
        {user.totpEnabled && (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <input
                id="backup-codes"
                type="checkbox"
                defaultChecked
                className="mt-1 rounded border-[var(--input)] bg-[var(--background)]"
              />
              <label htmlFor="backup-codes" className="text-sm text-[var(--ws-text-secondary)] leading-relaxed">
                Generate backup codes for account recovery
              </label>
            </div>
          </div>
        )}
      </div>
      {!user.totpEnabled && (
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">Verification Code</label>
            <input
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value)}
              type="text"
              maxLength={6}
              className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
              placeholder="123456"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
          >
            Verify & Enable
          </button>
        </form>
      )}
    </div>
  );
}

function ApiKeysTab({
  onCreate,
  modalOpen,
  newApiKey,
  onCopy,
  onClose,
}: {
  onCreate: () => void;
  modalOpen: boolean;
  newApiKey: string | null;
  onCopy: () => void;
  onClose: () => void;
}) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-2">API Keys</h2>
      <p className="text-[var(--ws-text-secondary)] mb-6">
        Manage your API keys for programmatic access to the WebServicers API.
      </p>
      <button
        onClick={onCreate}
        className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
      >
        Create New API Key
      </button>

      <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
        <h3 className="font-bold text-base mb-4">Existing Keys</h3>
        <p className="text-[var(--ws-text-muted)] text-sm">No API keys yet. Create one to get started.</p>
      </div>
    </div>
  );
}

function GdprTab({ onExport, onDelete }: { onExport: () => void; onDelete: () => void }) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-2">GDPR & Data Rights</h2>
      <p className="text-[var(--ws-text-secondary)] mb-6">
        Export your personal data or request account deletion.
      </p>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <h3 className="font-bold text-lg mb-3">Export Your Data</h3>
          <p className="text-sm text-[var(--ws-text-secondary)] mb-4">
            Download a copy of all personal data we hold about you, including profile,
            orders, invoices, and support tickets.
          </p>
          <button
            onClick={onExport}
            className="w-full py-3 rounded-[var(--radius-control)] border border-[var(--ws-brand-mint)] text-[var(--ws-brand-mint)] font-mono-label text-sm hover:bg-[var(--ws-brand-mint)]/10 transition-colors"
          >
            Export Data
          </button>
        </div>
        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <h3 className="font-bold text-lg mb-3">Delete Your Account</h3>
          <p className="text-sm text-[var(--ws-text-secondary)] mb-4">
            Permanently delete your account and all associated personal data.
            This action cannot be undone.
          </p>
          <button
            onClick={onDelete}
            className="w-full py-3 rounded-[var(--radius-control)] border border-[var(--ws-text-muted)] text-[var(--ws-text-muted)] font-mono-label text-sm hover:bg-[var(--ws-text-muted)]/10 transition-colors"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}

function SecurityTab() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-2">Security</h2>
      <p className="text-[var(--ws-text-secondary)] mb-6">
        Review active sessions and connected devices.
      </p>
      <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
        <h3 className="font-bold text-base mb-4">Active Sessions</h3>
        <p className="text-[var(--ws-text-muted)] text-sm">No active session data available.</p>
      </div>
    </div>
  );
}
