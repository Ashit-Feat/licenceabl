export function AuthFormSideBlock() {
  return (
    <div className="relative hidden bg-muted lg:block">
      <img
        fetchPriority="high"
        src="/auth-bg.svg"
        alt="auth-bg"
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  )
}
