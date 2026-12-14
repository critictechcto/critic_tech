/** The critic tech lens mark. */
export function Mark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true" style={{ display: "block" }}>
      <circle cx="9" cy="9" r="7.25" fill="none" stroke="var(--lime-text)" strokeWidth="1.5" />
      <circle cx="9" cy="9" r="2.25" fill="var(--lime-text)" />
    </svg>
  );
}
