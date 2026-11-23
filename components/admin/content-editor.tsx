"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";

import { resetSiteCopy, saveSiteCopy } from "@/app/admin/(panel)/content/actions";
import {
  defaultSiteCopy,
  type SiteCopy,
  type SiteCopyKey,
} from "@/lib/site-copy-schema";

const fieldClass =
  "border-brand-mist text-brand-ink w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none focus:border-brand-action";

function TextField({
  label,
  value,
  onChange,
  rows = 1,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
      {label}
      {rows > 1 ? (
        <textarea
          value={value}
          rows={rows}
          onChange={(event) => onChange(event.target.value)}
          className={fieldClass}
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={fieldClass}
        />
      )}
    </label>
  );
}

function Section({
  title,
  description,
  sectionKey,
  onReset,
  children,
  onSave,
}: {
  title: string;
  description: string;
  sectionKey: SiteCopyKey;
  onReset: () => void;
  onSave: () => Promise<{ ok: true } | { ok: false; error: string }>;
  children: ReactNode;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <section className="border-brand-mist rounded-3xl border bg-white p-5 sm:p-6">
      <h2 className="font-display text-brand-ink text-xl font-semibold">{title}</h2>
      <p className="text-brand-slate mt-2 text-sm leading-relaxed">{description}</p>
      <div className="mt-5 flex flex-col gap-4">{children}</div>
      {error ? (
        <p role="alert" className="text-destructive mt-4 text-sm font-medium">
          {error}
        </p>
      ) : null}
      {message ? <p className="text-brand-action mt-4 text-sm font-medium">{message}</p> : null}
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setError(null);
            setMessage(null);
            startTransition(async () => {
              const result = await onSave();
              if (!result.ok) {
                setError(result.error);
                return;
              }
              setMessage("Saved. The live site picks this up within a minute, or immediately after this save.");
            });
          }}
          className="bg-brand-ink inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold text-white disabled:opacity-70"
        >
          {pending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
          Save {title.toLowerCase()}
        </button>
        <button
          type="button"
          className="text-brand-slate h-11 text-sm font-semibold"
          onClick={() => {
            if (!window.confirm(`Reset ${title.toLowerCase()} to the original site copy?`)) return;
            setError(null);
            setMessage(null);
            startTransition(async () => {
              const result = await resetSiteCopy(sectionKey);
              if (!result.ok) {
                setError(result.error);
                return;
              }
              onReset();
              setMessage("Reset to the original copy.");
            });
          }}
        >
          Reset
        </button>
      </div>
    </section>
  );
}

