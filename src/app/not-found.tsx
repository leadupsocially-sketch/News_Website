import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-[720px] mx-auto px-4 sm:px-6 py-20 text-center">
      <p className="font-sans text-[0.74rem] font-bold uppercase tracking-[0.18em] text-accent mb-3">
        Error 404 · Edition Missing
      </p>
      <h1 className="font-masthead text-4xl sm:text-5xl font-black text-ink mb-4">
        This page could not be found.
      </h1>
      <p className="font-editorial text-lg text-ink-soft mb-8">
        The dispatch you requested may have been moved, renamed, or archived from today&apos;s edition.
      </p>
      <Link
        href="/"
        className="inline-block bg-ink hover:bg-accent text-paper-bright font-sans text-[0.78rem] font-bold uppercase tracking-[0.14em] px-6 py-3 transition-colors"
      >
        Return to Front Page
      </Link>
    </div>
  );
}
