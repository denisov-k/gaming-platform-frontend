import { cn } from "@/lib/utils";

// Layout
export const appContentWidthClass = "mx-auto w-full";
export const appShellInsetClass = `${appContentWidthClass} px-4`;
export const appPageInsetClass = "w-full px-4";
export const appCardInsetClass = "px-4";

// Page and section
export const appSectionClass = cn(
  appContentWidthClass,
  "flex flex-col gap-4 px-4 py-4 text-white"
);

// Surface
// Inside a card nothing has a dark outline: inner elements are darker plates.
// A transparent border stays where a coloured one appears on focus or hover.
export const appFormCardClass = "flex w-full flex-col gap-4 rounded-[12px] border border-[rgba(0,0,0,0.82)] bg-[rgba(28,31,35,0.96)] p-4 shadow-[0_8px_18px_rgba(0,0,0,0.12)]";
// Hints: no border, a darker background than the card they sit on.
export const appMutedPanelClass = "rounded-[10px] bg-[rgba(24,26,30,0.98)] px-4 py-3";
export const appStatusInfoClass = "rounded-[10px] bg-[rgba(24,26,30,0.98)] px-4 py-3 text-sm leading-6 text-[var(--color-text)]";
export const appStatusSuccessClass = "rounded-[10px] border border-[rgba(59,146,187,0.34)] bg-[rgba(59,146,187,0.08)] px-4 py-3 text-sm leading-6 text-[var(--color-text)]";
export const appStatusWarningClass = "rounded-[10px] border border-[rgba(255,92,116,0.32)] bg-[rgba(255,92,116,0.07)] px-4 py-3 text-sm leading-6 text-[var(--color-text)]";
export const appEmptyStateClass = "rounded-[10px] bg-[rgba(24,26,30,0.98)] px-4 py-5 text-center text-sm text-[var(--color-muted)]";

// Typography
export const appTitleClass = "text-lg font-semibold text-white";
export const appSubtitleClass = "text-sm leading-6 text-[var(--color-text)]";
export const appKickerClass = "text-xs font-semibold uppercase text-[var(--color-muted)]";
export const appInfoTextClass = "text-sm leading-6 text-[var(--color-text)]";
export const appHintTextClass = "text-xs leading-5 text-[var(--color-muted)]";
export const appSuccessTextClass = "text-sm text-[var(--color-text)]";
export const appErrorTextClass = "text-sm text-red-400";
export const appMessageTextClass = "text-sm font-medium text-white";
export const appMetaCapsClass = "text-xs font-semibold uppercase";
export const appDenseTextClass = "text-sm font-semibold";
export const appAccentTextClass = "text-base font-semibold";

// Form layout
export const appFieldGroupClass = "flex flex-col gap-2";
export const appFormFieldsClass = "flex flex-col gap-4";
export const appFormActionsClass = "mt-1 flex flex-col gap-3";
export const appFieldLabelClass = "text-sm font-medium text-[var(--color-muted)]";

// Controls
export const appInputBaseClass = "h-11 w-full rounded-[10px] border border-transparent bg-[rgba(24,26,30,0.98)] px-3.5 text-sm text-white outline-none transition placeholder:text-[rgba(148,154,162,0.72)] focus:border-[var(--color-primary)] focus:bg-[rgba(30,33,37,0.98)]";
export const appInputReadonlyClass = "bg-[rgba(24,26,30,0.92)] text-[var(--color-text)]";
export const appInputWithIconClass = "bg-[length:24px] bg-[position:8px_center] bg-no-repeat pl-10 pr-4";
export const appPrimaryButtonClass = "h-11 rounded-[10px] border border-[var(--color-primary)] bg-transparent px-3.5 text-sm font-semibold text-[var(--color-primary)] transition hover:bg-[rgba(59,146,187,0.08)] disabled:cursor-not-allowed disabled:border-[var(--color-disabled)] disabled:text-[var(--color-disabled)] disabled:opacity-70";
export const appOutlineButtonClass = "h-11 rounded-[10px] border border-transparent bg-[rgba(24,26,30,0.98)] px-3.5 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-70";
export const appActionIconButtonClass = "flex h-9 w-9 items-center justify-center rounded-[8px] border border-transparent bg-[rgba(24,26,30,0.98)] text-[var(--color-primary)] transition hover:border-[var(--color-primary)] hover:bg-[rgba(59,146,187,0.08)] [&>svg]:fill-none [&>svg]:stroke-current";
export const appControlSurfaceClass = "rounded-[8px] border border-transparent bg-[rgba(24,26,30,0.98)]";

