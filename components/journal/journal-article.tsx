"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";

import {
  formatJournalDate,
  journalReadMinutes,
  type JournalPost,
} from "@/lib/journal/model";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const paragraph =
  "text-base leading-relaxed text-brand-slate sm:text-lg";

/**
 * Journal entry, adapted from React Bits Pro `Blog13`.
 * Progress rail, table of contents, and section timing stay.
 * The sample company, author, and article are not used.
 */
function useSectionProgress(count: number) {
  const refs = useRef<(HTMLElement | null)[]>([]);
  const endRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState<number[]>(() =>
    Array.from({ length: count }, () => 0),
  );

  useEffect(() => {
    const anchor = refs.current.find((el): el is HTMLElement => !!el);
    const doc = anchor?.ownerDocument ?? document;
    const win = doc.defaultView ?? window;
    const findScroller = () => {
      const bodyScrolls =
        win.getComputedStyle(doc.documentElement).overflowY !== "visible";
      for (
        let node = anchor?.parentElement ?? null;
        node && node !== doc.documentElement;
        node = node.parentElement
      ) {
        if (node === doc.body && !bodyScrolls) continue;
        const overflow = win.getComputedStyle(node).overflowY;
        if (
          (overflow === "auto" || overflow === "scroll") &&
          node.scrollHeight > node.clientHeight
        ) {
          return node;
        }
      }
      return doc.scrollingElement ?? doc.documentElement;
    };
    let scroller = findScroller();
    let frame = 0;
    const measure = () => {
      frame = 0;
      const vh = win.innerHeight;
      const remaining =
        scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
      const tail = Math.min(1, Math.max(0, 1 - remaining / (vh * 0.6)));
      const line = vh * (0.4 + 0.6 * tail);
      const end = endRef.current?.getBoundingClientRect();
      const finished = !!end && end.height > 0 && end.bottom <= vh + 1;
      const next = refs.current.map((el) => {
        if (!el) return 0;
        if (finished) return 1;
        const rect = el.getBoundingClientRect();
        return Math.min(1, Math.max(0, (line - rect.top) / rect.height));
      });
      setProgress((prev) =>
        prev.every((value, index) => Math.abs(value - next[index]) < 0.002)
          ? prev
          : next,
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const onResize = () => {
      scroller = findScroller();
      schedule();
    };
    measure();
    doc.addEventListener("scroll", schedule, { capture: true, passive: true });
    win.addEventListener("resize", onResize);
    return () => {
      doc.removeEventListener("scroll", schedule, { capture: true });
      win.removeEventListener("resize", onResize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [count]);

  return { refs, endRef, progress };
}

function sectionBody(section: JournalPost["sections"][number]): ReactNode {
  return (
    <>
      {section.paragraphs.map((text, index) => (
        <p key={`${section.slug}-${index}`} className={paragraph}>
          {text}
        </p>
      ))}
      {section.quote ? (
        <blockquote className="border-brand-ink text-brand-ink border-l-2 pl-6 text-xl font-medium tracking-tight sm:text-2xl">
          “{section.quote}”
        </blockquote>
      ) : null}
    </>
  );
}

export function JournalArticle({
  post,
  preview = false,
}: {
  post: JournalPost;
  preview?: boolean;
}) {
  const id = useId();
  const reduce = useReducedMotion();
  const sections = post.sections;
  const { refs, endRef, progress } = useSectionProgress(sections.length);
  const y = reduce ? 0 : 16;
  const totalMinutes = journalReadMinutes(sections);
  const readTime = `${Math.max(totalMinutes, 1)} min read`;
  const dateLabel = formatJournalDate(post.publishedAt ?? post.createdAt);

  let active = 0;
  progress.forEach((value, index) => {
    if (value > 0) active = index;
  });
  const left = Math.max(
    0,
    Math.ceil(
      sections.reduce(
        (sum, section, index) => sum + section.minutes * (1 - (progress[index] ?? 0)),
        0,
      ),
    ),
  );

  const jump = (event: MouseEvent<HTMLAnchorElement>, slug: string) => {
    event.preventDefault();
    event.currentTarget.ownerDocument
      .getElementById(`${id}-${slug}`)
      ?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
  };

  const tocLinks = (rail: boolean) =>
    sections.map((section, index) => {
      const isActive = index === active;
      return (
        <li key={section.slug}>
          <a
            href={`#${id}-${section.slug}`}
            onClick={(event) => jump(event, section.slug)}
            aria-current={isActive ? "location" : undefined}
            className={`group focus-visible:ring-brand-ink relative flex cursor-pointer items-baseline gap-4 py-2.5 focus-visible:ring-2 focus-visible:outline-none ${
              rail ? "pl-5" : ""
            }`}
          >
            {rail ? (
              <span
                aria-hidden="true"
                className="bg-brand-mist absolute inset-y-0 left-0 w-0.5 overflow-hidden"
              >
                <span
                  className="bg-brand-ink block h-full w-full origin-top"
                  style={{ transform: `scaleY(${progress[index] ?? 0})` }}
                />
              </span>
            ) : null}
            <span
              className={`flex-1 text-sm transition-colors duration-200 ${
                isActive
                  ? "text-brand-ink font-medium"
                  : "text-brand-slate group-hover:text-brand-ink"
              }`}
            >
              {section.title}
            </span>
            <span className="text-brand-slate text-sm tabular-nums">
              {section.minutes} min
            </span>
          </a>
        </li>
      );
    });

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="bg-canvas relative w-full overflow-clip px-4 pt-[calc(var(--header-height)+2rem)] pb-24 sm:px-6 sm:pb-28 lg:px-8 lg:pb-32"
    >
      {preview ? (
        <p className="border-brand-sky bg-brand-sky-soft text-brand-ink mx-auto mb-8 max-w-[1400px] rounded-2xl border px-4 py-3 text-sm">
          Draft preview. This entry is not on the public journal.
        </p>
      ) : null}
      <div className="mx-auto w-full max-w-[1400px] lg:grid lg:grid-cols-12 lg:gap-x-6">
        <aside className="hidden lg:col-span-3 lg:block">
          <nav aria-label="On this page" className="sticky top-28 pr-6">
            <p className="text-brand-ink text-sm font-medium">On this page</p>
            <ol className="mt-4">{tocLinks(true)}</ol>
            <p className="text-brand-slate mt-6 text-sm tabular-nums">
              {left === 0
                ? "Finished. Thanks for reading."
                : left === totalMinutes
                  ? `${totalMinutes} min read`
                  : `${left} min left`}
            </p>
          </nav>
        </aside>

        <article ref={endRef} className="lg:col-span-9">
          <motion.header
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="max-w-[42rem]"
          >
            <p className="text-brand-action font-display text-[0.8125rem] font-semibold tracking-[0.16em] uppercase">
              {post.category}
            </p>
            <h1
              id={`${id}-title`}
              className="font-display text-brand-ink mt-4 text-3xl leading-[1.08] font-semibold tracking-tight sm:text-4xl lg:text-5xl"
            >
              {post.title}
            </h1>
            <p className="text-brand-slate mt-5 text-base leading-relaxed sm:text-lg">
              {post.dek}
            </p>
            <div className="mt-8 flex items-center gap-3">
              <span className="bg-brand-sky-soft text-brand-ink font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                JA
              </span>
              <div className="min-w-0 text-sm">
                <p className="text-brand-ink font-medium">
                  {post.authorName}
                  <span className="text-brand-slate font-normal">
                    , {post.authorRole}
                  </span>
                </p>
                <p className="text-brand-slate tabular-nums">
                  <time dateTime={(post.publishedAt ?? post.createdAt).slice(0, 10)}>
                    {dateLabel}
                  </time>
                  <span aria-hidden="true"> · </span>
                  {readTime}
                </p>
              </div>
            </div>
          </motion.header>

          <motion.figure
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.06 }}
            className="mt-12 sm:mt-16"
          >
            <div className="bg-canvas-soft relative aspect-[4/3] overflow-hidden rounded-2xl sm:aspect-[2/1]">
              {post.coverImage.startsWith("/") ? (
                <Image
                  src={post.coverImage}
                  alt={post.coverAlt}
                  fill
                  sizes="(min-width: 1024px) 1000px, 100vw"
                  className="object-cover"
                />
              ) : (
                // Admin can paste any https cover. Those hosts are not known here.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.coverImage}
                  alt={post.coverAlt}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
            </div>
            {post.caption ? (
              <figcaption className="text-brand-slate mt-3 text-sm">
                {post.caption}
              </figcaption>
            ) : null}
          </motion.figure>

          <details className="group border-brand-mist mt-10 rounded-2xl border lg:hidden">
            <summary className="text-brand-ink flex h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:outline-none [&::-webkit-details-marker]:hidden">
              On this page
              <span className="text-brand-slate flex items-center gap-3 font-normal">
                {sections.length} sections
                <ChevronDown
                  className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
                  strokeWidth={1.75}
                />
              </span>
            </summary>
            <ol className="px-5 pb-3">{tocLinks(false)}</ol>
          </details>

          <div className="mt-12 max-w-[42rem] sm:mt-16">
            {sections.map((section, index) => (
              <section
                key={section.slug}
                id={`${id}-${section.slug}`}
                ref={(element) => {
                  refs.current[index] = element;
                }}
                aria-labelledby={`${id}-${section.slug}-title`}
                className="scroll-mt-[calc(var(--header-height)+1.5rem)] pb-12 last:pb-0 sm:pb-14"
              >
                <h2
                  id={`${id}-${section.slug}-title`}
                  className="font-display text-brand-ink text-xl font-semibold tracking-tight sm:text-2xl"
                >
                  {section.title}
                </h2>
                <div className="mt-5 space-y-6">{sectionBody(section)}</div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
