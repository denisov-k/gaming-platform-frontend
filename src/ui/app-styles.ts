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

export function appInputClassName(className?: string) {
  return cn(appInputBaseClass, className);
}

export function appPrimaryButtonClassName(className?: string) {
  return cn(appPrimaryButtonClass, className);
}

export function appOutlineButtonClassName(className?: string) {
  return cn(appOutlineButtonClass, className);
}
