export function Mark({ className = "size-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path
        d="M8 22.5h16"
        stroke="#f6f1e8"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M11 22.5V14.5a3 3 0 0 1 6 0v8"
        fill="none"
        stroke="#f6f1e8"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M17 22.5V12.5a3 3 0 0 1 6 0v10"
        fill="none"
        stroke="#e07a3d"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
