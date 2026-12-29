"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#F2F4F3] p-6 font-sans text-[#121A1B]">
        <div className="w-full max-w-md rounded-3xl border border-[#121A1B]/10 bg-white/80 p-8 text-center shadow-lg">
          <h1 className="text-2xl font-bold">Application error</h1>
          <p className="mt-2 text-sm text-[#47595C]">
            Please reload the page to recover.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 rounded-2xl bg-[#0E5A5A] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
