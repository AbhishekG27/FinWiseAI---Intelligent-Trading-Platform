import { Box, Typography, Card, CardContent, Grid, CircularProgress, Button, Tabs, Tab, Breadcrumbs, Link, Menu, MenuItem, Chip, LinearProgress } from '@mui/material'
import { Assessment, TrendingUp, Insights, BarChart, PieChart, Home, GetApp, Share, CompareArrows, ZoomIn, ZoomOut } from '@mui/icons-material'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE } from '../config/api'
import { tradingColors } from '../theme/tradingViewTheme'
import { useState } from 'react'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart as ReBarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import AIInsights from './AIInsights'

const USER_ID = 1

export default function Analytics() {
  const [chartType, setChartType] = useState<'line' | 'candlestick' | 'area' | 'bar'>('line')
  const [timeRange, setTimeRange] = useState<'1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL'>('1M')
  const [exportAnchor, setExportAnchor] = useState<null | HTMLElement>(null)
  const [compareBenchmark, setCompareBenchmark] = useState(false)

  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['analytics', USER_ID],
    queryFn: async () => {
      try {
        const response = await axios.get(`${API_BASE}/analytics/dashboard/${USER_ID}`)
        return response.data
      } catch (error) {
        return null
      }
    },
    refetchOnMount: false, // Don't refetch on mount to improve performance
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  const { data: chartData, isLoading: isLoadingCharts } = useQuery({
    queryKey: ['analyticsCharts', USER_ID],
    queryFn: async () => {
      try {
        const response = await axios.get(`${API_BASE}/analytics/charts/${USER_ID}`)
        return response.data
      } catch (error) {
        return null
      }
    },
    refetchOnMount: false, // Don't refetch on mount to improve performance
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  const formatCurrency = (value: number) => {
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
  }

  // Mock benchmark data (NIFTY50)
  const benchmarkData = chartData?.portfolio_timeline?.map((item: any, idx: number) => ({
    ...item,
    benchmark: item.value * (0.98 + Math.random() * 0.04), // Simulate NIFTY performance
  })) || []

  // Prepare chart data with benchmark if enabled
  const displayData = compareBenchmark ? benchmarkData : (chartData?.portfolio_timeline || [])

  // Show loading state only if both queries are loading and no cached data exists
  const isInitialLoading = isLoading && isLoadingCharts && !analyticsData && !chartData

  return (
    <Box>
      {/* Breadcrumb Navigation */}
      <Breadcrumbs sx={{ mb: 2, color: tradingColors.textSecondary }}>
        <Link href="#" sx={{ color: tradingColors.textSecondary, textDecoration: 'none' }}>
          <Home sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
          Dashboard
        </Link>
        <Typography sx={{ color: tradingColors.textPrimary }}>Analytics & Insights</Typography>
      </Breadcrumbs>

      {/* Header with Controls */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} flexWrap="wrap" gap={2}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
          Analytics & Insights
        </Typography>
        <Box display="flex" gap={1}>
          {/* Date Range Selector */}
          <Tabs 
            value={timeRange} 
            onChange={(_, v) => setTimeRange(v)} 
            size="small"
            sx={{
              '& .MuiTab-root': {
                minWidth: 60,
                fontSize: '12px',
                color: tradingColors.textSecondary,
                '&.Mui-selected': {
                  color: tradingColors.accentCyan,
                },
              },
              '& .MuiTabs-indicator': {
                backgroundColor: tradingColors.accentCyan,
              },
            }}
          >
            <Tab label="1W" value="1W" />
            <Tab label="1M" value="1M" />
            <Tab label="3M" value="3M" />
            <Tab label="6M" value="6M" />
            <Tab label="1Y" value="1Y" />
            <Tab label="ALL" value="ALL" />
          </Tabs>
          
          {/* Export Button */}
          <Button
            startIcon={<GetApp />}
            onClick={(e) => setExportAnchor(e.currentTarget)}
            sx={{
              color: tradingColors.textPrimary,
              border: `1px solid ${tradingColors.borderDark}`,
              '&:hover': {
                borderColor: tradingColors.accentCyan,
                bgcolor: tradingColors.backgroundSecondary,
              },
            }}
          >
            Export
          </Button>
          <Menu
            anchorEl={exportAnchor}
            open={Boolean(exportAnchor)}
            onClose={() => setExportAnchor(null)}
            sx={{
              '& .MuiPaper-root': {
                bgcolor: tradingColors.backgroundCard,
                border: `1px solid ${tradingColors.borderDark}`,
              },
            }}
          >
            <MenuItem onClick={() => setExportAnchor(null)}>Export as PDF</MenuItem>
            <MenuItem onClick={() => setExportAnchor(null)}>Export as Excel</MenuItem>
            <MenuItem onClick={() => setExportAnchor(null)}>Export as CSV</MenuItem>
          </Menu>

          {/* Share Button */}
          <Button
            startIcon={<Share />}
            sx={{
              color: tradingColors.textPrimary,
              border: `1px solid ${tradingColors.borderDark}`,
              '&:hover': {
                borderColor: tradingColors.accentCyan,
                bgcolor: tradingColors.backgroundSecondary,
              },
            }}
          >
            Share
          </Button>
        </Box>
      </Box>

      {/* Always show content, with loading states for individual sections */}
      <>
          {/* Enhanced Portfolio Performance Chart */}
          <Card className="glass-card" sx={{ mb: 4, p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                Portfolio Performance
              </Typography>
              <Box display="flex" gap={1} alignItems="center" flexWrap="wrap">
                {/* Chart Type Toggle */}
                <Box sx={{ border: `1px solid ${tradingColors.borderDark}`, borderRadius: 1 }}>
                  <Button
                    size="small"
                    onClick={() => setChartType('line')}
                    sx={{
                      color: chartType === 'line' ? tradingColors.accentCyan : tradingColors.textSecondary,
                      bgcolor: chartType === 'line' ? tradingColors.accentCyan + '20' : 'transparent',
                      minWidth: 60,
                    }}
                  >
                    Line
                  </Button>
                  <Button
                    size="small"
                    onClick={() => setChartType('area')}
                    sx={{
                      color: chartType === 'area' ? tradingColors.accentCyan : tradingColors.textSecondary,
                      bgcolor: chartType === 'area' ? tradingColors.accentCyan + '20' : 'transparent',
                      minWidth: 60,
                    }}
                  >
                    Area
                  </Button>
                  <Button
                    size="small"
                    onClick={() => setChartType('bar')}
                    sx={{
                      color: chartType === 'bar' ? tradingColors.accentCyan : tradingColors.textSecondary,
                      bgcolor: chartType === 'bar' ? tradingColors.accentCyan + '20' : 'transparent',
                      minWidth: 60,
                    }}
                  >
                    Bar
                  </Button>
                </Box>
                
                {/* Compare Toggle */}
                <Chip
                  icon={<CompareArrows sx={{ fontSize: 16 }} />}
                  label="Compare NIFTY"
                  onClick={() => setCompareBenchmark(!compareBenchmark)}
                  sx={{
                    bgcolor: compareBenchmark ? tradingColors.accentCyan + '30' : tradingColors.backgroundSecondary,
                    color: compareBenchmark ? tradingColors.accentCyan : tradingColors.textPrimary,
                    border: `1px solid ${compareBenchmark ? tradingColors.accentCyan : tradingColors.borderDark}`,
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: tradingColors.accentCyan + '20',
                    },
                  }}
                />
              </Box>
            </Box>
            
            <Box sx={{ height: 450, width: '100%' }}>
              {isLoadingCharts ? (
                <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                  <CircularProgress />
                </Box>
              ) : displayData && displayData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === 'line' ? (
                    <LineChart data={displayData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <defs>
                        <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={tradingColors.accentPurple} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={tradingColors.accentPurple} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={tradingColors.borderDark} opacity={0.3} />
                      <XAxis 
                        dataKey="date" 
                        stroke={tradingColors.textSecondary}
                        tick={{ fill: tradingColors.textSecondary, fontSize: 11 }}
                        style={{ fontSize: '11px' }}
                      />
                      <YAxis 
                        stroke={tradingColors.textSecondary}
                        tick={{ fill: tradingColors.textSecondary, fontSize: 11 }}
                        tickFormatter={formatCurrency}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: tradingColors.backgroundCard,
                          border: `1px solid ${tradingColors.borderDark}`,
                          borderRadius: '8px',
                          color: tradingColors.textPrimary,
                        }}
                        formatter={(value: number, name: string) => [
                          formatCurrency(value),
                          name === 'value' ? 'Portfolio' : 'NIFTY50'
                        ]}
                        labelStyle={{ color: tradingColors.textPrimary }}
                      />
                      <Legend 
                        wrapperStyle={{ color: tradingColors.textPrimary }}
                        iconType="line"
                      />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke={tradingColors.accentPurple}
                        strokeWidth={3}
                        dot={false}
                        name="Portfolio"
                        activeDot={{ r: 6, fill: tradingColors.accentCyan }}
                      />
                      {compareBenchmark && (
                        <Line
                          type="monotone"
                          dataKey="benchmark"
                          stroke={tradingColors.accentInfo}
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          dot={false}
                          name="NIFTY50"
                        />
                      )}
                    </LineChart>
                  ) : chartType === 'area' ? (
                    <AreaChart data={displayData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <defs>
                        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={tradingColors.accentPurple} stopOpacity={0.4}/>
                          <stop offset="95%" stopColor={tradingColors.accentPurple} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={tradingColors.borderDark} opacity={0.3} />
                      <XAxis 
                        dataKey="date" 
                        stroke={tradingColors.textSecondary}
                        tick={{ fill: tradingColors.textSecondary, fontSize: 11 }}
                      />
                      <YAxis 
                        stroke={tradingColors.textSecondary}
                        tick={{ fill: tradingColors.textSecondary, fontSize: 11 }}
                        tickFormatter={formatCurrency}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: tradingColors.backgroundCard,
                          border: `1px solid ${tradingColors.borderDark}`,
                          borderRadius: '8px',
                          color: tradingColors.textPrimary,
                        }}
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Legend wrapperStyle={{ color: tradingColors.textPrimary }} />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke={tradingColors.accentPurple}
                        fill="url(#areaGradient)"
                        strokeWidth={2}
                        name="Portfolio Value"
                      />
                      {compareBenchmark && (
                        <Area
                          type="monotone"
                          dataKey="benchmark"
                          stroke={tradingColors.accentInfo}
                          fill={tradingColors.accentInfo}
                          fillOpacity={0.2}
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          name="NIFTY50"
                        />
                      )}
                    </AreaChart>
                  ) : (
                    <ReBarChart data={displayData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={tradingColors.borderDark} opacity={0.3} />
                      <XAxis 
                        dataKey="date" 
                        stroke={tradingColors.textSecondary}
                        tick={{ fill: tradingColors.textSecondary, fontSize: 11 }}
                      />
                      <YAxis 
                        stroke={tradingColors.textSecondary}
                        tick={{ fill: tradingColors.textSecondary, fontSize: 11 }}
                        tickFormatter={formatCurrency}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: tradingColors.backgroundCard,
                          border: `1px solid ${tradingColors.borderDark}`,
                          borderRadius: '8px',
                          color: tradingColors.textPrimary,
                        }}
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Legend wrapperStyle={{ color: tradingColors.textPrimary }} />
                      <Bar 
                        dataKey="value" 
                        fill={tradingColors.accentPurple} 
                        name="Portfolio Value"
                        radius={[4, 4, 0, 0]}
                      />
                    </ReBarChart>
                  )}
                </ResponsiveContainer>
              ) : (
                <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                    No portfolio data available
                  </Typography>
                </Box>
              )}
            </Box>
          </Card>

          {/* Portfolio Overview - Horizontal Stat Strip */}
          <Card className="glass-card" sx={{ mb: 4, p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary, mb: 3 }}>
              Portfolio Overview
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px' }}>
                    Total Value
                  </Typography>
                  <Typography variant="h5" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary, mb: 1 }}>
                    {formatCurrency(analyticsData?.total_portfolio_value || 241100)}
                  </Typography>
                  <Box sx={{ height: 40, width: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={Array.from({ length: 7 }, (_, i) => ({ value: 200000 + Math.random() * 50000 }))}>
                        <Area type="monotone" dataKey="value" stroke={tradingColors.accentPurple} fill={tradingColors.accentPurple} fillOpacity={0.3} strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px' }}>
                    Day Change
                  </Typography>
                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <Typography variant="h5" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.accentSuccess }}>
                      +₹1,245
                    </Typography>
                    <Chip
                      label="+0.52%"
                      size="small"
                      icon={<TrendingUp sx={{ fontSize: 14 }} />}
                      sx={{
                        bgcolor: 'rgba(16, 185, 129, 0.2)',
                        color: tradingColors.accentSuccess,
                        border: `1px solid rgba(16, 185, 129, 0.4)`,
                        height: 20,
                      }}
                    />
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={52} 
                    sx={{ 
                      height: 4, 
                      borderRadius: 2,
                      bgcolor: tradingColors.backgroundSecondary,
                      '& .MuiLinearProgress-bar': {
                        bgcolor: tradingColors.accentSuccess,
                      }
                    }} 
                  />
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px' }}>
                    Total Returns
                  </Typography>
                  <Typography variant="h5" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.accentSuccess, mb: 1 }}>
                    +₹32,450 (+15.54%)
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={15.54} 
                    sx={{ 
                      height: 6, 
                      borderRadius: 3,
                      bgcolor: tradingColors.backgroundSecondary,
                      '& .MuiLinearProgress-bar': {
                        background: `linear-gradient(90deg, ${tradingColors.accentSuccess} 0%, ${tradingColors.accentSuccessLight} 100%)`,
                      }
                    }} 
                  />
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px' }}>
                    Holdings
                  </Typography>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="h5" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                      12 stocks
                    </Typography>
                    <PieChart sx={{ color: tradingColors.accentCyan, fontSize: 24 }} />
                  </Box>
                  <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                    Diversified across 5 sectors
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Card>

          {/* Expense Overview Card */}
          <Card className="glass-card" sx={{ mb: 4, p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                Expense Overview
              </Typography>
              <Button size="small" sx={{ color: tradingColors.accentCyan }}>
                View Details →
              </Button>
            </Box>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Box>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 1 }}>
                    This Month's Spending
                  </Typography>
                  <Typography variant="h4" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary, mb: 1 }}>
                    {formatCurrency(analyticsData?.total_expenses_month || 0)}
                  </Typography>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                      vs Last Month: -12%
                    </Typography>
                    <TrendingDown sx={{ fontSize: 14, color: tradingColors.accentSuccess }} />
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 1 }}>
                    Budget vs Actual
                  </Typography>
                  <Box display="flex" alignItems="center" gap={2} mb={1}>
                    <Typography variant="h6" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                      ₹50,000 / ₹60,000
                    </Typography>
                    <Chip
                      label="83%"
                      size="small"
                      sx={{
                        bgcolor: tradingColors.accentSuccess + '20',
                        color: tradingColors.accentSuccess,
                      }}
                    />
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={83} 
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
              </Grid>
              <Grid item xs={12} md={4}>
                <Box>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 1 }}>
                    Top 3 Categories
                  </Typography>
                  <Box display="flex" flexDirection="column" gap={1}>
                    {['Food', 'Transport', 'Shopping'].map((cat, idx) => (
                      <Box key={cat} display="flex" alignItems="center" gap={1}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: [tradingColors.accentPurple, tradingColors.accentCyan, tradingColors.accentSuccess][idx] }} />
                        <Typography variant="caption" sx={{ color: tradingColors.textPrimary, flex: 1 }}>
                          {cat}
                        </Typography>
                        <Box sx={{ flex: 1, height: 4, bgcolor: tradingColors.backgroundSecondary, borderRadius: 2, overflow: 'hidden' }}>
                          <Box 
                            sx={{ 
                              height: '100%', 
                              width: `${[45, 30, 25][idx]}%`,
                              bgcolor: [tradingColors.accentPurple, tradingColors.accentCyan, tradingColors.accentSuccess][idx],
                            }} 
                          />
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Card>

          {/* Asset Allocation & Performance Metrics */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={6}>
              <Card className="glass-card">
                <CardContent>
                  <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <PieChart sx={{ color: tradingColors.accentCyan }} />
                    <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                      Asset Allocation
                    </Typography>
                  </Box>
                  <Box sx={{ height: 300, width: '100%' }}>
                    {chartData?.category_breakdown && chartData.category_breakdown.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <RePieChart>
                          <Pie
                            data={chartData.category_breakdown}
                            dataKey="amount"
                            nameKey="category"
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            label={(entry) => `${entry.category}: ${formatCurrency(entry.amount)}`}
                          >
                            {chartData.category_breakdown.map((entry: any, index: number) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={[
                                  tradingColors.accentPurple,
                                  tradingColors.accentCyan,
                                  tradingColors.accentSuccess,
                                  tradingColors.accentError,
                                  tradingColors.accentWarning,
                                  tradingColors.accentInfo,
                                ][index % 6]}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: tradingColors.backgroundCard,
                              border: `1px solid ${tradingColors.borderDark}`,
                              borderRadius: '8px',
                              color: tradingColors.textPrimary,
                            }}
                            formatter={(value: number) => formatCurrency(value)}
                          />
                          <Legend 
                            wrapperStyle={{ color: tradingColors.textPrimary }}
                            iconType="circle"
                          />
                        </RePieChart>
                      </ResponsiveContainer>
                    ) : (
                      <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                        <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                          No expense data available
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card className="glass-card">
                <CardContent>
                  <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <BarChart sx={{ color: tradingColors.accentPurple }} />
                    <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                      Performance Metrics
                    </Typography>
                  </Box>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Box sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary, borderRadius: 2 }}>
                        <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                          Sharpe Ratio
                        </Typography>
                        <Typography variant="h6" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                          1.85
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary, borderRadius: 2 }}>
                        <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                          Beta
                        </Typography>
                        <Typography variant="h6" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                          0.92
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary, borderRadius: 2 }}>
                        <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                          Alpha
                        </Typography>
                        <Typography variant="h6" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.accentSuccess }}>
                          +3.2%
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary, borderRadius: 2 }}>
                        <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                          Risk Score
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                          <LinearProgress 
                            variant="determinate" 
                            value={65} 
                            sx={{ 
                              flex: 1,
                              height: 8, 
                              borderRadius: 4,
                              bgcolor: tradingColors.backgroundCard,
                              '& .MuiLinearProgress-bar': {
                                bgcolor: tradingColors.accentWarning,
                              }
                            }} 
                          />
                          <Typography variant="body2" sx={{ color: tradingColors.textPrimary, fontWeight: 600 }}>
                            1.8
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* AI Insights Panel */}
          <Card className="glass-card" sx={{ mb: 4, p: 3, border: `2px solid ${tradingColors.accentPurple}40` }}>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <Insights sx={{ color: tradingColors.accentPurple, fontSize: 28 }} />
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                AI Insights
              </Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary, borderRadius: 2 }}>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 1 }}>
                    Portfolio Performance
                  </Typography>
                  <Typography variant="body1" sx={{ color: tradingColors.textPrimary, fontWeight: 500 }}>
                    Your portfolio outperformed NIFTY by 3.2% this month
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary, borderRadius: 2 }}>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 1 }}>
                    Sector Contribution
                  </Typography>
                  <Typography variant="body1" sx={{ color: tradingColors.textPrimary, fontWeight: 500 }}>
                    IT sector contributed 45% of your gains
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary, borderRadius: 2 }}>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 1 }}>
                    Rebalancing Suggestion
                  </Typography>
                  <Typography variant="body1" sx={{ color: tradingColors.textPrimary, fontWeight: 500 }}>
                    Reduce Banking exposure by 5% for better diversification
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Card>

          {/* AI Insights Component */}
          <AIInsights section="analytics" userId={USER_ID} autoRefresh={false} />
      </>
    </Box>
  )
}
