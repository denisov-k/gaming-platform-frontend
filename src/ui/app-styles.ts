import { cn } from "@/lib/utils";

export const appContentWidthClass = "mx-auto w-full max-w-[432px]";
export const appShellInsetClass = `${appContentWidthClass} px-4`;
export const appPageInsetClass = "w-full px-4";
export const appCardInsetClass = "px-4";

export const appSectionClass = cn(
  appContentWidthClass,
  "flex flex-col gap-4 px-4 py-4 text-white"
);

export const appFormCardClass = "flex w-full flex-col gap-4 rounded-[var(--radius-shell)] border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.2)]";

export const appTitleClass = "text-lg font-semibold text-white";
export const appSubtitleClass = "text-sm leading-6 text-[var(--color-text)]";
export const appKickerClass = "text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]";

export const appFieldGroupClass = "flex flex-col gap-2";
export const appFormFieldsClass = "flex flex-col gap-4";
export const appFormActionsClass = "mt-1 flex flex-col gap-3";

export const appFieldLabelClass = "text-sm font-medium tracking-[0.01em] text-[var(--color-muted)]";

export const appInputBaseClass = "h-12 w-full rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[rgba(8,23,35,0.88)] px-4 text-base text-white outline-none transition placeholder:text-[rgba(152,190,208,0.66)] focus:border-[var(--color-primary)] focus:bg-[rgba(10,28,42,0.96)]";

export const appInputReadonlyClass = "bg-[rgba(5,17,27,0.9)] text-[var(--color-text)]";

export const appInputWithIconClass = "bg-[length:24px] bg-[position:8px_center] bg-no-repeat pl-10 pr-4";

export const appPrimaryButtonClass = "h-12 rounded-[var(--radius-control)] border border-[rgba(122,207,234,0.32)] bg-[linear-gradient(180deg,var(--color-primary-strong),var(--color-primary))] px-4 text-sm font-semibold text-[#0a1c29] shadow-[0_10px_24px_rgba(91,184,215,0.22)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70";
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

export const appOutlineButtonClass = "h-12 rounded-[var(--radius-control)] border border-[rgba(125,184,211,0.18)] bg-[linear-gradient(180deg,rgba(15,34,48,0.9),rgba(10,22,32,0.96))] px-4 text-sm font-semibold text-[var(--color-primary-strong)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition hover:bg-[linear-gradient(180deg,rgba(18,43,61,0.94),rgba(12,27,38,0.98))] hover:border-[rgba(122,207,234,0.34)] disabled:cursor-not-allowed disabled:opacity-70";

export const appInfoTextClass = "text-sm leading-6 text-[var(--color-text)]";

export const appHintTextClass = "text-xs leading-5 text-[var(--color-muted)]";

export const appSuccessTextClass = "text-sm text-[var(--color-text)]";

export const appErrorTextClass = "text-sm text-red-400";

export const appMessageTextClass = "text-sm font-medium text-white";

export const appLinkRowClass = "flex items-center justify-between gap-3 text-sm text-[var(--color-muted)]";
export const appMutedPanelClass = "rounded-[22px] border border-[rgba(125,184,211,0.12)] bg-[linear-gradient(180deg,rgba(16,37,53,0.92),rgba(11,26,38,0.92))] px-4 py-3";
export const appActionIconButtonClass = "flex h-10 w-10 items-center justify-center rounded-[16px] border border-[rgba(125,184,211,0.14)] bg-[rgba(13,38,54,0.92)] text-[var(--color-primary-strong)] transition hover:bg-[rgba(19,52,73,0.96)] hover:border-[rgba(122,207,234,0.26)]";
export const appSegmentedClass = "grid gap-2 rounded-[22px] border border-[rgba(125,184,211,0.12)] bg-[rgba(12,27,39,0.88)] p-1";
export const appSegmentButtonBaseClass = "min-h-[48px] rounded-[16px] px-3 py-2 text-sm font-semibold transition-colors";
export const appSegmentButtonIdleClass = "text-[var(--color-muted)] hover:bg-[rgba(91,184,215,0.12)]";
export const appSegmentButtonActiveClass = "bg-[linear-gradient(180deg,var(--color-primary-strong),var(--color-primary))] text-[#0a1c29]";
export const appAltSegmentButtonActiveClass = "bg-[#ffd98a] text-[#162635]";
export const appTableHeaderClass = "grid w-full grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] rounded-[18px] border border-[rgba(125,184,211,0.1)] bg-[rgba(13,30,43,0.92)] px-3 py-2 text-xs uppercase tracking-[0.04em] text-[var(--color-muted)] [&>div]:min-w-0 [&>div]:overflow-hidden [&>div]:text-ellipsis [&>div]:whitespace-nowrap [&>div]:font-medium";
export const appTableRowClass = "grid w-full grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] rounded-[18px] border border-[rgba(125,184,211,0.08)] bg-[rgba(18,38,54,0.9)] px-3 py-2 text-xs text-[#f0d39b] [&>div]:min-w-0 [&>div]:overflow-hidden [&>div]:text-ellipsis [&>div]:whitespace-nowrap";
export const appStatusInfoClass = "rounded-[22px] border border-[rgba(125,184,211,0.12)] bg-[rgba(15,36,52,0.94)] px-4 py-3 text-sm leading-6 text-[var(--color-text)]";
export const appStatusSuccessClass = "rounded-[22px] border border-[rgba(122,207,234,0.18)] bg-[rgba(13,57,80,0.92)] px-4 py-3 text-sm leading-6 text-[var(--color-text)]";
export const appStatusWarningClass = "rounded-[22px] border border-[rgba(255,217,138,0.18)] bg-[rgba(61,42,18,0.92)] px-4 py-3 text-sm leading-6 text-[#ffe0a1]";
export const appEmptyStateClass = "rounded-[22px] border border-[rgba(125,184,211,0.08)] bg-[rgba(18,38,54,0.86)] px-4 py-6 text-center text-sm text-[var(--color-muted)]";
export const appShellButtonClass = "flex min-h-[62px] flex-1 flex-col items-center justify-center rounded-[24px] border border-[rgba(125,184,211,0.18)] bg-[linear-gradient(180deg,rgba(19,39,55,0.95),rgba(12,24,35,0.98))] px-2 py-2 text-center shadow-[0_8px_20px_rgba(0,0,0,0.16)] transition-colors";
export const appShellButtonActiveClass = "border-[rgba(122,207,234,0.4)] bg-[linear-gradient(180deg,var(--color-primary-strong),var(--color-primary))] text-[#0a1c29] shadow-[0_10px_22px_rgba(91,184,215,0.28)] [&_g]:fill-[#0a1c29] [&_path]:fill-[#0a1c29]";
export const appShellButtonIdleClass = "text-[var(--color-primary)] [&_g]:fill-[var(--color-primary)] [&_path]:fill-[var(--color-primary)]";
export const appShellButtonDisabledClass = "cursor-not-allowed border-[rgba(91,111,123,0.28)] bg-[rgba(11,20,28,0.9)] text-[var(--color-disabled)] opacity-60 [&_g]:fill-[var(--color-disabled)] [&_path]:fill-[var(--color-disabled)]";
export const appMetaCapsClass = "text-xs font-semibold uppercase tracking-[0.08em]";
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
