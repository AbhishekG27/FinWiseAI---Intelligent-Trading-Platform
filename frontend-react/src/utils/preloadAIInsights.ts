/**
 * Preload AI Insights for all sections on app startup
 * This ensures AI analysis is ready when users navigate to different pages
 */
import { QueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE } from '../config/api'

const USER_ID = 1

// All sections that have AI insights
const AI_INSIGHTS_SECTIONS = [
  'dashboard',
  'portfolio',
  'expenses',
  'stock_basket',
  'analytics',
  'wealth_planning'
] as const

/**
 * Preload AI insights for all sections
 * Fetches actual AI insights from the backend
 */
export async function preloadAIInsights(queryClient: QueryClient) {
  console.log('🚀 Preloading AI insights for all sections...')
  
  // Prefetch AI insights for all sections in parallel
  const prefetchPromises = AI_INSIGHTS_SECTIONS.map(async (section) => {
    try {
      await queryClient.prefetchQuery({
        queryKey: ['aiInsights', section, USER_ID],
        queryFn: async () => {
          const response = await axios.post(`${API_BASE}/ai-insights/generate`, {
            section,
            user_id: USER_ID,
          })
          return response.data
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
      })
      console.log(`✅ Pre-fetched AI insights for ${section}`)
    } catch (error) {
      console.warn(`⚠️ Failed to pre-fetch insights for ${section}:`, error)
    }
  })
  
  await Promise.allSettled(prefetchPromises)
  console.log('✅ AI insights preloading completed')
}

/**
 * Preload wealth planning data
 * Note: This is optional - wealth planning can be loaded on-demand
 */
export async function preloadWealthPlanning(queryClient: QueryClient) {
  // Wealth planning is loaded on-demand when user visits the page
  // No need to preload as it requires backend API call
  console.log('✅ Wealth planning will be loaded on-demand')
}

/**
 * Preload all AI-related data on app startup
 */
export async function preloadAllAIData(queryClient: QueryClient) {
  // Run all preloads in parallel
  await Promise.allSettled([
    preloadAIInsights(queryClient),
    preloadWealthPlanning(queryClient),
  ])
  console.log('🎉 All AI data preloading completed')
}

