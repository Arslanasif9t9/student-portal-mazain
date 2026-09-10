interface AlertBannerProps {
  message: string;
}

// Wired up in Phase 3 to show the "fee due in N days" banner (Section 13).
export function AlertBanner({ message }: AlertBannerProps) {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
      {message}
    </div>
  );
}
