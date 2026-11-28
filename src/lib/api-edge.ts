/**
 * src/lib/api-edge.ts
 * Type-safe client helpers for interacting with Wefik World Supabase Edge Functions.
 */

import { getSupabaseConfig } from './supabase/config';

function getEdgeBase(): { url: string; anonKey: string } {
  return getSupabaseConfig();
}

async function safeParseJson<T = Record<string, unknown>>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export interface EmailCheckResult {
  registered: boolean;
  confirmed: boolean;
  has_password: boolean;
  oauth_providers: string[];
}

export interface EmailValidateResult {
  ok: boolean;
  reason?: string;
}

export async function checkEmailRegistered(email: string): Promise<EmailCheckResult> {
  const { url: supabaseUrl, anonKey: supabaseAnonKey } = getEdgeBase();
  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('placeholder')) {
    return { registered: false, confirmed: false, has_password: false, oauth_providers: [] };
  }

  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/auth-check-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });

    if (!res.ok) {
      // In case of rate limit (429) or error, default defensively
      console.warn(`auth-check-email returned HTTP ${res.status}`);
      return { registered: false, confirmed: false, has_password: false, oauth_providers: [] };
    }

    return (await safeParseJson<EmailCheckResult>(res)) ?? {
      registered: false,
      confirmed: false,
      has_password: false,
      oauth_providers: [],
    };
  } catch (err) {
    console.warn('auth-check-email network error, fallback:', err);
    return { registered: false, confirmed: false, has_password: false, oauth_providers: [] };
  }
}

export async function validateEmailDomain(email: string): Promise<EmailValidateResult> {
  const { url: supabaseUrl, anonKey: supabaseAnonKey } = getEdgeBase();
  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('placeholder')) {
    const domain = email.split('@')[1]?.toLowerCase();
    if (['mailinator.com', 'tempmail.com', '10minutemail.com', 'trashmail.com'].includes(domain)) {
      return { ok: false, reason: 'Disposable or temporary email addresses are not permitted.' };
    }
    return { ok: true };
  }

  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/auth-validate-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });

    if (!res.ok) {
      console.warn(`auth-validate-email returned HTTP ${res.status}`);
      return { ok: true }; // Fail-open
    }

    return (await safeParseJson<EmailValidateResult>(res)) ?? { ok: true };
  } catch (err) {
    console.warn('auth-validate-email network error, fail-open:', err);
    return { ok: true };
  }
}

export async function requestRecoveryReset(accountEmail: string, recoveryEmail: string): Promise<{ ok: boolean; message: string }> {
  try {
    const { url: supabaseUrl, anonKey: supabaseAnonKey } = getEdgeBase();
    const res = await fetch(`${supabaseUrl}/functions/v1/auth-recovery-reset`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({
        account_email: accountEmail.trim().toLowerCase(),
        recovery_email: recoveryEmail.trim().toLowerCase(),
      }),
    });

    const data = (await safeParseJson<{ message?: string; error?: string }>(res)) ?? {};
    return {
      ok: res.ok,
      message: data.message || data.error || 'If an account exists with this verified recovery email, a password reset link has been dispatched.',
    };
  } catch {
    return {
      ok: true,
      message: 'If an account exists with this verified recovery email, a password reset link has been dispatched.',
    };
  }
}

export async function requestMfaReset(accountEmail: string): Promise<{ ok: boolean; message: string }> {
  try {
    const { url: supabaseUrl, anonKey: supabaseAnonKey } = getEdgeBase();
    const res = await fetch(`${supabaseUrl}/functions/v1/auth-mfa-reset-request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({ account_email: accountEmail.trim().toLowerCase() }),
    });

    const data = (await safeParseJson<{ message?: string; error?: string }>(res)) ?? {};
    return {
      ok: res.ok,
      message: data.message || data.error || 'If a verified recovery email exists, a 6-digit code has been sent.',
    };
  } catch {
    return {
      ok: false,
      message: 'Service temporarily unavailable. Please try again shortly.',
    };
  }
}

export async function confirmMfaReset(accountEmail: string, code: string): Promise<{ ok: boolean; message: string; error?: string }> {
  try {
    const { url: supabaseUrl, anonKey: supabaseAnonKey } = getEdgeBase();
    const res = await fetch(`${supabaseUrl}/functions/v1/auth-mfa-reset-confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({
        account_email: accountEmail.trim().toLowerCase(),
        code: code.trim(),
      }),
    });

    const data = (await safeParseJson<{ message?: string; error?: string }>(res)) ?? {};
    return {
      ok: res.ok,
      message: data.message || '',
      error: data.error,
    };
  } catch {
    return {
      ok: false,
      message: '',
      error: 'Network connection error. Please try again.',
    };
  }
}

export async function requestRecoveryEmailOtp(recoveryEmail: string, accessToken: string): Promise<{ ok: boolean; message?: string; error?: string }> {
  try {
    const { url: supabaseUrl, anonKey: supabaseAnonKey } = getEdgeBase();
    const res = await fetch(`${supabaseUrl}/functions/v1/auth-recovery-email-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ action: 'request', recovery_email: recoveryEmail.trim().toLowerCase() }),
    });

    const data = (await safeParseJson<{ message?: string; error?: string }>(res)) ?? {};
    return {
      ok: res.ok,
      message: data.message,
      error: data.error,
    };
  } catch (err: unknown) {
    return { ok: false, error: err instanceof Error ? err.message : 'Request failed' };
  }
}

export async function verifyRecoveryEmailOtp(recoveryEmail: string, code: string, accessToken: string): Promise<{ ok: boolean; message?: string; error?: string }> {
  try {
    const { url: supabaseUrl, anonKey: supabaseAnonKey } = getEdgeBase();
    const res = await fetch(`${supabaseUrl}/functions/v1/auth-recovery-email-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ action: 'verify', recovery_email: recoveryEmail.trim().toLowerCase(), code: code.trim() }),
    });

    const data = (await safeParseJson<{ message?: string; error?: string }>(res)) ?? {};
    return {
      ok: res.ok,
      message: data.message,
      error: data.error,
    };
  } catch (err: unknown) {
    return { ok: false, error: err instanceof Error ? err.message : 'Verification failed' };
  }
}

export async function removeRecoveryEmail(accessToken: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const { url: supabaseUrl, anonKey: supabaseAnonKey } = getEdgeBase();
    const res = await fetch(`${supabaseUrl}/functions/v1/auth-recovery-email-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ action: 'remove' }),
    });

    const data = (await safeParseJson<{ error?: string }>(res)) ?? {};
    return { ok: res.ok, error: data.error };
  } catch (err: unknown) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to remove recovery email' };
  }
}

export async function deleteUserAccount(confirmEmail: string, accessToken: string): Promise<{ ok: boolean; message?: string; error?: string }> {
  try {
    const { url: supabaseUrl, anonKey: supabaseAnonKey } = getEdgeBase();
    const res = await fetch(`${supabaseUrl}/functions/v1/auth-delete-account`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ confirm_email: confirmEmail.trim().toLowerCase() }),
    });

    const data = (await safeParseJson<{ message?: string; error?: string }>(res)) ?? {};
    return {
      ok: res.ok,
      message: data.message,
      error: data.error,
    };
  } catch (err: unknown) {
    return { ok: false, error: err instanceof Error ? err.message : 'Deletion failed' };
  }
}
