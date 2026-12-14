export function MeowLogo({ size = 22 }: { size?: number }) {
  return (
    <span className="zyo-logo" style={{ width: size, height: size }} aria-hidden="true">
      <img src="https://zyo.lol/template/img/circleLogo.svg" alt="" onError={(event) => { event.currentTarget.dataset.failed = "true"; }} />
      <svg className="zyo-logo-fallback" viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="9.5" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 1.5" />
        <path d="M6 18c4-1 4-8 9-9 4-1 5 4 10 2M7 23c5-1 6-6 11-6 3 0 5 2 8 0" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    </span>
  );
}
