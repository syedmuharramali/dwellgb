import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ChevronLeft, Eye, Lock } from '@/components/icons';
import api, { apiError } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { Spinner } from '../components/ui/Spinner';

const STRONG = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;

// Password input with a show/hide button. Used for both the new and the confirm field.
function PasswordField({ label, value, onChange, autoComplete, placeholder, hint }) {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          required
          minLength={8}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="input text-base pe-12"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
          aria-pressed={visible}
          className="absolute inset-y-0 end-1.5 my-auto grid h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-sunken hover:text-ink"
        >
          {visible ? (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22" />
              <path d="M14.12 14.12a3 3 0 11-4.24-4.24" />
            </svg>
          ) : (
            <Eye className="h-5 w-5" />
          )}
        </button>
      </div>
      {hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export default function ResetPassword() {
  const { t } = useLanguage();
  useDocumentTitle(t('auth.resetTitle'));
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!STRONG.test(password)) return setError(t('auth.errPassword'));
    if (password !== confirm) return setError(t('auth.errMismatch'));

    setBusy(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      toast.success(t('auth.resetDone'));
      navigate('/login', { replace: true });
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100dvh-4rem)] place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/login" className="inline-flex items-center gap-1 text-sm font-medium text-ink-2 hover:text-ink">
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" /> {t('auth.backToLogin')}
        </Link>

        <div className="mt-6 rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8">
          {!token ? (
            <div className="text-center">
              <h1 className="text-2xl font-bold tracking-tight">{t('auth.resetInvalidTitle')}</h1>
              <p className="mt-2 text-[15px] text-ink-2">{t('auth.resetInvalid')}</p>
              <Link to="/forgot-password" className="btn btn-ink mt-6 w-full">{t('auth.forgotLink')}</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-pine-50 text-pine">
                  <Lock className="h-6 w-6" />
                </span>
                <h1 className="mt-4 text-2xl font-bold tracking-tight">{t('auth.resetTitle')}</h1>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{t('auth.resetText')}</p>
              </div>

              <PasswordField
                label={t('settings.newPassword')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                placeholder={t('auth.passwordPlaceholder')}
                hint={t('auth.passwordHint')}
              />

              <PasswordField
                label={t('auth.confirmPassword')}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
              />

              {error && <p className="text-sm text-danger" role="alert">{error}</p>}

              <button type="submit" className="btn btn-ink btn-lg w-full" disabled={busy}>
                {busy ? <Spinner /> : t('auth.resetSubmit')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}