/**
 * Field rules for the auth forms.
 *
 * The password is the only sign-in factor (no MFA), so every NEW password —
 * at sign-up and after recovery — must be at least 15 characters. Sign-in
 * itself only requires a non-empty password, so accounts created under the
 * old 6/8-character rule keep working.
 *
 * Keep in sync with Supabase → Authentication → Policies → "Minimum password
 * length" (set it to the same value; the server is the enforcing side).
 */
export const NEW_PASSWORD_MIN = 15;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function emailError(email: string): string | null {
  const value = email.trim();
  if (!value) return 'Elektron pochtani kiriting.';
  if (!EMAIL_RE.test(value)) return 'Elektron pochta manzili notoʻgʻri. Masalan: ism@pochta.uz';
  return null;
}

export function requiredPasswordError(password: string): string | null {
  return password ? null : 'Parolni kiriting.';
}

export function newPasswordError(password: string, min: number): string | null {
  if (!password) return 'Parolni kiriting.';
  // Count characters as the learner sees them (code points), like the live counter.
  if ([...password].length < min) return `Parol kamida ${min} ta belgidan iborat boʻlsin.`;
  return null;
}

export function confirmPasswordError(password: string, confirm: string): string | null {
  if (!confirm) return 'Parolni qayta kiriting.';
  if (password !== confirm) return 'Parollar mos kelmadi.';
  return null;
}

export function nameError(name: string): string | null {
  return name.trim() ? null : 'Ismingizni kiriting.';
}

export type AuthField = 'email' | 'password' | 'form';

export interface AuthErrorView {
  field: AuthField;
  message: string;
  /** Set when the UI should offer a follow-up action. */
  code?: 'email_taken';
}

/** Supabase auth error → Uzbek message, attached to the field it concerns. */
export function translateAuthError(raw: string | undefined, status?: number): AuthErrorView {
  const msg = (raw ?? '').toLowerCase();
  if (status === 429 || msg.includes('rate limit') || msg.includes('too many')) {
    return { field: 'form', message: 'Urinishlar juda koʻp. Bir necha daqiqadan keyin qayta urinib koʻring.' };
  }
  if (msg.includes('invalid login credentials') || msg.includes('invalid_grant')) {
    return { field: 'form', message: 'Elektron pochta yoki parol notoʻgʻri.' };
  }
  if (msg.includes('email not confirmed')) {
    return { field: 'email', message: 'Pochta hali tasdiqlanmagan. Pochtangizdagi havolani oching.' };
  }
  if (msg.includes('already registered') || msg.includes('already exists')) {
    // Deliberately not "this email is registered": offer the two next steps instead.
    return {
      field: 'form',
      message: 'Hisob yaratilmadi. Agar bu pochta bilan avval roʻyxatdan oʻtgan boʻlsangiz, tizimga kiring yoki parolni tiklang.',
      code: 'email_taken',
    };
  }
  if (msg.includes('invalid') && msg.includes('email')) {
    return { field: 'email', message: 'Elektron pochta manzili notoʻgʻri.' };
  }
  if (msg.includes('should be different')) {
    return { field: 'password', message: 'Yangi parol eskisidan farq qilishi kerak.' };
  }
  if (msg.includes('password')) {
    return { field: 'password', message: 'Parol talabga javob bermaydi. Uzunroq parol tanlang: harf va raqamlar aralash.' };
  }
  if (msg.includes('fetch') || msg.includes('network')) {
    return { field: 'form', message: 'Internet aloqasi yoʻq. Aloqani tekshirib, qayta urinib koʻring.' };
  }
  return { field: 'form', message: 'Soʻrov bajarilmadi. Qayta urinib koʻring.' };
}
