import type { ReactNode } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Brand / Visual */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden">
        {/* Background with gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-navy-800" />

        {/* Decorative pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        {/* Gold accent line */}
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-gold-400 via-gold-500 to-gold-600" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 xl:p-16 w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-gold">
              <span className="text-white font-display font-bold text-lg">P</span>
            </div>
            <span className="text-2xl font-display font-semibold text-slate-50">
              ProBook
            </span>
          </div>

          {/* Main content */}
          <div className="flex-1 flex flex-col justify-center max-w-lg">
            <div className="line-gold mb-8" />

            <h1 className="font-display text-4xl xl:text-5xl font-semibold leading-tight mb-6">
              <span className="text-slate-50">Simplifiez votre gestion,</span>
              <br />
              <span className="text-gradient-gold">développez votre activité</span>
            </h1>

            <p className="text-lg text-slate-200 leading-relaxed mb-10">
              ProBook vous offre tous les outils pour gérer vos clients,
              rendez-vous et devis en toute simplicité.
            </p>

            {/* Features */}
            <div className="space-y-4">
              {[
                { icon: '📅', text: 'Gestion des rendez-vous' },
                { icon: '👥', text: 'Fichier clients complet' },
                { icon: '📄', text: 'Devis et facturation' },
              ].map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <span className="text-2xl">{feature.icon}</span>
                  <span className="font-medium text-slate-100">{feature.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="text-sm text-slate-400">
            © {new Date().getFullYear()} ProBook. Tous droits réservés.
          </div>
        </div>

        {/* Decorative shapes */}
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-gold-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/4 -right-16 w-64 h-64 bg-gold-500/5 rounded-full blur-2xl" />
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 xl:w-[45%] flex items-center justify-center p-6 sm:p-8 lg:p-12 bg-background">
        <div className="w-full max-w-md animate-fade-in-up">
          {children}
        </div>
      </div>
    </div>
  );
}
