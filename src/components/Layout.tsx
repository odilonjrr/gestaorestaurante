import { ReactNode, useEffect, useState } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { API_URL } from '../config'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const [bgStyle, setBgStyle] = useState('bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900')
  const [customColor, setCustomColor] = useState('')

  useEffect(() => {
    // Poll or fetch settings occasionally, or ideally use a context.
    // For now, fetch on mount and setup a listener or interval if needed, 
    // but a simple fetch on mount + maybe a custom event listener would work for immediate updates.
    const fetchSettings = () => {
        fetch(`${API_URL}/config`)
        .then(res => res.json())
        .then(data => {
            if (data && data.settings && data.settings.customBackground) {
                setCustomColor(data.settings.customBackground)
            } else if (data && data.customBackground) { // In case the endpoint returns flattened settings
                setCustomColor(data.customBackground)
            } else {
                setCustomColor('')
            }
        })
        .catch(err => console.error('Error fetching settings for layout:', err))
    }

    fetchSettings()

    // Listen for custom event 'settingsUpdated' to refresh immediately without reload
    const handleSettingsUpdate = () => fetchSettings()
    window.addEventListener('settingsUpdated', handleSettingsUpdate)

    return () => window.removeEventListener('settingsUpdated', handleSettingsUpdate)
  }, [])

  return (
    <div 
        className={`flex min-h-screen ${!customColor ? bgStyle : ''}`}
        style={customColor ? { backgroundColor: customColor } : {}}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header />
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
