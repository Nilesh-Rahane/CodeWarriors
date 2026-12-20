import { useState, useEffect } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileEdit,
  GitBranch,
  ListChecks,
  MessageSquareText,
  Quote,
  RotateCcw,
  Sparkles,
} from "lucide-react";

const PRIORITY_STYLES = {
  High: "bg-rose-50 text-rose-700 ring-rose-200/80",
  Medium: "bg-amber-50 text-amber-800 ring-amber-200/80",
  Low: "bg-slate-100 text-slate-700 ring-slate-200/80",
};

function PriorityBadge({ value, prefix = "" }) {
  const style = PRIORITY_STYLES[value] || PRIORITY_STYLES.Medium;
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${style}`}
    >
      {prefix ? `${prefix}: ${value}` : value}
    </span>
  );
}

function EmptyState({ message }) {
  return (
    <div className="rounded-xl border border-dashed border-border-subtle bg-surface/60 px-4 py-6 text-center text-xs leading-relaxed text-slate-500">
      {message}
    </div>
  );
}

function SectionHeader({ icon: Icon, iconClass, title, count, countLabel }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3.5">
      <div className="flex items-center gap-2.5">
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-lg ring-1 ring-inset ${iconClass}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-midnight">
          {title}
        </h3>
      </div>
      <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
        {countLabel ?? `${count} ${count === 1 ? "item" : "items"}`}
      </span>
    </div>
  );
}

export default function AnalysisResults({
  result,
  draftBrief,
  checkedDeliverables,
  onChangeDraftBrief,
  onResetDraftBrief,
  onToggleDeliverable,
  onCopyBrief,
  sectionRef,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [result]);

  if (!result) return null;

  const isEdited = draftBrief !== result.draftBrief;
  const completedCount = checkedDeliverables.filter(Boolean).length;
  const totalDeliverables = result.deliverables.length;

  const summaryMetrics = [
    {
      label: "Confirmed",
      value: result.confirmedRequirements.length,
      tone: "border-emerald-200/80 bg-emerald-50/60 text-emerald-800",
    },
    {
      label: "Unclear",
      value: result.unclearRequirements.length,
      tone: "border-amber-200/80 bg-amber-50/60 text-amber-800",
    },
    {
      label: "Missing",
      value: result.missingDecisions.length,
      tone: "border-rose-200/80 bg-rose-50/60 text-rose-800",
    },
    {
      label: "Deliverables",
      value: totalDeliverables,
      tone: "border-lavender-border bg-lavender/70 text-violet-dark",
    },
    {
      label: "Questions",
      value: result.clientQuestions.length,
      tone: "border-sky-200/80 bg-sky-50/60 text-sky-800",
    },
  ];

  const handleCopyClick = async () => {
    const ok = await onCopyBrief();
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section
      id="results"
      ref={sectionRef}
      tabIndex={-1}
      aria-labelledby="results-heading"
      className="border-b border-border-subtle bg-white py-16 outline-none sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Top Live Result Header */}
        <div className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-[var(--shadow-workspace)]">
          <div className="border-b border-border-subtle bg-surface/65 px-5 py-4 sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Live Analysis Result
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {summaryMetrics.map((metric) => (
                  <span
                    key={metric.label}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${metric.tone}`}
                  >
                    <span className="font-semibold tabular-nums">
                      {metric.value}
                    </span>
                    <span className="opacity-85">{metric.label}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <h2
                id="results-heading"
                className="text-2xl font-bold tracking-[-0.025em] text-midnight sm:text-3xl"
              >
                {result.projectTitle}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                {result.summary}
              </p>
            </div>
          </div>

          <div className="space-y-8 p-5 sm:p-7">
            {/* 1. Confirmed Requirements */}
            <div>
              <SectionHeader
                icon={CheckCircle2}
                iconClass="bg-emerald-50 text-emerald-600 ring-emerald-200/70"
                title="Confirmed Requirements"
                count={result.confirmedRequirements.length}
              />
              <div className="mt-4 space-y-3">
                {result.confirmedRequirements.length === 0 ? (
                  <EmptyState message="No explicitly confirmed requirements were found in the supplied request. Review Unclear Requirements and Missing Decisions below." />
                ) : (
                  result.confirmedRequirements.map((item, idx) => (
                    <article
                      key={`${item.requirement}-${idx}`}
                      className="rounded-xl border border-border-subtle bg-white p-4 transition-colors hover:border-emerald-200"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="text-sm font-semibold leading-snug text-midnight">
                          {item.requirement}
                        </p>
                        <PriorityBadge value={item.priority} />
                      </div>
                      <blockquote className="mt-2.5 flex items-start gap-2 rounded-lg border-l-2 border-emerald-400 bg-emerald-50/45 px-3 py-2 text-xs leading-relaxed text-emerald-950">
                        <Quote
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                        <span>“{item.evidence}”</span>
                      </blockquote>
                    </article>
                  ))
                )}
              </div>
            </div>

            {/* 2. Unclear Requirements */}
            <div>
              <SectionHeader
                icon={AlertTriangle}
                iconClass="bg-amber-50 text-amber-600 ring-amber-200/70"
                title="Unclear Requirements"
                count={result.unclearRequirements.length}
              />
              <div className="mt-4 space-y-3">
                {result.unclearRequirements.length === 0 ? (
                  <EmptyState message="No ambiguous or vague statements were flagged in this request." />
                ) : (
                  result.unclearRequirements.map((item, idx) => (
                    <article
                      key={`${item.requirement}-${idx}`}
                      className="rounded-xl border border-amber-200/75 bg-amber-50/25 p-4"
                    >
                      <p className="text-sm font-semibold leading-snug text-midnight">
                        {item.requirement}
                      </p>
                      <blockquote className="mt-2.5 flex items-start gap-2 rounded-lg border-l-2 border-amber-400 bg-white px-3 py-2 text-xs leading-relaxed text-slate-700">
                        <Quote
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                          aria-hidden="true"
                        />
                        <span>“{item.evidence}”</span>
                      </blockquote>
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                        <span className="font-semibold text-amber-900">
                          Why unclear:{" "}
                        </span>
                        {item.whyUnclear}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </div>

            {/* 3. Missing Decisions */}
            <div>
              <SectionHeader
                icon={GitBranch}
                iconClass="bg-rose-50 text-rose-600 ring-rose-200/70"
                title="Missing Decisions"
                count={result.missingDecisions.length}
              />
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {result.missingDecisions.length === 0 ? (
                  <div className="sm:col-span-2">
                    <EmptyState message="No missing decisions were identified in this request." />
                  </div>
                ) : (
                  result.missingDecisions.map((item, idx) => (
                    <article
                      key={`${item.decision}-${idx}`}
                      className="rounded-xl border border-rose-200/70 bg-rose-50/25 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="text-sm font-semibold leading-snug text-midnight">
                          {item.decision}
                        </p>
                        <PriorityBadge value={item.importance} prefix="Impact" />
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {item.reason}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </div>

            {/* 4. Deliverables Checklist & 5. Client Questions */}
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <SectionHeader
                  icon={ListChecks}
                  iconClass="bg-lavender text-violet ring-lavender-border"
                  title="Deliverables Checklist"
                  count={totalDeliverables}
                  countLabel={
                    totalDeliverables > 0
                      ? `${completedCount} of ${totalDeliverables} checked`
                      : "0 items"
                  }
                />
                <div className="mt-4">
                  {totalDeliverables === 0 ? (
                    <EmptyState message="No concrete deliverables were identified yet. Clarify confirmed scope first." />
                  ) : (
                    <ul className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-white">
                      {result.deliverables.map((deliverable, idx) => {
                        const isChecked = Boolean(checkedDeliverables[idx]);
                        const checkboxId = `deliverable-item-${idx}`;
                        return (
                          <li key={`${deliverable.item}-${idx}`}>
                            <label
                              htmlFor={checkboxId}
                              className="flex cursor-pointer items-start gap-3 px-4 py-3 text-sm transition-colors hover:bg-surface/60"
                            >
                              <input
                                id={checkboxId}
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => onToggleDeliverable(idx)}
                                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-violet accent-violet focus:ring-2 focus:ring-violet/30"
                              />
                              <span
                                className={`leading-snug transition-colors ${
                                  isChecked
                                    ? "text-slate-400 line-through"
                                    : "font-medium text-midnight"
                                }`}
                              >
                                {deliverable.item}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                <SectionHeader
                  icon={MessageSquareText}
                  iconClass="bg-sky-50 text-sky-600 ring-sky-200/70"
                  title="Questions to Ask the Client"
                  count={result.clientQuestions.length}
                />
                <div className="mt-4">
                  {result.clientQuestions.length === 0 ? (
                    <EmptyState message="No follow-up client questions were generated for this request." />
                  ) : (
                    <ol className="space-y-3">
                      {result.clientQuestions.map((item, idx) => (
                        <li
                          key={`${item.question}-${idx}`}
                          className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface/40 p-4"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-semibold text-sky-800 tabular-nums">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <p className="text-sm font-medium leading-snug text-midnight">
                                {item.question}
                              </p>
                              <PriorityBadge value={item.priority} />
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                              <span className="font-medium text-slate-700">
                                Why it matters:{" "}
                              </span>
                              {item.reason}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </div>

            {/* 6. Editable Draft Project Brief */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-200/70">
                    <FileEdit className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-midnight">
                      Draft Project Brief
                    </h3>
                  </div>
                  {isEdited && (
                    <span className="rounded-full bg-lavender px-2 py-0.5 text-[11px] font-medium text-violet-dark ring-1 ring-inset ring-lavender-border">
                      Edited
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isEdited && (
                    <button
                      type="button"
                      onClick={onResetDraftBrief}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-surface-muted hover:text-midnight"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Reset Draft
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyClick}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-midnight px-3.5 py-1.5 text-xs font-semibold text-white transition-all hover:bg-midnight-soft active:scale-[0.98]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy Brief
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="draft-brief-editor" className="sr-only">
                  Editable draft project brief
                </label>
                <textarea
                  id="draft-brief-editor"
                  value={draftBrief}
                  onChange={(e) => onChangeDraftBrief(e.target.value)}
                  rows={10}
                  className="w-full resize-y rounded-xl border border-border-subtle bg-surface/40 px-4 py-3.5 font-mono text-[13px] leading-relaxed text-midnight transition-all hover:border-slate-300 focus:border-violet focus:bg-white focus:ring-4 focus:ring-violet/12 focus:outline-none"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Edits are local to this draft and never modify the original API
                  response. Unresolved items are marked{" "}
                  <span className="font-medium text-slate-700">
                    To be confirmed
                  </span>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
