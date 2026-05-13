interface AppLoaderProps {
  fullScreen?: boolean
}

export function AppLoader({ fullScreen = false }: AppLoaderProps) {
  const wrapperClassName = fullScreen
    ? 'flex min-h-dvh w-full items-center justify-center'
    : 'flex min-h-[240px] w-full flex-1 items-center justify-center'

  return (
    <div className={wrapperClassName}>
      <div className="relative flex h-16 w-16 items-center justify-center">
        <div className="absolute h-16 w-16 rounded-full border-4 border-[rgba(59,146,187,0.16)]" />
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-[rgba(59,146,187,0.12)] border-t-[var(--color-primary)] border-r-[var(--color-primary)]" />
      </div>
    </div>
  )
}
