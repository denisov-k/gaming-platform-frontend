import { cn } from "@/lib/utils";

export const appContentWidthClass = "mx-auto w-full";
export const appShellInsetClass = `${appContentWidthClass} px-4`;
export const appPageInsetClass = "w-full px-4";
export const appCardInsetClass = "px-4";

export const appSectionClass = cn(
  appContentWidthClass,
  "flex flex-col gap-4 px-4 py-4 text-white"
);

export const appFormCardClass = "flex w-full flex-col gap-4 rounded-[var(--radius-shell)] border border-[rgba(0,0,0,0.85)] bg-[rgba(29,32,36,0.96)] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.18)]";

export const appTitleClass = "text-lg font-semibold text-white";
export const appSubtitleClass = "text-sm leading-6 text-[var(--color-text)]";
export const appKickerClass = "text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]";

export const appFieldGroupClass = "flex flex-col gap-2";
export const appFormFieldsClass = "flex flex-col gap-4";
export const appFormActionsClass = "mt-1 flex flex-col gap-3";

export const appFieldLabelClass = "text-sm font-medium text-[var(--color-muted)]";

export const appInputBaseClass = "h-12 w-full rounded-[var(--radius-control)] border border-[rgba(0,0,0,0.85)] bg-[rgba(24,26,30,0.98)] px-4 text-base text-white outline-none transition placeholder:text-[rgba(148,154,162,0.72)] focus:border-[var(--color-primary)] focus:bg-[rgba(32,35,40,0.98)]";

export const appInputReadonlyClass = "bg-[rgba(24,26,30,0.92)] text-[var(--color-text)]";

export const appInputWithIconClass = "bg-[length:24px] bg-[position:8px_center] bg-no-repeat pl-10 pr-4";

export const appPrimaryButtonClass = "h-12 rounded-[var(--radius-control)] border-2 border-[var(--color-primary)] bg-transparent px-4 text-sm font-semibold text-[var(--color-primary)] transition hover:bg-[rgba(59,146,187,0.1)] disabled:cursor-not-allowed disabled:border-[var(--color-disabled)] disabled:text-[var(--color-disabled)] disabled:opacity-70";
export const appAuthCardClass = "flex w-full flex-col gap-5 rounded-[var(--radius-shell)] border border-[rgba(126,146,178,0.18)] bg-[linear-gradient(180deg,rgba(231,237,246,0.96),rgba(220,228,240,0.98))] p-5 shadow-[0_18px_50px_rgba(23,33,50,0.16)]";
export const appAuthInputClass = "border-[rgba(126,146,178,0.2)] bg-[rgba(245,248,252,0.88)] text-[#172132] placeholder:text-[rgba(91,105,128,0.7)] focus:border-[rgba(104,135,196,0.5)] focus:bg-[rgba(251,252,255,0.98)]";
export const appAuthPrimaryButtonClass = "border-[rgba(133,156,197,0.34)] bg-[linear-gradient(180deg,#f7f9fc,#d9e2ef)] text-[#172132] shadow-[0_10px_24px_rgba(35,52,84,0.14)] hover:brightness-[1.01]";
export const appAuthTelegramButtonClass = "border-[rgba(107,168,255,0.34)] bg-[linear-gradient(180deg,#74b6ff,#4b93ea)] text-white shadow-[0_10px_24px_rgba(59,112,196,0.28)] hover:brightness-[1.03]";
export const appAuthStatusInfoClass = "rounded-[20px] border border-[rgba(126,146,178,0.16)] bg-[rgba(244,247,252,0.68)] px-4 py-3 text-center text-sm leading-6 text-[#55647d]";
export const appAuthLinkClass = "text-[#556d93] transition hover:text-[#172132]";
export const appAuthTitleClass = "text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#172132]";
export const appAuthSubtitleClass = "mx-auto max-w-[320px] text-sm leading-6 text-[#55647d]";
export const appAuthEyebrowClass = "text-xs font-semibold uppercase tracking-[0.12em] text-[#6e7f9d]";
export const appAuthSectionTitleClass = "text-xs font-semibold uppercase tracking-[0.12em] text-[#6e7f9d]";
export const appAuthBodyTextClass = "text-[#172132]";

export const appOutlineButtonClass = "h-12 rounded-[var(--radius-control)] border border-[rgba(0,0,0,0.85)] bg-[rgba(29,32,36,0.96)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-70";

export const appInfoTextClass = "text-sm leading-6 text-[var(--color-text)]";

export const appHintTextClass = "text-xs leading-5 text-[var(--color-muted)]";

export const appSuccessTextClass = "text-sm text-[var(--color-text)]";

