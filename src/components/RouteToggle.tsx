interface RouteToggleProps {
  routeVisible: boolean
  onToggle: (visible: boolean) => void
}

export function RouteToggle({ routeVisible, onToggle }: RouteToggleProps) {
  return (
    <button
      onClick={() => onToggle(!routeVisible)}
      className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono border border-ash/30 bg-charcoal text-offwhite hover:border-gold hover:text-gold transition"
    >
      <span className="w-3 h-3 rounded-full relative">
        {routeVisible ? (
          <span className="absolute inset-0 bg-gold opacity-80 animate-pulse-gold rounded-full" />
        ) : null}
      </span>
      <span>{routeVisible ? '[HIDE LCB ROUTE]' : '[SHOW LCB ROUTE]'}</span>
    </button>
  )
}
