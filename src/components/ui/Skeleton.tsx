interface Props {
  className?: string
}

export default function Skeleton({ className = '' }: Props) {
  return (
    <div
      className={`animate-shimmer rounded-lg bg-overlay/10 bg-gradient-to-r from-transparent via-overlay/10 to-transparent bg-[length:200%_100%] ${className}`}
    />
  )
}
