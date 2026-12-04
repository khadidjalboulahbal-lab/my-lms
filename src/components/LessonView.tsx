// How a lesson looks to participants. Used for the trainer's preview now,
// and for the participant pages later.
import type { Messages } from "@/i18n/messages";
import { formatSize } from "@/lib/lesson-files";

export type FileLink = { name: string; url: string | null; size?: number };

export function LessonView({
  t,
  title,
  body,
  embedUrl,
  files,
}: {
  t: Messages;
  title: string;
  body: string;
  embedUrl: string | null;
  files: FileLink[];
}) {
  const paragraphs = body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <article className="space-y-5">
      <h2 className="text-xl font-bold sm:text-2xl" dir="auto">{title}</h2>
      {embedUrl && (
        <div className="aspect-video overflow-hidden rounded-xl bg-slate-900">
          <iframe
            src={embedUrl}
            title={title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
          />
        </div>
      )}
      {paragraphs.length > 0 && (
        <div className="space-y-3 leading-relaxed text-slate-800">
          {paragraphs.map((p, i) => (
            <p key={i} className="whitespace-pre-line" dir="auto">
              {p}
            </p>
          ))}
        </div>
      )}
      {files.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {files.map((f) => (
            <li key={f.name + f.url} className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="min-w-0">
                <span className="block truncate font-medium" dir="auto">📄 {f.name}</span>
                {f.size ? <span className="text-xs text-slate-500" dir="ltr">{formatSize(f.size)}</span> : null}
              </span>
              {f.url && (
                <a
                  href={f.url}
                  className="shrink-0 rounded-lg bg-teal-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-800"
                >
                  {t.download}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
