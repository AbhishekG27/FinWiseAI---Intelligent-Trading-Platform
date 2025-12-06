import { useState, useEffect } from 'react'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { tradingViewTheme } from './theme/tradingViewTheme'
import { initScrollProgress } from './utils/scrollProgress'
import { preloadAllAIData } from './utils/preloadAIInsights'
import './styles/tradingViewAnimations.css'
import Dashboard from './components/Dashboard'
import StockBasket from './components/StockBasket'
import RealtimeChat from './components/RealtimeChat'
import Portfolio from './components/Portfolio'
import Expenses from './components/Expenses'
import TripMode from './components/TripMode'
import Analytics from './components/Analytics'
import Trading from './components/Trading'
import WealthPlanning from './components/WealthPlanning'
import StockSearch from './components/StockSearch'
import Navigation from './components/Navigation'
import FloatingChatbot from './components/FloatingChatbot'
import { ParticleBackground, NeuralNetworkBackground } from './components/FuturisticEffects'
import './App.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    },
  },
})

type Page = 'dashboard' | 'basket' | 'chat' | 'portfolio' | 'expenses' | 'trips' | 'analytics' | 'trading' | 'wealth-planning' | 'stock-search'

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard')

  useEffect(() => {
    // Initialize scroll progress indicator
    const cleanup = initScrollProgress()
    
    // Preload all AI insights and wealth planning data in the background
    // This ensures data is ready when users navigate to different pages
    // Use setTimeout to ensure it doesn't block initial render
    const preloadTimer = setTimeout(() => {
      try {
        preloadAllAIData(queryClient).catch((error) => {
          console.warn('Failed to preload AI data:', error)
          // Don't block the app if preloading fails
        })
      } catch (error) {
        console.warn('Error starting preload:', error)
      }
    }, 2000) // Wait 2 seconds after app loads to start preloading
    
    return () => {
      cleanup()
      clearTimeout(preloadTimer)
    }
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={tradingViewTheme}>
        <CssBaseline />
        <div style={{ 
          minHeight: '100vh', 
          background: 'linear-gradient(135deg, #0A0E1A 0%, #141923 50%, #1A1F2E 100%)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Animated gradient mesh overlay */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `
              radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.1) 0%, transparent 50%),
              radial-gradient(circle at 80% 80%, rgba(0, 217, 255, 0.1) 0%, transparent 50%),
              radial-gradient(circle at 50% 20%, rgba(0, 230, 118, 0.05) 0%, transparent 50%)
            `,
            pointerEvents: 'none',
            zIndex: 0,
            animation: 'pulse 20s ease-in-out infinite'
          }} />
          {/* Scroll progress indicator */}
          <div className="scroll-progress" id="scroll-progress" style={{ width: '0%' }} />
          {/* Futuristic Effects */}
          <ParticleBackground />
          <NeuralNetworkBackground />
          <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
          
          <main style={{ padding: '24px', maxWidth: '1600px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
            {currentPage === 'dashboard' && <Dashboard />}
            {currentPage === 'basket' && <StockBasket />}
            {currentPage === 'chat' && <RealtimeChat />}
            {currentPage === 'portfolio' && <Portfolio />}
            {currentPage === 'expenses' && <Expenses />}
            {currentPage === 'trips' && <TripMode />}
            {currentPage === 'analytics' && <Analytics />}
            {currentPage === 'trading' && <Trading />}
            {currentPage === 'wealth-planning' && <WealthPlanning />}
            {currentPage === 'stock-search' && <StockSearch />}
          </main>
          
          {/* Floating Chatbot - Available on all pages */}
          <FloatingChatbot />
        </div>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