// Auth
export const appAuthCardClass = "flex w-full flex-col gap-5 rounded-[12px] border border-[rgba(0,0,0,0.82)] bg-[rgba(28,31,35,0.98)] p-5 shadow-[0_14px_34px_rgba(0,0,0,0.18)]";
export const appAuthInputClass = "border-transparent bg-[rgba(24,26,30,0.98)] text-white placeholder:text-[rgba(148,154,162,0.72)] focus:border-[var(--color-primary)] focus:bg-[rgba(30,33,37,0.98)]";
export const appAuthPrimaryButtonClass = "border-[var(--color-primary)] bg-[rgba(59,146,187,0.08)] text-[var(--color-primary)] shadow-none hover:bg-[rgba(59,146,187,0.14)]";
export const appAuthTelegramButtonClass = "border-[rgba(59,146,187,0.9)] bg-[rgba(59,146,187,0.2)] text-[#d8eff9] shadow-none hover:bg-[rgba(59,146,187,0.28)]";
export const appAuthStatusInfoClass = "rounded-[10px] bg-[rgba(24,26,30,0.98)] px-4 py-3 text-center text-sm leading-6 text-[var(--color-text)]";
export const appAuthLinkClass = "text-[var(--color-primary)] transition hover:text-[#d8eff9]";
export const appAuthTitleClass = "text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] text-white";
export const appAuthSubtitleClass = "mx-auto max-w-[320px] text-sm leading-6 text-[var(--color-text)]";
export const appAuthEyebrowClass = "text-xs font-semibold uppercase text-[var(--color-muted)]";
export const appAuthSectionTitleClass = "text-xs font-semibold uppercase text-[var(--color-muted)]";
export const appAuthBodyTextClass = "text-[var(--color-text)]";

// Shell and navigation
export const appLinkRowClass = "flex items-center justify-between gap-3 text-sm text-[var(--color-muted)]";
// No border: the darker background sets it apart from the card, like the
// asset buttons below it.
export const appSegmentedClass = "grid gap-1.5 rounded-[10px] bg-[rgba(24,26,30,0.98)] p-1";
export const appSegmentButtonBaseClass = "min-h-[48px] min-w-0 rounded-[8px] px-1 py-2 text-center text-sm font-semibold transition-colors";
export const appSegmentButtonIdleClass = "text-[var(--color-muted)] hover:bg-[rgba(59,146,187,0.08)]";
export const appSegmentButtonActiveClass = "bg-[rgba(59,146,187,0.16)] text-[var(--color-primary)] shadow-none";
// A second-level switch (a choice inside the selected option, e.g. the
// currency of a Crypto Bot payment): the same look, smaller.
export const appCompactSegmentButtonBaseClass = "min-h-[36px] rounded-[7px] px-2.5 py-1 text-xs font-semibold transition-colors";
export const appShellButtonClass = "flex min-h-[60px] flex-1 flex-col items-center justify-center rounded-[10px] border border-[rgba(0,0,0,0.82)] bg-[rgba(24,26,30,0.62)] px-2 py-2 text-center transition-colors";
export const appShellButtonActiveClass = "border-[var(--color-primary)] bg-[rgba(59,146,187,0.14)] text-[var(--color-primary)] shadow-none [&>svg]:fill-none [&>svg]:stroke-current";
export const appShellButtonIdleClass = "text-[var(--color-text)] hover:bg-[rgba(59,146,187,0.08)] hover:text-[var(--color-primary)] [&>svg]:fill-none [&>svg]:stroke-current";
export const appShellButtonDisabledClass = "cursor-not-allowed border-[rgba(0,0,0,0.85)] bg-[rgba(24,26,30,0.42)] text-[var(--color-disabled)] opacity-60 [&>svg]:fill-none [&>svg]:stroke-current";

// Table and list
export const appTableHeaderClass = "grid w-full grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] border-b border-[rgba(43,48,55,0.95)] bg-[rgba(24,26,30,0.98)] px-1.5 py-1.5 text-xs uppercase text-[var(--color-muted)] [&>div]:min-w-0 [&>div]:overflow-hidden [&>div]:text-ellipsis [&>div]:whitespace-nowrap [&>div]:font-medium";
export const appTableRowClass = "grid w-full grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] border-b border-[rgba(36,40,46,0.95)] bg-transparent px-1.5 py-1.5 text-xs text-[var(--color-text)] [&>div]:min-w-0 [&>div]:overflow-hidden [&>div]:text-ellipsis [&>div]:whitespace-nowrap";

export function appInputClassName(className?: string) {
  return cn(appInputBaseClass, className);
}

export function appPrimaryButtonClassName(className?: string) {
  return cn(appPrimaryButtonClass, className);
}

export function appAuthInputClassName(className?: string) {
  return cn(appInputBaseClass, appAuthInputClass, className);
}

export function appAuthPrimaryButtonClassName(className?: string) {
  return cn(appPrimaryButtonClass, appAuthPrimaryButtonClass, className);
}

export function appOutlineButtonClassName(className?: string) {
  return cn(appOutlineButtonClass, className);
}

export function appSegmentButtonClassName(active = false, className?: string) {
  return cn(
    appSegmentButtonBaseClass,
    active ? appSegmentButtonActiveClass : appSegmentButtonIdleClass,
    className
  );
}

export function appCompactSegmentButtonClassName(active = false, className?: string) {
  return cn(
    appCompactSegmentButtonBaseClass,
    active ? appSegmentButtonActiveClass : appSegmentButtonIdleClass,
    className
  );
}