export function ContentEditor({ initial }: { initial: SiteCopy }) {
  const defaults = defaultSiteCopy();
  const [servicesIntro, setServicesIntro] = useState(initial.servicesIntro);
  const [aboutStory, setAboutStory] = useState(initial.aboutStory);
  const [outcomes, setOutcomes] = useState(initial.outcomes);
  const [approach, setApproach] = useState(initial.approach);
  const [faq, setFaq] = useState(initial.faq);
  const [finalCta, setFinalCta] = useState(initial.finalCta);
  const [aboutPage, setAboutPage] = useState(initial.aboutPage);
  const [contactPage, setContactPage] = useState(initial.contactPage);
  const [socialProof, setSocialProof] = useState(initial.socialProof);
  const [quotes, setQuotes] = useState(initial.testimonials);

  return (
    <div className="flex flex-col gap-6">
      <p className="text-brand-slate max-w-3xl text-sm leading-relaxed">
        These fields update the live marketing copy. Service pages, case
        studies, and partner interviews stay in the codebase so their structure
        and claims do not drift. Leave the contact notice that tells people not
        to include patient information.
      </p>

      <Section
        title="Homepage services"
        description="The heading above the six capabilities."
        sectionKey="servicesIntro"
        onReset={() => setServicesIntro(defaults.servicesIntro)}
        onSave={() => saveSiteCopy("servicesIntro", servicesIntro)}
      >
        <TextField label="Eyebrow" value={servicesIntro.eyebrow} onChange={(eyebrow) => setServicesIntro({ ...servicesIntro, eyebrow })} />
        <TextField label="Heading" value={servicesIntro.heading} onChange={(heading) => setServicesIntro({ ...servicesIntro, heading })} />
        <TextField label="Body" rows={4} value={servicesIntro.body} onChange={(body) => setServicesIntro({ ...servicesIntro, body })} />
      </Section>

      <Section
        title="Homepage story"
        description="The split section that introduces the JAIA approach."
        sectionKey="aboutStory"
        onReset={() => setAboutStory(defaults.aboutStory)}
        onSave={() => saveSiteCopy("aboutStory", aboutStory)}
      >
        <TextField label="Eyebrow" value={aboutStory.eyebrow} onChange={(eyebrow) => setAboutStory({ ...aboutStory, eyebrow })} />
        <TextField label="Heading" value={aboutStory.heading} onChange={(heading) => setAboutStory({ ...aboutStory, heading })} />
        <TextField label="Body" rows={5} value={aboutStory.body} onChange={(body) => setAboutStory({ ...aboutStory, body })} />
      </Section>

      <Section
        title="Outcomes"
        description="The three homepage outcome cards. Icons stay as they are."
        sectionKey="outcomes"
        onReset={() => setOutcomes(defaults.outcomes)}
        onSave={() => saveSiteCopy("outcomes", outcomes)}
      >
        <TextField label="Eyebrow" value={outcomes.eyebrow} onChange={(eyebrow) => setOutcomes({ ...outcomes, eyebrow })} />
        <TextField label="Heading" value={outcomes.heading} onChange={(heading) => setOutcomes({ ...outcomes, heading })} />
        {outcomes.items.map((item, index) => (
          <div key={index} className="border-brand-mist grid gap-3 rounded-2xl border p-4">
            <TextField
              label={`Card ${index + 1} title`}
              value={item.title}
              onChange={(title) =>
                setOutcomes({
                  ...outcomes,
                  items: outcomes.items.map((entry, entryIndex) =>
                    entryIndex === index ? { ...entry, title } : entry,
                  ),
                })
              }
            />
            <TextField
              label={`Card ${index + 1} body`}
              rows={3}
              value={item.body}
              onChange={(body) =>
                setOutcomes({
                  ...outcomes,
                  items: outcomes.items.map((entry, entryIndex) =>
                    entryIndex === index ? { ...entry, body } : entry,
                  ),
                })
              }
            />
          </div>
        ))}
      </Section>

      <Section
        title="Approach"
        description="The four shared steps. Service pages keep their own step descriptions and use these titles."
        sectionKey="approach"
        onReset={() => setApproach(defaults.approach)}
        onSave={() => saveSiteCopy("approach", approach)}
      >
        <TextField label="Eyebrow" value={approach.eyebrow} onChange={(eyebrow) => setApproach({ ...approach, eyebrow })} />
        <TextField label="Heading" value={approach.heading} onChange={(heading) => setApproach({ ...approach, heading })} />
        {approach.steps.map((step, index) => (
          <div key={index} className="border-brand-mist grid gap-3 rounded-2xl border p-4">
            <TextField
              label={`Step ${index + 1} title`}
              value={step.title}
              onChange={(title) =>
                setApproach({
                  ...approach,
                  steps: approach.steps.map((entry, entryIndex) =>
                    entryIndex === index ? { ...entry, title } : entry,
                  ),
                })
              }
            />
            <TextField
              label={`Step ${index + 1} body`}
              rows={3}
              value={step.body}
              onChange={(body) =>
                setApproach({
                  ...approach,
                  steps: approach.steps.map((entry, entryIndex) =>
                    entryIndex === index ? { ...entry, body } : entry,
                  ),
                })
              }
            />
          </div>
        ))}
      </Section>

      <Section
        title="FAQ"
        description="Homepage questions. Service pages keep their own FAQs."
        sectionKey="faq"
        onReset={() => setFaq(defaults.faq)}
        onSave={() => saveSiteCopy("faq", faq)}
      >
        <TextField label="Eyebrow" value={faq.eyebrow} onChange={(eyebrow) => setFaq({ ...faq, eyebrow })} />
        <TextField label="Heading" value={faq.heading} onChange={(heading) => setFaq({ ...faq, heading })} />
        {faq.items.map((item, index) => (
          <div key={index} className="border-brand-mist grid gap-3 rounded-2xl border p-4">
            <div className="flex justify-end">
              <button
                type="button"
                className="text-brand-slate inline-flex items-center gap-1 text-sm"
                onClick={() =>
                  setFaq({ ...faq, items: faq.items.filter((_, itemIndex) => itemIndex !== index) })
                }
              >
                <Trash2 className="size-4" />
                Remove
              </button>
            </div>
            <TextField
              label="Question"
              value={item.question}
              onChange={(question) =>
                setFaq({
                  ...faq,
                  items: faq.items.map((entry, entryIndex) =>
                    entryIndex === index ? { ...entry, question } : entry,
                  ),
                })
              }
            />
            <TextField
              label="Answer"
              rows={4}
              value={item.answer}
              onChange={(answer) =>
                setFaq({
                  ...faq,
                  items: faq.items.map((entry, entryIndex) =>
                    entryIndex === index ? { ...entry, answer } : entry,
                  ),
                })
              }
            />
          </div>
        ))}
        <button
          type="button"
          className="text-brand-ink inline-flex h-10 items-center gap-1 text-sm font-semibold"
          onClick={() =>
            setFaq({ ...faq, items: [...faq.items, { question: "", answer: "" }] })
          }
        >
          <Plus className="size-4" />
          Add question
        </button>
      </Section>

      <Section
        title="Closing call to action"
        description="The homepage close. Other pages can pass their own heading."
        sectionKey="finalCta"
        onReset={() => setFinalCta(defaults.finalCta)}
        onSave={() => saveSiteCopy("finalCta", finalCta)}
      >
        <TextField label="Heading" value={finalCta.heading} onChange={(heading) => setFinalCta({ ...finalCta, heading })} />
        <TextField label="Body" rows={3} value={finalCta.body} onChange={(body) => setFinalCta({ ...finalCta, body })} />
      </Section>

      <Section
        title="About page"
        description="The about hero and the partnership explanation. The search description uses the intro."
        sectionKey="aboutPage"
        onReset={() => setAboutPage(defaults.aboutPage)}
        onSave={() => saveSiteCopy("aboutPage", aboutPage)}
      >
        <TextField label="Eyebrow" value={aboutPage.eyebrow} onChange={(eyebrow) => setAboutPage({ ...aboutPage, eyebrow })} />
        <TextField label="Heading" value={aboutPage.heading} onChange={(heading) => setAboutPage({ ...aboutPage, heading })} />
        <TextField label="Hero paragraph" rows={4} value={aboutPage.heroBody} onChange={(heroBody) => setAboutPage({ ...aboutPage, heroBody })} />
        <TextField label="Search description" rows={4} value={aboutPage.intro} onChange={(intro) => setAboutPage({ ...aboutPage, intro })} />
        <TextField label="Model heading" value={aboutPage.modelHeading} onChange={(modelHeading) => setAboutPage({ ...aboutPage, modelHeading })} />
        <TextField label="Model paragraph" rows={4} value={aboutPage.modelBody} onChange={(modelBody) => setAboutPage({ ...aboutPage, modelBody })} />
        <TextField label="Model continuation" rows={4} value={aboutPage.modelContinue} onChange={(modelContinue) => setAboutPage({ ...aboutPage, modelContinue })} />
      </Section>

      <Section
        title="Contact page"
        description="Keep the instruction not to include patient information in both the intro and the notice."
        sectionKey="contactPage"
        onReset={() => setContactPage(defaults.contactPage)}
        onSave={() => saveSiteCopy("contactPage", contactPage)}
      >
        <TextField label="Eyebrow" value={contactPage.eyebrow} onChange={(eyebrow) => setContactPage({ ...contactPage, eyebrow })} />
        <TextField label="Heading" value={contactPage.heading} onChange={(heading) => setContactPage({ ...contactPage, heading })} />
        <TextField label="Intro" rows={4} value={contactPage.intro} onChange={(intro) => setContactPage({ ...contactPage, intro })} />
        <TextField label="Privacy notice" rows={3} value={contactPage.phiNotice} onChange={(phiNotice) => setContactPage({ ...contactPage, phiNotice })} />
      </Section>

      <Section
        title="Testimonials intro"
        description="The heading beside the quotes."
        sectionKey="socialProof"
        onReset={() => setSocialProof(defaults.socialProof)}
        onSave={() => saveSiteCopy("socialProof", socialProof)}
      >
        <TextField label="Eyebrow" value={socialProof.eyebrow} onChange={(eyebrow) => setSocialProof({ ...socialProof, eyebrow })} />
        <TextField label="Heading" value={socialProof.heading} onChange={(heading) => setSocialProof({ ...socialProof, heading })} />
        <TextField label="Body" rows={4} value={socialProof.body} onChange={(body) => setSocialProof({ ...socialProof, body })} />
      </Section>

      <Section
        title="Testimonials"
        description="Publish quotes verbatim. These appear on the homepage and service pages, and the sales chat can cite them."
        sectionKey="testimonials"
        onReset={() => setQuotes(defaults.testimonials)}
        onSave={() => saveSiteCopy("testimonials", quotes)}
      >
        {quotes.map((quote, index) => (
          <div key={index} className="border-brand-mist grid gap-3 rounded-2xl border p-4">
            <div className="flex justify-end">
              <button
                type="button"
                className="text-brand-slate inline-flex items-center gap-1 text-sm"
                onClick={() => setQuotes(quotes.filter((_, quoteIndex) => quoteIndex !== index))}
              >
                <Trash2 className="size-4" />
                Remove
              </button>
            </div>
            {(
              [
                ["quote", "Quote", 4],
                ["name", "Name", 1],
                ["title", "Title", 1],
                ["organization", "Organization", 1],
                ["initials", "Initials", 1],
              ] as const
            ).map(([key, label, rows]) => (
              <TextField
                key={key}
                label={label}
                rows={rows}
                value={quote[key]}
                onChange={(value) =>
                  setQuotes(
                    quotes.map((entry, entryIndex) =>
                      entryIndex === index ? { ...entry, [key]: value } : entry,
                    ),
                  )
                }
              />
            ))}
          </div>
        ))}
        <button
          type="button"
          className="text-brand-ink inline-flex h-10 items-center gap-1 text-sm font-semibold"
          onClick={() =>
            setQuotes([
              ...quotes,
              { quote: "", name: "", title: "", organization: "", initials: "" },
            ])
          }
        >
          <Plus className="size-4" />
          Add testimonial
        </button>
      </Section>
    </div>
  );
}
