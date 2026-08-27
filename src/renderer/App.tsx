import React, { useEffect, useState } from 'react'
import MainWindow from './components/MainWindow'
import ReminderOverlay from './components/ReminderOverlay'

export default function App() {
  const [view, setView] = useState<'main' | 'overlay'>('main')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const viewParam = params.get('view')
    if (viewParam === 'overlay') {
      setView('overlay')
    } else {
      setView('main')
    }
  }, [])

  if (view === 'overlay') {
    return <ReminderOverlay />
  }

  return <MainWindow />
}
