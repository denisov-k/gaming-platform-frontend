interface AppLoaderProps {
  fullScreen?: boolean
}

export function AppLoader({ fullScreen = false }: AppLoaderProps) {
  const wrapperClassName = fullScreen
    ? 'min-h-screen flex items-center justify-center'
    : 'flex w-full items-center justify-center py-6'

  return (
    <div className={wrapperClassName}>
      <div className="relative flex h-16 w-16 items-center justify-center">
        <div className="absolute h-16 w-16 rounded-full border-4 border-[rgba(107,133,173,0.18)]" />
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-[rgba(75,147,234,0.18)] border-t-[#4b93ea] border-r-[#74b6ff]" />
      </div>
    </div>
  )
}

