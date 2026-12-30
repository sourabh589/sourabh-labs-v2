export function AmbientBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, #E8EFED 0%, #EEF2F1 42%, #F1EFEA 100%)",
      }}
      aria-hidden="true"
    >
      {/* Mineral teal wash behind hero & left featured card */}
      <div
        className="absolute -left-24 top-0 h-[38rem] w-[42rem] rounded-full opacity-[0.38] blur-[100px] animate-drift-a"
        style={{
          background:
            "radial-gradient(circle, rgba(14, 90, 90, 0.72) 0%, rgba(111, 176, 176, 0.28) 45%, transparent 72%)",
        }}
      />
      {/* Warm clay wash behind right hero card & upcoming release */}
      <div
        className="absolute -right-20 top-12 h-[34rem] w-[36rem] rounded-full opacity-[0.34] blur-[95px] animate-drift-b"
        style={{
          background:
            "radial-gradient(circle, rgba(184, 93, 59, 0.62) 0%, rgba(235, 186, 165, 0.30) 48%, transparent 72%)",
        }}
      />
      {/* Mid-page misted slate & teal pool behind Featured Applications */}
      <div
        className="absolute left-1/4 top-[42%] h-[30rem] w-[48rem] rounded-full opacity-[0.28] blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(28, 110, 110, 0.45) 0%, rgba(100, 116, 139, 0.24) 50%, transparent 74%)",
        }}
      />
      {/* Subtle lower warm glow behind CTA & footer */}
      <div
        className="absolute bottom-[-8rem] right-1/4 h-[28rem] w-[40rem] rounded-full opacity-[0.28] blur-[105px]"
        style={{
          background:
            "radial-gradient(circle, rgba(184, 93, 59, 0.42) 0%, rgba(14, 90, 90, 0.18) 52%, transparent 74%)",
        }}
      />
      {/* Tactile fine grain overlay for authentic frosted matte glass feel */}
      <div className="matte-grain absolute inset-0 opacity-[0.045]" />
    </div>
  );
}
