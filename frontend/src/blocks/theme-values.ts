import type { SlotTheme } from "./types";

export const slotTheme: SlotTheme = {
  AuthForm: {
    error: "text-[12px] text-red-600",
    field: "flex flex-col gap-[4px]",
    form: "flex flex-col gap-[16px]",
    input:
      "h-[40px] w-full rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[12px] text-[14px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    label: "text-[12px] font-medium text-[var(--brand-fg-muted)]",
    link: "text-[12px] text-[var(--brand-primary)] underline transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:text-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    notice:
      "mt-[12px] rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-bg)] p-[12px] text-[12px] text-[var(--brand-fg-muted)]",
    root: "mx-auto w-full max-w-[400px] rounded-[16px] border border-[var(--brand-border)] bg-[var(--brand-surface)] p-[20px] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    sso: "flex flex-col gap-[8px] pt-[16px] border-t border-[var(--brand-border)]",
    ssoButton:
      "h-[40px] w-full rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)] px-[16px] text-[14px] text-[var(--brand-fg)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    submit:
      "h-[40px] w-full rounded-full bg-[var(--brand-primary)] px-[16px] text-[14px] font-medium text-[var(--brand-surface)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    title:
      "text-[30px] font-[family-name:var(--brand-font-heading)] font-semibold text-[var(--brand-fg)] mb-[16px]",
  },
  DataForm: {
    actions:
      "flex items-center justify-end gap-[8px] pt-[16px] border-t border-[var(--brand-border)]",
    checkbox:
      "h-[16px] w-[16px] rounded-[4px] border border-[var(--brand-border)] bg-[var(--brand-bg)] accent-[var(--brand-primary)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    error: "text-[12px] text-red-600",
    field: "flex flex-col gap-[4px]",
    input:
      "h-[40px] w-full rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[12px] text-[14px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    label: "text-[12px] font-medium text-[var(--brand-fg-muted)]",
    notice:
      "rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-bg)] p-[12px] text-[12px] text-[var(--brand-fg-muted)]",
    root: "w-full max-w-[800px] flex flex-col gap-[16px] rounded-[16px] border border-[var(--brand-border)] bg-[var(--brand-surface)] p-[20px] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    select:
      "h-[40px] w-full rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[12px] text-[14px] text-[var(--brand-fg)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    submit:
      "h-[40px] rounded-full bg-[var(--brand-primary)] px-[16px] text-[14px] font-medium text-[var(--brand-surface)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    textarea:
      "min-h-[96px] w-full rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-bg)] p-[12px] text-[14px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
  },
  DataList: {
    action:
      "h-[32px] rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)] px-[12px] text-[12px] text-[var(--brand-fg)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    badge:
      "rounded-full border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[8px] py-[4px] text-[12px] text-[var(--brand-fg)]",
    empty:
      "rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-surface)] p-[20px] text-center text-[14px] text-[var(--brand-fg-muted)]",
    error: "rounded-[8px] border border-[var(--brand-border)] p-[12px] text-[14px] text-red-600",
    image: "h-[40px] w-[40px] rounded-[8px] border border-[var(--brand-border)] object-cover",
    item: "flex items-center gap-[12px] rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-surface)] p-[12px] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    itemMeta: "ml-auto text-[12px] text-[var(--brand-fg-muted)]",
    itemSubtitle: "text-[12px] text-[var(--brand-fg-muted)]",
    itemTitle:
      "text-[14px] font-medium font-[family-name:var(--brand-font-heading)] text-[var(--brand-fg)]",
    list: "flex flex-col gap-[8px]",
    root: "w-full max-w-[800px] flex flex-col gap-[12px] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    search:
      "h-[40px] w-full rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[12px] text-[14px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    skeleton:
      "h-[56px] w-full animate-pulse rounded-[8px] bg-[var(--brand-hover)] motion-reduce:animate-none",
  },
  DataTable: {
    cell: "px-[16px] py-[12px] text-[14px] text-[var(--brand-fg)]",
    empty: "px-[16px] py-[20px] text-center text-[14px] text-[var(--brand-fg-muted)]",
    error: "px-[16px] py-[12px] text-[14px] text-red-600",
    filter:
      "h-[36px] rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[12px] text-[14px] text-[var(--brand-fg)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    head: "border-b border-[var(--brand-border)] bg-[var(--brand-bg)]",
    headCell: "px-[16px] py-[12px] text-left text-[12px] font-medium text-[var(--brand-fg-muted)]",
    pageButton:
      "h-[32px] min-w-[32px] rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)] px-[12px] text-[12px] text-[var(--brand-fg)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    pagination:
      "flex items-center justify-end gap-[8px] p-[12px] border-t border-[var(--brand-border)]",
    root: "w-full max-w-[800px] rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-surface)] text-[14px] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    row: "border-b border-[var(--brand-border)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    search:
      "h-[36px] w-full rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[12px] text-[14px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    skeleton:
      "h-[16px] w-full animate-pulse rounded-[8px] bg-[var(--brand-hover)] motion-reduce:animate-none",
    table: "w-full border-collapse text-[14px]",
    toolbar: "flex items-center gap-[8px] p-[16px] border-b border-[var(--brand-border)]",
  },
};
