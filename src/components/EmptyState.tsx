import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  primaryActionLabel: string;
  primaryActionTo?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  secondaryActionTo?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  primaryActionLabel,
  primaryActionTo,
  onPrimaryAction,
  secondaryActionLabel,
  secondaryActionTo,
}: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-line bg-surface px-6 py-14 text-center">
      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <h2 className="font-display text-lg font-semibold tracking-tight text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {primaryActionTo ? (
          <Link
            to={primaryActionTo}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0"
          >
            {primaryActionLabel}
          </Link>
        ) : (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0"
          >
            {primaryActionLabel}
          </button>
        )}
        {secondaryActionLabel && secondaryActionTo && (
          <Link
            to={secondaryActionTo}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-line-strong bg-surface px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-canvas whitespace-nowrap shrink-0"
          >
            {secondaryActionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
