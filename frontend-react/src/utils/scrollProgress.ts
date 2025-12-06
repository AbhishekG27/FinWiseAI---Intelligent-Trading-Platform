// Scroll Progress Indicator Utility
export const initScrollProgress = () => {
  const progressBar = document.getElementById('scroll-progress')
  if (!progressBar) return

  const updateProgress = () => {
    const windowHeight = window.innerHeight
    const documentHeight = document.documentElement.scrollHeight
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop
    const scrollableHeight = documentHeight - windowHeight
    const progress = (scrollTop / scrollableHeight) * 100

    progressBar.style.width = `${Math.min(progress, 100)}%`
  }

  window.addEventListener('scroll', updateProgress, { passive: true })
  updateProgress() // Initial update

  return () => {
    window.removeEventListener('scroll', updateProgress)
  }
}

