import React, { useEffect, useRef, useState } from 'react'
import { Zap } from 'lucide-react'

interface AnnouncementTickerProps {
  spaces: any[]
}

function getSpaceKey(space: any) {
  const slug = (space?.slug ?? '').toString().trim()
  if (slug) return `slug:${slug}`

  const brandName = (space?.brand_name ?? '').toString().trim()
  if (brandName) return `brand:${brandName}`

  return `index:${space?.id ?? ''}`
}

function buildAnnouncementMessages(previousSpaces: any[], currentSpaces: any[]) {
  const previousByKey = new Map(previousSpaces.map((space) => [getSpaceKey(space), space]))
  const messages: string[] = []

  currentSpaces.forEach((space) => {
    const key = getSpaceKey(space)
    const previousSpace = previousByKey.get(key)

    if (!previousSpace) {
      const name = space?.brand_name || space?.slug || 'A new space'
      const status = (space?.status || 'Unknown').toString().trim() || 'Unknown'
      messages.push(`🆕 New space added: ${name} (${status})`)
      return
    }

    if (previousSpace.status !== space.status) {
      const name = space?.brand_name || space?.slug || 'A space'
      const fromStatus = (previousSpace.status || 'Unknown').toString().trim() || 'Unknown'
      const toStatus = (space.status || 'Unknown').toString().trim() || 'Unknown'
      messages.push(`🔄 Status updated: ${name} changed from ${fromStatus} to ${toStatus}`)
    }
  })

  return messages
}

export default function AnnouncementTicker({ spaces }: AnnouncementTickerProps) {
  const [messages, setMessages] = useState<string[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const previousSpacesRef = useRef<any[] | null>(null)

  useEffect(() => {
    if (!spaces) {
      previousSpacesRef.current = []
      return
    }

    if (!previousSpacesRef.current) {
      previousSpacesRef.current = spaces
      return
    }

    const nextMessages = buildAnnouncementMessages(previousSpacesRef.current, spaces)
    if (nextMessages.length > 0) {
      setMessages(nextMessages)
      setActiveIndex(0)
    } else {
      setMessages([])
    }

    previousSpacesRef.current = spaces
  }, [spaces])

  useEffect(() => {
    if (messages.length === 0) return

    const interval = window.setInterval(() => {
      setActiveIndex((prevIndex) => (prevIndex + 1) % messages.length)
    }, 8000)

    return () => window.clearInterval(interval)
  }, [messages])

  if (messages.length === 0) {
    return null
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-slate-50 border-t border-border px-6 py-3 overflow-hidden">
      <div className="flex items-center gap-3">
        <Zap className="w-5 h-5 text-blue-600 flex-shrink-0 animate-pulse" />
        <div className="flex-1 overflow-hidden">
          <p className="text-sm font-medium text-foreground whitespace-nowrap ticker-slide">
            {messages[activeIndex]}
          </p>
        </div>
      </div>
    </div>
  )
}
