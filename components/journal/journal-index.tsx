"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { Search, SearchX } from "lucide-react";

import { JOURNAL_CATEGORIES, type JournalCategory } from "@/lib/journal/model";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type JournalCard = {
  slug: string;
  category: JournalCategory;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  image: string;
  alt: string;
};

const filters = ["All", ...JOURNAL_CATEGORIES] as const;

/**
 * Journal index, adapted from React Bits Pro `Blog8`.
 * The sample product, dates, and Unsplash stories are not used.
 */
export function JournalIndex({ posts }: { posts: readonly JournalCard[] }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const byCategory = active === "All" || post.category === active;
      const byQuery =
        q.length === 0 ||
        `${post.title} ${post.excerpt} ${post.category}`.toLowerCase().includes(q);
      return byCategory && byQuery;
    });
  }, [active, posts, query]);

  const stagger: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1 } },
  };

  const fadeUp: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
  };

  const zoom: Variants = {
    hover: { scale: reduce ? 1 : 1.03 },
  };

  return (
    <section className="bg-canvas w-full px-4 pt-[calc(var(--header-height)+2.5rem)] pb-16 sm:px-6 sm:pt-[calc(var(--header-height)+3.5rem)] sm:pb-20 lg:px-8 lg:pb-24">
      <div className="mx-auto w-full max-w-[1400px]">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.div variants={fadeUp} className="max-w-2xl">
            <p className="text-brand-action font-display text-[0.8125rem] font-semibold tracking-[0.16em] uppercase">
              Journal
            </p>
            <h1 className="font-display text-brand-ink mt-4 text-3xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
              Notes from the work with independent practices.
            </h1>
            <p className="text-brand-slate mt-5 max-w-2xl text-base leading-relaxed text-pretty sm:text-lg">
              Written by JAIA, for the people running the practice. Programs,
              operations, and the decisions that sit between them.
            </p>
          </motion.div>

          {posts.length === 0 ? (
            <motion.div
              variants={fadeUp}
              className="border-brand-mist bg-canvas-soft mt-12 rounded-3xl border px-6 py-16 text-center"
            >
              <p className="font-display text-brand-ink text-xl font-semibold">
                The journal is just getting started.
              </p>
              <p className="text-brand-slate mx-auto mt-3 max-w-md text-sm leading-relaxed">
                Published entries will appear here. Nothing is listed until it
                is reviewed and published from the admin.
              </p>
            </motion.div>
          ) : (
            <>
              <motion.div
                variants={fadeUp}
                className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div
                  role="group"
                  aria-label="Filter journal entries by category"
                  className="bg-canvas-soft flex w-full items-center gap-1 overflow-x-auto rounded-full p-1 sm:w-fit"
                >
                  {filters.map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setActive(filter)}
                      aria-pressed={active === filter}
                      className="relative shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink"
                    >
                      {active === filter ? (
                        <motion.span
                          layoutId="journal-active-filter"
                          transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                          className="bg-brand-ink absolute inset-0 rounded-full"
                        />
                      ) : null}
                      <span
                        className={`relative z-10 transition-colors duration-200 ${
                          active === filter
                            ? "text-white"
                            : "text-brand-slate hover:text-brand-ink"
                        }`}
                      >
                        {filter}
                      </span>
                    </button>
                  ))}
                </div>

                <label className="relative w-full lg:w-80">
                  <Search
                    className="text-brand-slate pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2"
                    strokeWidth={1.75}
                  />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search the journal"
                    aria-label="Search the journal"
                    className="border-brand-mist text-brand-ink placeholder:text-brand-slate focus:border-brand-ink h-11 w-full rounded-full border bg-white pr-4 pl-11 text-sm outline-none"
                  />
                </label>
              </motion.div>

              <motion.div variants={fadeUp}>
                <p aria-live="polite" className="text-brand-slate mt-10 text-sm">
                  Showing{" "}
                  <span className="text-brand-ink font-medium tabular-nums">
                    {visible.length}
                  </span>{" "}
                  of{" "}
                  <span className="text-brand-ink font-medium tabular-nums">
                    {posts.length}
                  </span>{" "}
                  entries
                </p>

                {visible.length === 0 ? (
                  <div className="bg-canvas-soft mt-6 flex flex-col items-center justify-center rounded-3xl py-20 text-center">
                    <SearchX className="text-brand-slate h-8 w-8" strokeWidth={1.75} />
                    <p className="text-brand-ink mt-4 text-base font-medium">
                      Nothing matches that yet
                    </p>
                    <p className="text-brand-slate mt-1 text-sm">
                      Try a different keyword or reset your view.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActive("All");
                        setQuery("");
                      }}
                      className="border-brand-mist text-brand-ink hover:bg-canvas-soft mt-6 h-11 cursor-pointer rounded-full border bg-white px-5 text-sm font-medium"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {visible.map((post) => (
                        <motion.article
                          key={post.slug}
                          layout
                          initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                          transition={{
                            layout: { duration: reduce ? 0 : 0.4, ease: EASE },
                            opacity: { duration: 0.25 },
                            y: { duration: 0.35, ease: EASE },
                          }}
                        >
                          <Link
                            href={`/journal/${post.slug}`}
                            className="group focus-visible:ring-brand-ink block rounded-2xl focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:outline-none"
                          >
                            <motion.div
                              whileHover="hover"
                              className="bg-canvas-soft relative aspect-[16/10] overflow-hidden rounded-2xl"
                            >
                              <motion.img
                                src={post.image}
                                alt={post.alt}
                                width={800}
                                height={500}
                                loading="lazy"
                                decoding="async"
                                variants={zoom}
                                transition={{ duration: 0.5, ease: EASE }}
                                className="h-full w-full object-cover"
                              />
                            </motion.div>
                            <h2 className="font-display text-brand-ink group-hover:text-brand-action mt-5 text-lg leading-snug font-semibold tracking-tight text-balance transition-colors duration-200 sm:text-xl">
                              {post.title}
                            </h2>
                            <p className="text-brand-slate mt-2 line-clamp-2 text-sm leading-relaxed">
                              {post.excerpt}
                            </p>
                            <div className="text-brand-slate mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
                              <span className="text-brand-ink font-medium">
                                {post.category}
                              </span>
                              <span className="bg-brand-mist h-1 w-1 rounded-full" />
                              <span>{post.date}</span>
                              <span className="bg-brand-mist h-1 w-1 rounded-full" />
                              <span>{post.readTime}</span>
                            </div>
                          </Link>
                        </motion.article>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
