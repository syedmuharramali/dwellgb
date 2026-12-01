import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ChevronLeft, CircleCheck, Mail } from '@/components/icons';
import api, { apiError } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { Spinner } from '../components/ui/Spinner';

export default function ForgotPassword() {
  const { t } = useLanguage();
  useDocumentTitle(t('auth.forgotTitle'));
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim() });
      setSent(true);
    } catch (err) {
      toast.error(apiError(err));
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
          {sent ? (
            <div className="py-4 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-success-50 text-success">
                <CircleCheck className="h-7 w-7" />
              </span>
              <h1 className="mt-5 text-2xl font-bold tracking-tight">{t('auth.forgotSentTitle')}</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{t('auth.forgotSent')}</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-pine-50 text-pine">
                  <Mail className="h-6 w-6" />
                </span>
                <h1 className="mt-4 text-2xl font-bold tracking-tight">{t('auth.forgotTitle')}</h1>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{t('auth.forgotText')}</p>
              </div>

              <label className="block">
                <span className="label">{t('auth.email')}</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  className="input text-base"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              <button type="submit" className="btn btn-ink btn-lg w-full" disabled={busy}>
                {busy ? <Spinner /> : t('auth.forgotSubmit')}
              </button>
            </form>
          )}
        </div>

        <p className="mt-5 text-center text-sm text-muted">
          {t('auth.noEmailHelp')}{' '}
          <Link to="/contact" className="font-semibold text-ink underline underline-offset-4">{t('nav.contact')}</Link>
        </p>
      </div>
    </div>
  );
}