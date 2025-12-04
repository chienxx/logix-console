export const LoginAnimation = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-950/40 via-slate-900/10 to-indigo-950/40" />

    <div className="absolute -top-40 left-1/4 h-[24rem] w-[24rem] animate-pulse rounded-full bg-indigo-400/20 blur-3xl" />
    <div className="absolute top-1/4 -left-24 h-[22rem] w-[22rem] animate-[spin_20s_linear_infinite] rounded-full bg-sky-400/15 blur-3xl" />
    <div className="absolute bottom-[-6rem] right-1/4 h-[26rem] w-[26rem] animate-[spin_24s_linear_infinite_reverse] rounded-full bg-purple-500/20 blur-3xl" />

    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(129,140,248,0.15),transparent_65%)] mix-blend-screen" />
  </div>
);
