import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { BottomTabBar } from './BottomTabBar'

/**
 * App shell: fixed Header (68px) + scrollable outlet + fixed BottomTabBar.
 * Bottom offset accounts for the 52px capsule + 8px inset + safe-area.
 */
export function AppLayout() {
  return (
    <div className="mx-auto min-h-screen max-w-[430px] bg-background">
      <Header />
      <main className="pb-[calc(52px+16px+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  )
}
