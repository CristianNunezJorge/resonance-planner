import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

interface Tab {
  // Unique in the page: the ids of the tab and of its panel are made from it
  id: string
  label: string
  panel: ReactNode
}

interface TabsProps {
  // The name of the group for screen readers
  label: string
  tabs: Tab[]
}

// The tabs of WAI-ARIA: the arrows, Home and End move between them, and only the chosen one is in the order of Tab.
// Every panel stays mounted and only one is shown, so what was typed in a panel is still there when the tab changes.
function Tabs({ label, tabs }: TabsProps) {
  const [activeId, setActiveId] = useState(tabs[0].id)
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = tabs.findIndex((tab) => tab.id === activeId)
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }
    if (!(event.key in targets)) {
      return
    }
    event.preventDefault()
    const next = tabs[targets[event.key]].id
    setActiveId(next)
    buttonRefs.current[next]?.focus()
  }

  return (
    <>
      <ul className="nav nav-tabs mb-3" role="tablist" aria-label={label}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeId
          return (
            <li key={tab.id} className="nav-item" role="presentation">
              <button
                ref={(element) => {
                  buttonRefs.current[tab.id] = element
                }}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                className={isActive ? 'nav-link active' : 'nav-link'}
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveId(tab.id)}
                onKeyDown={handleKeyDown}
              >
                {tab.label}
              </button>
            </li>
          )
        })}
      </ul>
      {/* tabIndex lets the keyboard reach a panel from its tab */}
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          tabIndex={0}
          hidden={tab.id !== activeId}
        >
          {tab.panel}
        </div>
      ))}
    </>
  )
}

export default Tabs
