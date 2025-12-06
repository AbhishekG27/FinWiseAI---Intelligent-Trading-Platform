import { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Collapse,
  IconButton,
  LinearProgress,
  Tabs,
  Tab,
  Breadcrumbs,
  Link,
  Checkbox,
  Tooltip,
} from '@mui/material'
import { 
  Add, 
  TrendingUp, 
  TrendingDown, 
  ExpandMore, 
  ExpandLess,
  Home,
  EmojiEvents,
  CheckCircle,
  Warning,
  PieChart,
  AccountBalance,
  ShowChart,
} from '@mui/icons-material'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE } from '../config/api'
import { tradingColors } from '../theme/tradingViewTheme'
import AIInsights from './AIInsights'
import { AreaChart, Area, ResponsiveContainer, PieChart as RePieChart, Pie, Cell, Tooltip as ReTooltip, Legend } from 'recharts'

const USER_ID = 1

export default function Portfolio() {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set())
  const [selectedTab, setSelectedTab] = useState(0)
  const [selectedStocks, setSelectedStocks] = useState<Set<number>>(new Set())

  const { data: portfolios, isLoading } = useQuery({
    queryKey: ['portfolios', USER_ID],
    queryFn: async () => {
      try {
        const response = await axios.get(`${API_BASE}/portfolio/user/${USER_ID}`)
        return response.data.portfolios || []
      } catch (error) {
        return []
      }
    },
  })

  const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
  }

  const toggleRow = (id: number) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedRows(newExpanded)
  }

  const toggleStockSelection = (id: number) => {
    const newSelected = new Set(selectedStocks)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedStocks(newSelected)
  }

  const totalValue = portfolios?.reduce((sum: number, p: any) => sum + (p.value || p.total_value || 0), 0) || 241100
  const totalInvestment = portfolios?.reduce((sum: number, p: any) => sum + (p.investment || 0), 0) || 208650
  const totalGainLoss = totalValue - totalInvestment
  const totalGainLossPercent = totalInvestment > 0 ? (totalGainLoss / totalInvestment) * 100 : 0

  // Mock 7-day sparkline data
  const sparklineData = Array.from({ length: 7 }, (_, i) => ({
    date: i,
    value: totalValue + (Math.random() - 0.5) * 10000,
  }))

  // Mock sector allocation data
  const sectorData = [
    { name: 'IT', value: 28, color: tradingColors.accentPurple },
    { name: 'Banking', value: 22, color: tradingColors.accentCyan },
    { name: 'FMCG', value: 18, color: tradingColors.accentSuccess },
    { name: 'Pharma', value: 15, color: tradingColors.accentInfo },
    { name: 'Auto', value: 12, color: tradingColors.accentWarning },
    { name: 'Others', value: 5, color: tradingColors.textMuted },
  ]

  return (
    <Box>
      {/* Breadcrumb */}
      <Breadcrumbs sx={{ mb: 2, color: tradingColors.textSecondary }}>
        <Link href="#" sx={{ color: tradingColors.textSecondary, textDecoration: 'none' }}>
          <Home sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
          Dashboard
        </Link>
        <Typography sx={{ color: tradingColors.textPrimary }}>Portfolio Management</Typography>
      </Breadcrumbs>

      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
          Portfolio Management
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<Add />} 
          className="gradient-btn"
          sx={{ textTransform: 'none' }}
        >
          Create Portfolio
        </Button>
      </Box>

      {/* Performance Cards - Top Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card className="metric-card card-entrance">
            <CardContent>
              <Typography variant="overline" sx={{ color: tradingColors.textMuted, mb: 1, fontSize: '10px' }}>
                Total Value
              </Typography>
              <Typography variant="h4" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary, mb: 1 }}>
                {formatCurrency(totalValue)}
              </Typography>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                  Today's change:
                </Typography>
                <Chip
                  label="+₹2,345 (+2.45%)"
                  size="small"
                  icon={<TrendingUp sx={{ fontSize: 14 }} />}
                  sx={{
                    bgcolor: 'rgba(16, 185, 129, 0.2)',
                    color: tradingColors.accentSuccess,
                    border: `1px solid rgba(16, 185, 129, 0.4)`,
                    height: 22,
                  }}
                />
              </Box>
              <Typography variant="caption" sx={{ color: tradingColors.textMuted, mb: 1, display: 'block' }}>
                vs. NIFTY +1.8%
              </Typography>
              <Box sx={{ height: 60, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparklineData}>
                    <defs>
                      <linearGradient id="valueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={tradingColors.accentPurple} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={tradingColors.accentPurple} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="value" stroke={tradingColors.accentPurple} fill="url(#valueGradient)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card className="metric-card card-entrance card-stagger-2">
            <CardContent>
              <Typography variant="overline" sx={{ color: tradingColors.textMuted, mb: 1, fontSize: '10px' }}>
                Returns
              </Typography>
              <Box mb={2}>
                <Typography variant="h5" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.accentSuccess, mb: 0.5 }}>
                  All-time: +15.23%
                </Typography>
                <Box sx={{ height: 40, width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={Array.from({ length: 7 }, () => ({ value: Math.random() * 100 }))}>
                      <Area type="monotone" dataKey="value" stroke={tradingColors.accentSuccess} fill={tradingColors.accentSuccess} fillOpacity={0.2} strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              </Box>
              <Box display="flex" gap={2}>
                <Box>
                  <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>This Year</Typography>
                  <Typography variant="body2" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.accentSuccess }}>
                    +8.5%
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>This Month</Typography>
                  <Typography variant="body2" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.accentSuccess }}>
                    +2.45%
                  </Typography>
                </Box>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={75} 
                sx={{ 
                  mt: 1,
                  height: 6, 
                  borderRadius: 3,
                  bgcolor: tradingColors.backgroundSecondary,
                  '& .MuiLinearProgress-bar': {
                    background: `linear-gradient(90deg, ${tradingColors.accentSuccess} 0%, ${tradingColors.accentSuccessLight} 100%)`,
                  }
                }} 
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card className="metric-card card-entrance card-stagger-3">
            <CardContent>
              <Typography variant="overline" sx={{ color: tradingColors.textMuted, mb: 1, fontSize: '10px' }}>
                Investment
              </Typography>
              <Typography variant="h5" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary, mb: 1 }}>
                Total Invested: {formatCurrency(totalInvestment)}
              </Typography>
              <Typography variant="body2" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary, mb: 1 }}>
                Current Value: {formatCurrency(totalValue)}
              </Typography>
              <Box>
                <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>Unrealized Gain/Loss</Typography>
                <Typography 
                  variant="h6" 
                  className="financial-number" 
                  sx={{ 
                    fontWeight: 700, 
                    color: totalGainLoss >= 0 ? tradingColors.accentSuccess : tradingColors.accentError,
                  }}
                >
                  {totalGainLoss >= 0 ? '+' : ''}{formatCurrency(totalGainLoss)} ({totalGainLossPercent >= 0 ? '+' : ''}{totalGainLossPercent.toFixed(2)}%)
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: tradingColors.textMuted, mt: 1, display: 'block' }}>
                XIRR: 12.8%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Holdings Table with Tabs */}
      {isLoading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress />
        </Box>
      ) : portfolios && portfolios.length > 0 ? (
        <Card className="glass-card" sx={{ mb: 4 }}>
          <Box sx={{ borderBottom: `1px solid ${tradingColors.borderDark}` }}>
            <Tabs 
              value={selectedTab} 
              onChange={(_, v) => setSelectedTab(v)}
              sx={{
                '& .MuiTab-root': {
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
              <Tab label="All Stocks" />
              <Tab label="Watchlist" />
              <Tab label="Recent Transactions" />
            </Tabs>
          </Box>
          <TableContainer>
            <Table className="data-table">
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={selectedStocks.size > 0 && selectedStocks.size < portfolios.length}
                      checked={selectedStocks.size === portfolios.length && portfolios.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedStocks(new Set(portfolios.map((p: any) => p.id)))
                        } else {
                          setSelectedStocks(new Set())
                        }
                      }}
                      sx={{ color: tradingColors.textSecondary }}
                    />
                  </TableCell>
                  <TableCell><strong>Stock</strong></TableCell>
                  <TableCell align="right"><strong>Quantity</strong></TableCell>
                  <TableCell align="right"><strong>Avg. Price</strong></TableCell>
                  <TableCell align="right"><strong>Current Price</strong></TableCell>
                  <TableCell align="right"><strong>Current Value</strong></TableCell>
                  <TableCell align="right"><strong>P&L (₹)</strong></TableCell>
                  <TableCell align="right"><strong>P&L (%)</strong></TableCell>
                  <TableCell align="center"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {portfolios.map((portfolio: any, idx: number) => {
                  const holdings = portfolio.holdings || []
                  if (holdings.length === 0) {
                    // If no holdings, treat portfolio as a single holding
                    const avgPrice = portfolio.avg_price || portfolio.current_price || 0
                    const quantity = portfolio.quantity || 1
                    const currentPrice = portfolio.current_price || portfolio.value || avgPrice
                    const currentValue = currentPrice * quantity
                    const totalCost = avgPrice * quantity
                    const gainLoss = currentValue - totalCost
                    const gainLossPercent = totalCost > 0 ? (gainLoss / totalCost) * 100 : 0
                    const isPositive = gainLoss >= 0

                    return (
                      <TableRow 
                        key={portfolio.id}
                        sx={{
                          borderLeft: isPositive ? `4px solid ${tradingColors.accentSuccess}` : `4px solid ${tradingColors.accentError}`,
                          cursor: 'pointer',
                          '&:hover': {
                            bgcolor: tradingColors.backgroundSecondary + '40',
                          },
                        }}
                      >
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={selectedStocks.has(portfolio.id)}
                            onChange={() => toggleStockSelection(portfolio.id)}
                            sx={{ color: tradingColors.textSecondary }}
                          />
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <AccountBalance sx={{ color: tradingColors.accentCyan, fontSize: 24 }} />
                            <Box>
                              <Typography variant="body1" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                                {portfolio.name || `Portfolio ${idx + 1}`}
                              </Typography>
                              <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                                {portfolio.symbol || 'N/A'}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="right" className="financial-number">
                          {quantity}
                        </TableCell>
                        <TableCell align="right" className="financial-number">
                          {formatCurrency(avgPrice)}
                        </TableCell>
                        <TableCell align="right" className="financial-number">
                          {formatCurrency(currentPrice)}
                        </TableCell>
                        <TableCell align="right" className="financial-number">
                          {formatCurrency(currentValue)}
                        </TableCell>
                        <TableCell align="right">
                          <Typography 
                            className="financial-number"
                            sx={{ 
                              color: isPositive ? tradingColors.accentSuccess : tradingColors.accentError,
                              fontWeight: 600,
                            }}
                          >
                            {formatCurrency(gainLoss)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={`${isPositive ? '+' : ''}${gainLossPercent.toFixed(2)}%`}
                            size="small"
                            sx={{
                              bgcolor: isPositive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                              color: isPositive ? tradingColors.accentSuccess : tradingColors.accentError,
                              border: `1px solid ${isPositive ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
                              height: 24,
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <IconButton size="small" onClick={() => toggleRow(portfolio.id)}>
                            {expandedRows.has(portfolio.id) ? <ExpandLess /> : <ExpandMore />}
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    )
                  }
                  return holdings.map((holding: any, hIdx: number) => {
                    const avgPrice = holding.avg_price || holding.purchase_price || 0
                    const quantity = holding.quantity || 0
                    const currentPrice = holding.current_price || avgPrice * 1.1
                    const currentValue = currentPrice * quantity
                    const totalCost = avgPrice * quantity
                    const gainLoss = currentValue - totalCost
                    const gainLossPercent = totalCost > 0 ? (gainLoss / totalCost) * 100 : 0
                    const isPositive = gainLoss >= 0

                    return (
                      <TableRow 
                        key={`${portfolio.id}-${hIdx}`}
                        sx={{
                          borderLeft: isPositive ? `4px solid ${tradingColors.accentSuccess}` : `4px solid ${tradingColors.accentError}`,
                          cursor: 'pointer',
                          '&:hover': {
                            bgcolor: tradingColors.backgroundSecondary + '40',
                          },
                        }}
                      >
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={selectedStocks.has(portfolio.id)}
                            onChange={() => toggleStockSelection(portfolio.id)}
                            sx={{ color: tradingColors.textSecondary }}
                          />
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <AccountBalance sx={{ color: tradingColors.accentCyan, fontSize: 24 }} />
                            <Box>
                              <Typography variant="body1" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                                {holding.name || holding.symbol || 'N/A'}
                              </Typography>
                              <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                                {holding.symbol || 'N/A'}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="right" className="financial-number">
                          {quantity}
                        </TableCell>
                        <TableCell align="right" className="financial-number">
                          {formatCurrency(avgPrice)}
                        </TableCell>
                        <TableCell align="right" className="financial-number">
                          {formatCurrency(currentPrice)}
                        </TableCell>
                        <TableCell align="right" className="financial-number">
                          {formatCurrency(currentValue)}
                        </TableCell>
                        <TableCell align="right">
                          <Typography 
                            className="financial-number"
                            sx={{ 
                              color: isPositive ? tradingColors.accentSuccess : tradingColors.accentError,
                              fontWeight: 600,
                            }}
                          >
                            {formatCurrency(gainLoss)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
                            <Box sx={{ width: 60, height: 6, bgcolor: tradingColors.backgroundSecondary, borderRadius: 3, overflow: 'hidden' }}>
                              <Box 
                                sx={{ 
                                  height: '100%', 
                                  width: `${Math.min(Math.abs(gainLossPercent), 100)}%`,
                                  bgcolor: isPositive ? tradingColors.accentSuccess : tradingColors.accentError,
                                }} 
                              />
                            </Box>
                            <Chip
                              label={`${isPositive ? '+' : ''}${gainLossPercent.toFixed(2)}%`}
                              size="small"
                              sx={{
                                bgcolor: isPositive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                color: isPositive ? tradingColors.accentSuccess : tradingColors.accentError,
                                border: `1px solid ${isPositive ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
                                height: 24,
                                minWidth: 70,
                              }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton size="small" onClick={() => toggleRow(portfolio.id)}>
                            {expandedRows.has(portfolio.id) ? <ExpandLess /> : <ExpandMore />}
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    )
                  })
                })}
              </TableBody>
            </Table>
          </TableContainer>
          {selectedStocks.size > 0 && (
            <Box sx={{ p: 2, borderTop: `1px solid ${tradingColors.borderDark}`, bgcolor: tradingColors.backgroundSecondary }}>
              <Box display="flex" gap={1} alignItems="center">
                <Typography variant="body2" sx={{ color: tradingColors.textPrimary }}>
                  {selectedStocks.size} selected
                </Typography>
                <Button size="small" sx={{ color: tradingColors.accentCyan }}>
                  Create Basket
                </Button>
                <Button size="small" sx={{ color: tradingColors.accentCyan }}>
                  Rebalance
                </Button>
              </Box>
            </Box>
          )}
        </Card>
      ) : (
        <Card className="glass-card" sx={{ mb: 4 }}>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <ShowChart sx={{ fontSize: 80, color: tradingColors.textMuted, mb: 2, opacity: 0.5 }} />
            <Typography variant="h5" sx={{ mb: 1, color: tradingColors.textPrimary, fontWeight: 600 }}>
              Start building your portfolio
            </Typography>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 3 }}>
              Create your first portfolio to track your investments and get AI-powered insights
            </Typography>
            <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
              <Button variant="contained" className="gradient-btn" startIcon={<Add />}>
                Explore Top Stocks
              </Button>
              <Button variant="outlined" sx={{ color: tradingColors.accentCyan, borderColor: tradingColors.accentCyan }}>
                Get AI Recommendations
              </Button>
              <Button variant="outlined" sx={{ color: tradingColors.accentCyan, borderColor: tradingColors.accentCyan }}>
                Learn Investing Basics
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* AI Insights Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Risk Assessment */}
        <Grid item xs={12} md={4}>
          <Card className="glass-card" sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <Warning sx={{ color: tradingColors.accentWarning }} />
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                Risk Assessment
              </Typography>
            </Box>
            <Box display="flex" flexDirection="column" alignItems="center" mb={2}>
              <Box
                sx={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  border: `8px solid ${tradingColors.backgroundSecondary}`,
                  borderTopColor: tradingColors.accentWarning,
                  borderRightColor: tradingColors.accentWarning,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 1,
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                  1.8
                </Typography>
              </Box>
              <Chip label="Low/Medium" size="small" sx={{ bgcolor: tradingColors.accentSuccess + '20', color: tradingColors.accentSuccess }} />
            </Box>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, textAlign: 'center' }}>
              Your portfolio has lower volatility than market
            </Typography>
            <Box mt={2} display="flex" justifyContent="space-between">
              <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>Beta: 0.92</Typography>
            </Box>
          </Card>
        </Grid>

        {/* Performance */}
        <Grid item xs={12} md={4}>
          <Card className="glass-card" sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <TrendingUp sx={{ color: tradingColors.accentSuccess }} />
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                Performance
              </Typography>
            </Box>
            <Box sx={{ height: 150, mb: 2 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={Array.from({ length: 6 }, (_, i) => ({ 
                  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i],
                  portfolio: 100 + i * 2.5,
                  nifty: 100 + i * 2,
                  sensex: 100 + i * 1.8,
                }))}>
                  <Area type="monotone" dataKey="portfolio" stroke={tradingColors.accentPurple} fill={tradingColors.accentPurple} fillOpacity={0.3} />
                  <Area type="monotone" dataKey="nifty" stroke={tradingColors.accentInfo} fill={tradingColors.accentInfo} fillOpacity={0.2} strokeDasharray="5 5" />
                  <ReTooltip />
                  <Legend />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, textAlign: 'center' }}>
              Outperformed benchmark by 3.2%
            </Typography>
            <Box mt={1} display="flex" justifyContent="space-between">
              <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>Sharpe Ratio: 1.85</Typography>
            </Box>
          </Card>
        </Grid>

        {/* Top Performers */}
        <Grid item xs={12} md={4}>
          <Card className="glass-card" sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <EmojiEvents sx={{ color: tradingColors.accentWarning }} />
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                Top Performers
              </Typography>
            </Box>
            <Box display="flex" flexDirection="column" gap={1.5}>
              {[
                { name: 'RELIANCE', gain: 18.5, medal: '🥇' },
                { name: 'TCS', gain: 15.2, medal: '🥈' },
                { name: 'INFY', gain: 12.8, medal: '🥉' },
              ].map((stock, idx) => (
                <Box key={stock.name} display="flex" alignItems="center" justifyContent="space-between">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="h6">{stock.medal}</Typography>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                        {stock.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                        {idx === 0 ? 'Best gain' : `${idx + 1}nd best`}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip
                    label={`+${stock.gain}%`}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(16, 185, 129, 0.2)',
                      color: tradingColors.accentSuccess,
                      border: `1px solid rgba(16, 185, 129, 0.4)`,
                    }}
                  />
                </Box>
              ))}
            </Box>
          </Card>
        </Grid>

        {/* Portfolio Health */}
        <Grid item xs={12} md={4}>
          <Card className="glass-card" sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <CheckCircle sx={{ color: tradingColors.accentSuccess }} />
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                Portfolio Health
              </Typography>
            </Box>
            <Box display="flex" flexDirection="column" gap={1.5}>
              <Box display="flex" alignItems="center" gap={1}>
                <CheckCircle sx={{ fontSize: 18, color: tradingColors.accentSuccess }} />
                <Typography variant="body2" sx={{ color: tradingColors.textPrimary }}>
                  Well diversified
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={1}>
                <CheckCircle sx={{ fontSize: 18, color: tradingColors.accentSuccess }} />
                <Typography variant="body2" sx={{ color: tradingColors.textPrimary }}>
                  Strong fundamentals (8/12)
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={1}>
                <Warning sx={{ fontSize: 18, color: tradingColors.accentWarning }} />
                <Typography variant="body2" sx={{ color: tradingColors.textPrimary }}>
                  High sector concentration (28% IT)
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={1}>
                <CheckCircle sx={{ fontSize: 18, color: tradingColors.accentSuccess }} />
                <Typography variant="body2" sx={{ color: tradingColors.textPrimary }}>
                  Good dividend yield (2.1%)
                </Typography>
              </Box>
            </Box>
          </Card>
        </Grid>

        {/* Recommendations */}
        <Grid item xs={12} md={4}>
          <Card className="glass-card" sx={{ p: 3, border: `2px solid ${tradingColors.accentCyan}40` }}>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <ShowChart sx={{ color: tradingColors.accentCyan }} />
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                Recommendations
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 2 }}>
              Consider rebalancing
            </Typography>
            <Box display="flex" flexDirection="column" gap={1}>
              <Box sx={{ p: 1.5, bgcolor: tradingColors.backgroundSecondary, borderRadius: 1 }}>
                <Typography variant="body2" sx={{ color: tradingColors.textPrimary }}>
                  Reduce IT exposure by 5%
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, bgcolor: tradingColors.backgroundSecondary, borderRadius: 1 }}>
                <Typography variant="body2" sx={{ color: tradingColors.textPrimary }}>
                  Add defensive stocks
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, bgcolor: tradingColors.backgroundSecondary, borderRadius: 1 }}>
                <Typography variant="body2" sx={{ color: tradingColors.textPrimary }}>
                  Book profits in Infosys
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              fullWidth
              sx={{
                mt: 2,
                bgcolor: tradingColors.accentCyan,
                '&:hover': { bgcolor: tradingColors.accentCyan, opacity: 0.9 },
              }}
            >
              Apply Recommendations
            </Button>
          </Card>
        </Grid>

        {/* Sector Allocation */}
        <Grid item xs={12} md={4}>
          <Card className="glass-card" sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <PieChart sx={{ color: tradingColors.accentPurple }} />
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                Sector Allocation
              </Typography>
            </Box>
            <Box sx={{ height: 200, mb: 2 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={sectorData}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    label={(entry) => `${entry.name}: ${entry.value}%`}
                  >
                    {sectorData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ReTooltip />
                </RePieChart>
              </ResponsiveContainer>
            </Box>
            <Box display="flex" flexDirection="column" gap={0.5}>
              {sectorData.map((sector) => (
                <Box key={sector.name} display="flex" justifyContent="space-between" alignItems="center">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: sector.color }} />
                    <Typography variant="caption" sx={{ color: tradingColors.textPrimary }}>
                      {sector.name}
                    </Typography>
                  </Box>
                  <Typography variant="caption" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                    {sector.value}%
                  </Typography>
                </Box>
              ))}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* AI Insights Component */}
      <AIInsights section="portfolio" userId={USER_ID} autoRefresh={true} />
    </Box>
  )
}
