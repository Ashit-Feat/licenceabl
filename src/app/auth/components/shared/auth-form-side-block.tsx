export function AuthFormSideBlock() {
  return (
    <div className="relative hidden bg-muted lg:block">
      <img
        fetchPriority="high"
        src="/auth-side-bg.jpg"
        alt="Feat auth-side-bg"
        className="absolute inset-0 h-full w-full object-cover dark:brightness-40 dark:grayscale"
      />
    </div>
  )
}
