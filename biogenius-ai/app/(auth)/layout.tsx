import { Logo } from "@/components/logo";
import { RobotMascot } from "@/components/art";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-line bg-gradient-to-br from-brand/15 via-bg to-violet/15 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <Logo />
        <div className="relative">
          <RobotMascot className="mx-auto w-64 animate-float" />
          <h2 className="mt-6 text-center font-display text-3xl font-bold text-ink">Біл. Зертте. Тәжірибе жаса. Дәлелде.</h2>
          <p className="mt-3 text-center text-ink-3">7–11 сынып оқушылары мен биология мұғалімдеріне арналған цифрлық экожүйе.</p>
        </div>
        <p className="text-xs text-ink-4">© BIOGENIUS AI</p>
      </div>
      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          {children}
        </div>
      </div>
    </div>
  );
}