export const appErrorTextClass = "text-sm text-red-400";

export const appMessageTextClass = "text-sm font-medium text-white";

export const appLinkRowClass = "flex items-center justify-between gap-3 text-sm text-[var(--color-muted)]";
export const appMutedPanelClass = "rounded-[12px] border border-[rgba(0,0,0,0.85)] bg-[rgba(29,32,36,0.96)] px-4 py-3";
export const appActionIconButtonClass = "flex h-10 w-10 items-center justify-center rounded-[8px] border border-[rgba(0,0,0,0.85)] bg-[rgba(24,26,30,0.98)] text-[var(--color-primary)] transition hover:border-[var(--color-primary)] hover:bg-[rgba(59,146,187,0.08)] [&>svg]:fill-none [&>svg]:stroke-current";
export const appSegmentedClass = "grid gap-2 rounded-[12px] border border-[rgba(0,0,0,0.85)] bg-[rgba(29,32,36,0.96)] p-1";
export const appSegmentButtonBaseClass = "min-h-[48px] rounded-[8px] px-3 py-2 text-sm font-semibold transition-colors";
export const appSegmentButtonIdleClass = "text-[var(--color-muted)] hover:bg-[rgba(59,146,187,0.08)]";
export const appSegmentButtonActiveClass = "bg-[rgba(59,146,187,0.16)] text-[var(--color-primary)] shadow-none";
export const appAltSegmentButtonActiveClass = "bg-[rgba(59,146,187,0.16)] text-[var(--color-primary)] shadow-none";
export const appTableHeaderClass = "grid w-full grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] border-b border-[rgba(0,0,0,0.85)] bg-[rgba(24,26,30,0.98)] px-1 py-2 text-xs uppercase text-[var(--color-muted)] [&>div]:min-w-0 [&>div]:overflow-hidden [&>div]:text-ellipsis [&>div]:whitespace-nowrap [&>div]:font-medium";
export const appTableRowClass = "grid w-full grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] border-b border-[rgba(30,34,40,1)] bg-transparent px-1 py-2 text-xs text-[var(--color-text)] [&>div]:min-w-0 [&>div]:overflow-hidden [&>div]:text-ellipsis [&>div]:whitespace-nowrap";
export const appStatusInfoClass = "rounded-[12px] border border-[rgba(0,0,0,0.85)] bg-[rgba(29,32,36,0.96)] px-4 py-3 text-sm leading-6 text-[var(--color-text)]";
export const appStatusSuccessClass = "rounded-[12px] border border-[rgba(59,146,187,0.4)] bg-[rgba(59,146,187,0.1)] px-4 py-3 text-sm leading-6 text-[var(--color-text)]";
export const appStatusWarningClass = "rounded-[12px] border border-[rgba(255,92,116,0.36)] bg-[rgba(255,92,116,0.08)] px-4 py-3 text-sm leading-6 text-[var(--color-text)]";
export const appEmptyStateClass = "rounded-[12px] border border-[rgba(0,0,0,0.85)] bg-[rgba(29,32,36,0.96)] px-4 py-6 text-center text-sm text-[var(--color-muted)]";
export const appShellButtonClass = "flex min-h-[62px] flex-1 flex-col items-center justify-center rounded-[12px] border border-[rgba(0,0,0,0.85)] bg-[rgba(24,26,30,0.72)] px-2 py-2 text-center transition-colors";
export const appShellButtonActiveClass = "border-[var(--color-primary)] bg-[rgba(59,146,187,0.14)] text-[var(--color-primary)] shadow-none [&>svg]:fill-none [&>svg]:stroke-current";
export const appShellButtonIdleClass = "text-[var(--color-text)] hover:bg-[rgba(59,146,187,0.08)] hover:text-[var(--color-primary)] [&>svg]:fill-none [&>svg]:stroke-current";
export const appShellButtonDisabledClass = "cursor-not-allowed border-[rgba(0,0,0,0.85)] bg-[rgba(24,26,30,0.42)] text-[var(--color-disabled)] opacity-60 [&>svg]:fill-none [&>svg]:stroke-current";
export const appMetaCapsClass = "text-xs font-semibold uppercase";
export const appDenseTextClass = "text-sm font-semibold";
export const appAccentTextClass = "text-base font-semibold";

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

export function appAltSegmentButtonClassName(active = false, className?: string) {
  return cn(
    appSegmentButtonBaseClass,
    active ? appAltSegmentButtonActiveClass : "bg-[#0d3553] text-[#d8eff9] hover:bg-[#13466c]",
    className
  );
}
