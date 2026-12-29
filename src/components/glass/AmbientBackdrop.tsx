export function AmbientBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-canvas"
      aria-hidden="true"
    >
      {/* Subtle architectural mineral color washes for matte glass refraction */}
      <div
        className="absolute -left-32 -top-32 h-[34rem] w-[34rem] rounded-full opacity-[0.22] blur-[110px] animate-drift-a"
        style={{ background: "radial-gradient(circle, #0E5A5A 0%, transparent 70%)" }}
      />
      <div
        className="absolute -right-24 top-20 h-[30rem] w-[30rem] rounded-full opacity-[0.16] blur-[105px] animate-drift-b"
        style={{ background: "radial-gradient(circle, #B85D3B 0%, transparent 70%)" }}
      />
      <div
        className="absolute bottom-[-10rem] left-1/3 h-[32rem] w-[38rem] rounded-full opacity-[0.18] blur-[120px]"
        style={{ background: "radial-gradient(circle, #5B7B80 0%, transparent 72%)" }}
      />
      {/* Tactile fine grain overlay giving surfaces a true frosted matte feel */}
      <div className="matte-grain absolute inset-0 opacity-[0.038]" />
    </div>
  );
}
