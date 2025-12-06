import { useState, useEffect } from 'react'
import { Grid, Card, CardContent, Typography, Box, Chip, LinearProgress, Avatar, Button, Breadcrumbs, Link } from '@mui/material'
import { 
  AccountBalance, 
  TrendingUp, 
  TrendingDown, 
  ShoppingBasket, 
  ShowChart,
  ArrowUpward,
  ArrowDownward,
  Add,
  Receipt,
  SmartToy,
  FiberManualRecord,
  Home,
  Warning,
  Lightbulb,
  TrackChanges,
} from '@mui/icons-material'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE } from '../config/api'
import { tradingColors } from '../theme/tradingViewTheme'
import AIInsights from './AIInsights'
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts'

const USER_ID = 1

interface MetricCardProps {
  icon: React.ReactNode
  label: string
  value: string
  change?: {
    amount: number
    percent: number
  }
  iconColor: string
  gradient?: string
  sparkline?: number[]
  onClick?: () => void
}

function MetricCard({ icon, label, value, change, iconColor, gradient, sparkline, onClick }: MetricCardProps) {
  const isPositive = change ? change.amount >= 0 : true
  
  return (
    <Card 
      className="metric-card card-entrance card-3d"
      onClick={onClick}
      sx={{
        height: 180,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        background: gradient || `linear-gradient(135deg, ${tradingColors.backgroundCard} 0%, ${tradingColors.backgroundSecondary} 100%)`,
      }}
    >
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 }, position: 'relative', zIndex: 1 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
          <Typography 
            variant="overline" 
            sx={{ 
              color: tradingColors.textMuted, 
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.5px'
            }}
          >
            {label}
          </Typography>
          <Box 
            sx={{ 
              color: iconColor, 
              fontSize: 32,
              width: 48,
              height: 48,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '12px',
              backdropFilter: 'blur(10px)',
            }}
          >
            {icon}
          </Box>
        </Box>
        
        <Typography 
          variant="h4" 
          className="financial-number"
          sx={{ 
            fontSize: '32px',
            fontWeight: 700,
            color: tradingColors.textPrimary,
            mb: change ? 1 : 0,
            lineHeight: 1.2
          }}
        >
          {value}
        </Typography>
        
        {change && (
          <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
            <Chip
              icon={isPositive ? <ArrowUpward sx={{ fontSize: 14 }} /> : <ArrowDownward sx={{ fontSize: 14 }} />}
              label={`${isPositive ? '+' : ''}₹${Math.abs(change.amount).toLocaleString('en-IN')} (${isPositive ? '+' : ''}${change.percent.toFixed(2)}%)`}
              size="small"
              className={`change-chip ${isPositive ? 'up' : 'down'}`}
              sx={{
                backgroundColor: isPositive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                color: isPositive ? tradingColors.accentSuccess : tradingColors.accentError,
                border: `1px solid ${isPositive ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
                height: 24,
                fontSize: '12px',
                fontWeight: 600,
                backdropFilter: 'blur(10px)',
                boxShadow: isPositive ? '0 0 10px rgba(16, 185, 129, 0.2)' : '0 0 10px rgba(239, 68, 68, 0.2)',
                '& .MuiChip-icon': {
                  color: 'inherit',
                },
              }}
            />
            {sparkline && (
              <Box sx={{ flex: 1, height: 20, display: 'flex', alignItems: 'flex-end', gap: 0.2 }}>
                {sparkline.map((val, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      flex: 1,
                      height: `${val}%`,
                      background: isPositive 
                        ? `linear-gradient(180deg, ${tradingColors.accentSuccess} 0%, ${tradingColors.accentSuccessLight} 100%)`
                        : `linear-gradient(180deg, ${tradingColors.accentError} 0%, ${tradingColors.accentErrorLight} 100%)`,
                      borderRadius: '2px 2px 0 0',
                      opacity: 0.7,
                    }}
                  />
                ))}
              </Box>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default function Dashboard() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [marketStatus, setMarketStatus] = useState<'open' | 'closed'>('open')

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
      const hours = new Date().getHours()
      setMarketStatus(hours >= 9 && hours < 16 ? 'open' : 'closed')
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const { data: dashboardData } = useQuery({
    queryKey: ['dashboard', USER_ID],
    queryFn: async () => {
      try {
        const response = await axios.get(`${API_BASE}/analytics/dashboard/${USER_ID}`)
        return response.data
      } catch (error) {
        console.error('Error fetching dashboard:', error)
        return null
      }
    },
    refetchInterval: 30000,
  })

  const { data: basketData } = useQuery({
    queryKey: ['basketSummary', USER_ID],
    queryFn: async () => {
      try {
        const response = await axios.get(`${API_BASE}/stock-basket/user/${USER_ID}`)
        const baskets = response.data.baskets || []
        if (baskets.length > 0) {
          const analysisResponse = await axios.post(`${API_BASE}/stock-basket/${baskets[0].id}/analyze`)
          return analysisResponse.data
        }
        return null
      } catch (error) {
        return null
      }
    },
    refetchInterval: 30000,
  })

  const totalPortfolioValue = basketData?.current_value || dashboardData?.total_portfolio_value || 241100
  const totalGainLoss = basketData?.total_gain_loss || 1245
  const totalGainLossPercent = basketData?.total_gain_loss_percent || 0.52
  const activeBaskets = dashboardData?.portfolio_count || (basketData ? 1 : 12)
  const marketPerformance = totalGainLossPercent

  const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
  }

  const generateSparkline = () => Array.from({ length: 7 }, () => Math.random() * 100)

  // Personalized greeting message
  const getGreetingMessage = () => {
    const hour = currentTime.getHours()
    if (hour < 12) return 'Morning'
    if (hour < 18) return 'Afternoon'
    return 'Evening'
  }

  const getPersonalizedMessage = () => {
    if (totalGainLoss > 0) {
      return `Your portfolio is up ${totalGainLossPercent.toFixed(2)}% today 🎉`
    }
    if (marketStatus === 'open') {
      return 'Market is volatile today. Review your holdings.'
    }
    return 'You\'re on track to meet your financial goals.'
  }

  // Mock 7-day chart data
  const chartData = Array.from({ length: 7 }, (_, i) => ({
    date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    value: totalPortfolioValue + (Math.random() - 0.5) * 5000,
  }))

  return (
    <Box>
      {/* Breadcrumb */}
      <Breadcrumbs sx={{ mb: 2, color: tradingColors.textSecondary }}>
        <Link href="#" sx={{ color: tradingColors.textSecondary, textDecoration: 'none' }}>
          <Home sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
          Dashboard
        </Link>
        <Typography sx={{ color: tradingColors.textPrimary }}>Home</Typography>
      </Breadcrumbs>

      {/* Enhanced Hero Section */}
      <Card 
        className="glass-card"
        sx={{ 
          mb: 4, 
          p: 4,
          background: `linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(6, 182, 212, 0.15) 50%, rgba(16, 185, 129, 0.1) 100%)`,
          border: `1px solid ${tradingColors.accentPurple}40`,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 30% 50%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)',
            pointerEvents: 'none',
          }
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2} position="relative" zIndex={1}>
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 700, color: tradingColors.textPrimary, mb: 0.5, fontSize: { xs: '28px', md: '32px' } }}>
              Good {getGreetingMessage()}, User
            </Typography>
            <Typography variant="body1" sx={{ color: tradingColors.textSecondary, mb: 1, fontSize: '16px' }}>
              {getPersonalizedMessage()}
            </Typography>
            <Typography variant="body2" sx={{ color: tradingColors.textMuted }}>
              {currentTime.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} · {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={1.5}>
            <FiberManualRecord 
              sx={{ 
                fontSize: 12, 
                color: marketStatus === 'open' ? tradingColors.accentSuccess : tradingColors.accentError,
                animation: marketStatus === 'open' ? 'pulse 2s infinite' : 'none',
              }} 
            />
            <Typography variant="body1" sx={{ color: tradingColors.textPrimary, fontWeight: 600 }}>
              {marketStatus === 'open' ? 'Markets Open' : 'Markets Closed'}
            </Typography>
          </Box>
        </Box>
      </Card>

      {/* Quick Stats Bar - Horizontal Strip */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={6} sm={3}>
          <Card className="glass-card" sx={{ p: 2, textAlign: 'center', transition: 'all 0.3s', '&:hover': { transform: 'translateY(-4px)' } }}>
            <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px' }}>Total Portfolio</Typography>
            <Typography variant="h6" className="financial-number" sx={{ color: tradingColors.textPrimary, fontWeight: 700, fontSize: '18px' }}>
              {formatCurrency(totalPortfolioValue)}
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card className="glass-card" sx={{ p: 2, textAlign: 'center', transition: 'all 0.3s', '&:hover': { transform: 'translateY(-4px)' } }}>
            <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px' }}>Today's P&L</Typography>
            <Typography 
              variant="h6" 
              className="financial-number" 
              sx={{ 
                color: totalGainLoss >= 0 ? tradingColors.accentSuccess : tradingColors.accentError, 
                fontWeight: 700,
                fontSize: '18px'
              }}
            >
              {formatCurrency(totalGainLoss)}
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card className="glass-card" sx={{ p: 2, textAlign: 'center', transition: 'all 0.3s', '&:hover': { transform: 'translateY(-4px)' } }}>
            <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px' }}>Active Positions</Typography>
            <Typography variant="h6" className="financial-number" sx={{ color: tradingColors.textPrimary, fontWeight: 700, fontSize: '18px' }}>
              {activeBaskets}
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card className="glass-card" sx={{ p: 2, textAlign: 'center', transition: 'all 0.3s', '&:hover': { transform: 'translateY(-4px)' } }}>
            <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px' }}>Market (NIFTY)</Typography>
            <Typography variant="h6" className="financial-number" sx={{ color: tradingColors.textPrimary, fontWeight: 700, fontSize: '18px' }}>
              {marketPerformance >= 0 ? '+' : ''}{marketPerformance.toFixed(2)}%
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* Primary Dashboard Cards Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Portfolio Snapshot Card - 60% width */}
        <Grid item xs={12} md={8}>
          <Card className="glass-card" sx={{ p: 3, height: '100%' }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                Portfolio Snapshot
              </Typography>
              <Button size="small" sx={{ color: tradingColors.accentCyan }}>
                View Details →
              </Button>
            </Box>
            <Box mb={3}>
              <Typography variant="h3" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary, mb: 1 }}>
                {formatCurrency(totalPortfolioValue)}
              </Typography>
              <Box display="flex" alignItems="center" gap={1}>
                <Chip
                  icon={<ArrowUpward sx={{ fontSize: 14 }} />}
                  label={`+₹${Math.abs(totalGainLoss).toLocaleString('en-IN')} (+${totalGainLossPercent.toFixed(2)}%)`}
                  size="small"
                  sx={{
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    color: tradingColors.accentSuccess,
                    border: `1px solid rgba(16, 185, 129, 0.4)`,
                  }}
                />
                <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                  vs. NIFTY +1.8%
                </Typography>
              </Box>
            </Box>
            <Box sx={{ height: 120, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="portfolioGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={tradingColors.accentPurple} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={tradingColors.accentPurple} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="value" stroke={tradingColors.accentPurple} fillOpacity={1} fill="url(#portfolioGradient)" />
                  <XAxis dataKey="date" tick={{ fill: tradingColors.textMuted, fontSize: 10 }} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ 
                      background: tradingColors.backgroundCard, 
                      border: `1px solid ${tradingColors.borderDark}`,
                      borderRadius: '8px'
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
            <Box display="flex" gap={3} mt={2} pt={2} borderTop={`1px solid ${tradingColors.borderDark}`}>
              <Box>
                <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>Total Gain/Loss</Typography>
                <Typography variant="body1" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                  {formatCurrency(totalGainLoss)}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>Active Baskets</Typography>
                <Typography variant="body1" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                  {activeBaskets}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>Best Performer</Typography>
                <Typography variant="body1" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.accentSuccess }}>
                  +12.5%
                </Typography>
              </Box>
            </Box>
          </Card>
        </Grid>

        {/* Gain/Loss Distribution Card */}
        <Grid item xs={12} md={4}>
          <Card className="glass-card" sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary, mb: 2 }}>
              Gain/Loss Distribution
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>Gainers</Typography>
                <Typography variant="body2" className="financial-number" sx={{ color: tradingColors.accentSuccess, fontWeight: 600 }}>
                  8 stocks
                </Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={66.7} 
                sx={{ 
                  height: 8, 
                  borderRadius: 4,
                  bgcolor: tradingColors.backgroundSecondary,
                  '& .MuiLinearProgress-bar': {
                    bgcolor: tradingColors.accentSuccess,
                  }
                }} 
              />
            </Box>
            <Box sx={{ mb: 2 }}>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>Losers</Typography>
                <Typography variant="body2" className="financial-number" sx={{ color: tradingColors.accentError, fontWeight: 600 }}>
                  4 stocks
                </Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={33.3} 
                sx={{ 
                  height: 8, 
                  borderRadius: 4,
                  bgcolor: tradingColors.backgroundSecondary,
                  '& .MuiLinearProgress-bar': {
                    bgcolor: tradingColors.accentError,
                  }
                }} 
              />
            </Box>
            <Box>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>Neutral</Typography>
                <Typography variant="body2" className="financial-number" sx={{ color: tradingColors.textMuted, fontWeight: 600 }}>
                  0 stocks
                </Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={0} 
                sx={{ 
                  height: 8, 
                  borderRadius: 4,
                  bgcolor: tradingColors.backgroundSecondary,
                }} 
              />
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Metric Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            icon={<AccountBalance />}
            label="Total Portfolio Value"
            value={formatCurrency(totalPortfolioValue)}
            iconColor={tradingColors.accentPurple}
            gradient={`linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, ${tradingColors.backgroundCard} 100%)`}
            sparkline={generateSparkline()}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            icon={totalGainLoss >= 0 ? <TrendingUp /> : <TrendingDown />}
            label="Total Gain/Loss"
            value={formatCurrency(Math.abs(totalGainLoss))}
            change={{
              amount: totalGainLoss,
              percent: totalGainLossPercent
            }}
            iconColor={totalGainLoss >= 0 ? tradingColors.accentSuccess : tradingColors.accentError}
            gradient={totalGainLoss >= 0 
              ? `linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, ${tradingColors.backgroundCard} 100%)`
              : `linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, ${tradingColors.backgroundCard} 100%)`
            }
            sparkline={generateSparkline()}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            icon={<ShoppingBasket />}
            label="Active Baskets"
            value={activeBaskets.toString()}
            iconColor={tradingColors.accentCyan}
            sparkline={generateSparkline()}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            icon={<ShowChart />}
            label="Market Performance"
            value={`${marketPerformance >= 0 ? '+' : ''}${marketPerformance.toFixed(2)}%`}
            iconColor={tradingColors.accentInfo}
            sparkline={generateSparkline()}
          />
        </Grid>
      </Grid>

      {/* AI Insights Cards - Horizontal Scroll */}
      <Box sx={{ mb: 4, overflowX: 'auto', '&::-webkit-scrollbar': { height: 8 }, '&::-webkit-scrollbar-thumb': { background: tradingColors.borderDark, borderRadius: 4 } }}>
        <Grid container spacing={2} sx={{ minWidth: 'max-content' }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card className="glass-card" sx={{ p: 2, minWidth: 250 }}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <Lightbulb sx={{ color: tradingColors.accentWarning, fontSize: 20 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                  Smart Tip of the Day
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                Consider rebalancing your portfolio quarterly to maintain optimal risk-return ratio.
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card className="glass-card" sx={{ p: 2, minWidth: 250 }}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <TrendingUp sx={{ color: tradingColors.accentSuccess, fontSize: 20 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                  Stock Opportunity
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                Based on your watchlist, TCS shows strong fundamentals and growth potential.
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card className="glass-card" sx={{ p: 2, minWidth: 250 }}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <Warning sx={{ color: tradingColors.accentError, fontSize: 20 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                  Risk Alert
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                Your portfolio has 28% IT sector concentration. Consider diversification.
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card className="glass-card" sx={{ p: 2, minWidth: 250 }}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <TrackChanges sx={{ color: tradingColors.accentCyan, fontSize: 20 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                  Goal Progress
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                You're 75% towards your ₹10L goal by Dec 2025. Keep it up!
              </Typography>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Recent Activity Timeline */}
      <Card className="glass-card" sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
              Recent Activity
            </Typography>
            <Button size="small" sx={{ color: tradingColors.accentCyan }}>
              View All →
            </Button>
          </Box>
          {dashboardData?.recent_expenses && dashboardData.recent_expenses.length > 0 ? (
            <Box>
              {dashboardData.recent_expenses.slice(0, 5).map((expense: any, idx: number) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    gap: 2,
                    py: 2,
                    borderLeft: `3px solid ${idx % 2 === 0 ? tradingColors.accentSuccess : tradingColors.accentCyan}`,
                    pl: 2,
                    position: 'relative',
                    transition: 'all 0.2s',
                    '&:hover': {
                      background: tradingColors.backgroundSecondary + '40',
                      transform: 'translateX(4px)',
                    },
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      left: '-6px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: idx % 2 === 0 ? tradingColors.accentSuccess : tradingColors.accentCyan,
                      boxShadow: `0 0 10px ${idx % 2 === 0 ? tradingColors.accentSuccess : tradingColors.accentCyan}80`,
                    },
                    borderBottom: idx < 4 ? `1px solid ${tradingColors.borderDark}` : 'none',
                  }}
                >
                  <Avatar sx={{ width: 40, height: 40, bgcolor: tradingColors.accentPurple }}>
                    <Receipt />
                  </Avatar>
                  <Box flex={1}>
                    <Typography variant="body1" sx={{ fontWeight: 500, color: tradingColors.textPrimary }}>
                      {expense.description}
                    </Typography>
                    <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                      {expense.category} · {new Date(expense.date).toLocaleDateString()} · {Math.floor(Math.random() * 5) + 1} hours ago
                    </Typography>
                  </Box>
                  <Typography 
                    variant="body1" 
                    className="financial-number"
                    sx={{ fontWeight: 600, color: tradingColors.textPrimary }}
                  >
                    ₹{expense.amount.toLocaleString('en-IN')}
                  </Typography>
                </Box>
              ))}
            </Box>
          ) : (
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, textAlign: 'center', py: 4 }}>
              No recent activity
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card 
            className="metric-card card-3d"
            sx={{ 
              p: 3, 
              cursor: 'pointer',
              height: 140,
              background: `linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, ${tradingColors.backgroundCard} 100%)`,
            }}
          >
            <Box display="flex" alignItems="center" gap={2}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                }}
              >
                <Add sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ color: tradingColors.textMuted, mb: 0.5 }}>
                  Quick Actions
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                  Add Stock
                </Typography>
              </Box>
            </Box>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card 
            className="metric-card card-3d"
            sx={{ 
              p: 3, 
              cursor: 'pointer',
              height: 140,
              background: `linear-gradient(135deg, rgba(6, 182, 212, 0.2) 0%, ${tradingColors.backgroundCard} 100%)`,
            }}
          >
            <Box display="flex" alignItems="center" gap={2}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${tradingColors.accentCyan} 0%, ${tradingColors.accentInfo} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                }}
              >
                <Receipt sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ color: tradingColors.textMuted, mb: 0.5 }}>
                  Quick Actions
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                  Track Expense
                </Typography>
              </Box>
            </Box>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card 
            className="metric-card card-3d"
            sx={{ 
              p: 3, 
              cursor: 'pointer',
              height: 140,
              background: `linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(6, 182, 212, 0.2) 100%)`,
            }}
          >
            <Box display="flex" alignItems="center" gap={2}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  animation: 'pulse 2s infinite',
                }}
              >
                <SmartToy sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ color: tradingColors.textMuted, mb: 0.5 }}>
                  Quick Actions
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                  Ask AI
                </Typography>
              </Box>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* AI Insights Section */}
      <AIInsights section="dashboard" userId={USER_ID} />
    </Box>
  )
}
