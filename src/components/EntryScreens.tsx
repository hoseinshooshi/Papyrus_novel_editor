import React from 'react';
import { AlertCircle, Cloud, Laptop, LockKeyhole, ShieldCheck } from 'lucide-react';
import { PapyrusLogo } from './PapyrusLogo';

interface LoginScreenProps {
  onSignIn: () => void;
  isSigningIn: boolean;
  canSignIn: boolean;
  error?: string | null;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onSignIn,
  isSigningIn,
  canSignIn,
  error
}) => (
  <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#f5f1e6] px-4 py-10 text-[#4a3f35]">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-60"
      style={{
        backgroundImage: 'radial-gradient(#d7cebd 0.8px, transparent 0.8px)',
        backgroundSize: '18px 18px'
      }}
    />
    <section className="relative z-10 w-full max-w-[540px] rounded-[26px] border border-[#ded5c4] bg-[#fffcf5] px-7 py-9 shadow-[0_18px_55px_rgba(74,63,53,0.12)] sm:px-10 sm:py-11">
      <div className="flex items-center justify-center gap-3">
        <PapyrusLogo size="md" variant="light" />
        <div className="min-w-0">
          <h1 className="font-serif text-[25px] font-bold leading-none tracking-[0.12em] text-[#2c251d]">
            PAPYRUS
          </h1>
          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#988b78]">
            NOVELIST STUDIO
          </p>
        </div>
      </div>

      <div className="mx-auto mt-8 flex h-[142px] max-w-[360px] items-center justify-center overflow-hidden rounded-2xl border border-[#eaded4] bg-[#f7e8e7]">
        <div className="relative h-full w-full">
          <div className="absolute -left-7 top-8 h-24 w-24 rounded-full bg-[#e8a4a9]/70" />
          <div className="absolute left-[22%] top-0 h-full w-[18%] bg-[#f2bfc1]" />
          <div className="absolute left-[42%] top-0 h-full w-[18%] bg-[#e98d98]" />
          <div className="absolute right-[18%] top-0 h-full w-[18%] bg-[#f4c9c8]" />
          <div className="absolute -right-7 bottom-7 h-24 w-24 rounded-full bg-[#e8a4a9]/70" />
          <div className="absolute inset-0 flex items-center justify-center gap-1">
            <span className="h-10 w-10 rounded-full bg-[#342b31]" />
            <span className="h-0 w-0 border-y-[18px] border-y-transparent border-l-[22px] border-l-[#342b31]" />
            <span className="h-0 w-0 border-y-[14px] border-y-transparent border-l-[17px] border-l-[#342b31]" />
            <span className="h-0 w-0 border-y-[10px] border-y-transparent border-l-[12px] border-l-[#342b31]" />
          </div>
        </div>
      </div>

      <div className="mt-6 text-center">
        <h2 className="font-serif text-[26px] font-bold tracking-tight text-[#342b25]">
          Welcome to Papyrus
        </h2>
        <p className="mt-2 text-sm text-[#8d806e]">
          Write, organize, and develop your stories.
        </p>
      </div>

      <div className="mt-7 space-y-3 rounded-2xl border border-[#e9e1d3] bg-[#f4efe4] px-4 py-4 text-[13px] text-[#716553]">
        <div className="flex items-center gap-3">
          <Cloud className="h-4 w-4 shrink-0 text-[#78a6b0]" />
          <span>Automatic cloud backup &amp; real-time sync</span>
        </div>
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#78a58a]" />
          <span>Private and isolated user storage</span>
        </div>
        <div className="flex items-center gap-3">
          <LockKeyhole className="h-4 w-4 shrink-0 text-[#b58a78]" />
          <span>Your workspace is protected by secure sign-in</span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-xl border border-[#d9a8a0] bg-[#fff0ed] px-3 py-2.5 text-left text-xs leading-relaxed text-[#8d3f35]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!canSignIn && !error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-[#d9c9a7] bg-[#fbf4df] px-3 py-2.5 text-xs leading-relaxed text-[#78613b]"
        >
          Sign-in is temporarily unavailable because the Appwrite connection is not configured.
        </div>
      )}

      <button
        type="button"
        onClick={onSignIn}
        disabled={!canSignIn || isSigningIn}
        className="mt-7 flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#2c251f] px-5 py-3 text-sm font-semibold text-white shadow-[0_5px_12px_rgba(44,37,31,0.16)] transition hover:bg-[#44382e] disabled:cursor-not-allowed disabled:opacity-55"
      >
        <span className="font-bold text-[18px] text-[#8ab4f8]">G</span>
        <span>{isSigningIn ? 'Connecting to Google…' : 'Continue with Google'}</span>
      </button>
      <p className="mt-4 text-center text-xs text-[#9b907e]">
        Sign in with your Google account to continue.
      </p>
    </section>
  </main>
);

export const DesktopRequiredScreen: React.FC = () => (
  <main className="flex min-h-screen w-full items-center justify-center bg-[#f5f1e6] px-6 py-12 text-[#4a3f35]">
    <section className="w-full max-w-[520px] rounded-[26px] border border-[#ded5c4] bg-[#fffcf5] px-7 py-10 text-center shadow-[0_18px_55px_rgba(74,63,53,0.12)] sm:px-10">
      <div className="flex justify-center">
        <PapyrusLogo size="md" variant="light" />
      </div>
      <div className="mx-auto mt-8 flex h-24 w-24 items-center justify-center rounded-3xl border border-[#e3d8c6] bg-[#f2ecdf]">
        <Laptop className="h-12 w-12 stroke-[1.35] text-[#947b5c]" />
      </div>
      <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#a18d70]">
        PAPYRUS
      </p>
      <h1 className="mt-2 font-serif text-[27px] font-bold tracking-tight text-[#342b25]">
        Welcome to Papyrus
      </h1>
      <p className="mx-auto mt-4 max-w-[390px] text-sm leading-7 text-[#756957]">
        For the best experience, please use Papyrus on a desktop or laptop.
      </p>
      <p className="mx-auto mt-2 max-w-[390px] text-xs leading-6 text-[#958875]">
        Papyrus is currently optimized for larger screens to provide a better writing and task management experience.
      </p>
    </section>
  </main>
);

export const PapyrusLoadingScreen: React.FC = () => (
  <main className="flex min-h-screen w-full items-center justify-center bg-[#f5f1e6] text-[#4a3f35]">
    <div className="flex flex-col items-center gap-4">
      <PapyrusLogo size="md" variant="light" motion="loading" />
      <p className="text-sm text-[#8d806e]">Checking your secure Papyrus session…</p>
    </div>
  </main>
);
