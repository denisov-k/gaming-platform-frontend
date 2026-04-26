import { cn } from "@/lib/utils";

export const appContentWidthClass = "mx-auto w-full max-w-[432px]";

export const appSectionClass = cn(
  appContentWidthClass,
  "flex flex-col gap-4 px-4 py-4 text-white"
);

export const appFormCardClass = "flex w-full flex-col gap-4 rounded-[28px] bg-[#082032] p-6";

export const appTitleClass = "text-lg font-semibold text-white";

export const appFieldGroupClass = "flex flex-col gap-2";

export const appFieldLabelClass = "text-sm font-medium text-[#9cc8de]";

export const appInputBaseClass = "h-12 w-full rounded-[20px] border border-[#1f536f] bg-[#071d2f] px-4 text-base text-white outline-none transition focus:border-[#3b92bb]";

export const appInputReadonlyClass = "bg-[#04131f] text-[#d8eff9]";

export const appInputWithIconClass = "bg-[length:24px] bg-[position:8px_center] bg-no-repeat pl-10 pr-4";

export const appPrimaryButtonClass = "h-12 rounded-[20px] bg-[#3b92bb] px-4 text-sm font-semibold text-white transition hover:bg-[#4ea5cd] disabled:cursor-not-allowed disabled:opacity-70";

export const appOutlineButtonClass = "h-12 rounded-[20px] border-2 border-[#3b92bb] px-4 text-sm font-semibold text-[#3b92bb] transition hover:bg-[#0d3553] disabled:cursor-not-allowed disabled:opacity-70";

export const appInfoTextClass = "text-sm leading-6 text-[#d8eff9]";

export const appHintTextClass = "text-xs leading-5 text-[#9cc8de]";

export const appSuccessTextClass = "text-sm text-[#9cc8de]";

export const appErrorTextClass = "text-sm text-red-400";

export const appMessageTextClass = "text-sm font-medium text-white";

export const appLinkRowClass = "flex items-center justify-between gap-3 text-sm text-[#9cc8de]";
export const appMutedPanelClass = "rounded-2xl bg-[#06243a] p-3";
export const appSegmentedClass = "grid gap-2 rounded-2xl bg-[#06243a] p-1";
export const appSegmentButtonBaseClass = "min-h-[48px] rounded-[18px] px-3 py-2 text-sm font-semibold transition-colors";
export const appSegmentButtonIdleClass = "text-[#9cc8de] hover:bg-[#0d3553]";
export const appSegmentButtonActiveClass = "bg-[#3b92bb] text-white";
export const appAltSegmentButtonActiveClass = "bg-[#ffd166] text-[#082032]";
export const appTableHeaderClass = "grid w-full grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] rounded-xl bg-[#06243a] px-3 py-2 text-xs text-[rgb(228,197,153)] [&>div]:min-w-0 [&>div]:overflow-hidden [&>div]:text-ellipsis [&>div]:whitespace-nowrap [&>div]:font-medium";
export const appTableRowClass = "grid w-full grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] rounded-xl bg-[#082032] px-3 py-2 text-xs text-[rgb(228,197,153)] [&>div]:min-w-0 [&>div]:overflow-hidden [&>div]:text-ellipsis [&>div]:whitespace-nowrap";
export const appStatusInfoClass = "rounded-2xl bg-[#06243a] px-4 py-3 text-sm leading-6 text-[#d8eff9]";
export const appStatusSuccessClass = "rounded-2xl bg-[#0d3553] px-4 py-3 text-sm leading-6 text-[#d8eff9]";
export const appStatusWarningClass = "rounded-2xl bg-[#3a2a0f] px-4 py-3 text-sm leading-6 text-[#ffd166]";
export const appEmptyStateClass = "rounded-2xl bg-[#082032] px-4 py-6 text-center text-sm text-[#9cc8de]";
export const appShellButtonClass = "flex min-h-[60px] flex-1 flex-col items-center justify-center rounded-[20px] border border-[#3b92bb] bg-[#082032] px-2 py-2 text-center transition-colors";
export const appShellButtonActiveClass = "bg-[#3b92bb] text-[#22313A] [&_g]:fill-[#22313A] [&_path]:fill-[#22313A]";
export const appShellButtonIdleClass = "text-[#3b92bb] [&_g]:fill-[#3b92bb] [&_path]:fill-[#3b92bb]";
export const appShellButtonDisabledClass = "cursor-not-allowed border-[#36515e] bg-[#061520] text-[#36515e] opacity-60 [&_g]:fill-[#36515e] [&_path]:fill-[#36515e]";

export function appInputClassName(className?: string) {
  return cn(appInputBaseClass, className);
}

export function appPrimaryButtonClassName(className?: string) {
  return cn(appPrimaryButtonClass, className);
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
