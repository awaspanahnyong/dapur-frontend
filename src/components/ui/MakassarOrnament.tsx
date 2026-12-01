export function MakassarOrnament({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-10 bg-sand-border sm:w-16" />
      <svg
        width="24"
        height="14"
        viewBox="0 0 24 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-terracotta"
      >
        <path
          d="M12 1L17 7L12 13L7 7L12 1Z"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="currentColor"
          fillOpacity="0.15"
        />
        <path d="M2 7L5 4L8 7L5 10L2 7Z" stroke="#76503D" strokeWidth="1.2" />
        <path d="M16 7L19 4L22 7L19 10L16 7Z" stroke="#76503D" strokeWidth="1.2" />
      </svg>
      <span className="h-px w-10 bg-sand-border sm:w-16" />
    </div>
  );
}
