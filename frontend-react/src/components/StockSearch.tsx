import { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Paper,
  InputAdornment,
  Breadcrumbs,
  Link,
  Avatar,
  IconButton,
} from '@mui/material'
import {
  Search,
  TrendingUp,
  TrendingDown,
  ShowChart,
  Refresh,
  Home,
  Mic,
  Add,
  Star,
} from '@mui/icons-material'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE } from '../config/api'
import { tradingColors } from '../theme/tradingViewTheme'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

export default function StockSearch() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null)
  const [chartType, setChartType] = useState<'line' | 'area' | 'bar'>('line')
  const [timeRange, setTimeRange] = useState<'1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y'>('1mo')
  const [recentSearches] = useState<string[]>(['RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK'])

  const { data: searchResults, isLoading: isSearching } = useQuery({
    queryKey: ['stockSearch', searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) return { results: [] }
      const response = await axios.get(`${API_BASE}/indian-stocks/search`, {
        params: { query: searchQuery }
      })
      return response.data
    },
    enabled: searchQuery.trim().length >= 2,
  })

  const { data: stockData, isLoading: isLoadingStock } = useQuery({
    queryKey: ['stockData', selectedSymbol],
    queryFn: async () => {
      if (!selectedSymbol) return null
      const response = await axios.get(`${API_BASE}/indian-stocks/stock/${selectedSymbol}`)
      return response.data
    },
    enabled: !!selectedSymbol,
    refetchInterval: 30000,
  })

  const { data: historicalData, isLoading: isLoadingHistory } = useQuery({
    queryKey: ['stockHistory', selectedSymbol, timeRange],
    queryFn: async () => {
      if (!selectedSymbol) return null
      const period = timeRange === '1d' ? '1d' : timeRange === '5d' ? '5d' : timeRange
      const response = await axios.get(`${API_BASE}/indian-stocks/historical/${selectedSymbol}`, {
        params: { period }
      })
      return response.data
    },
    enabled: !!selectedSymbol,
  })

  const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
  }

  const formatNumber = (value: number) => {
    if (value >= 10000000) return `${(value / 10000000).toFixed(2)}Cr`
    if (value >= 100000) return `${(value / 100000).toFixed(2)}L`
    if (value >= 1000) return `${(value / 1000).toFixed(2)}K`
    return value.toString()
  }

  const chartData = historicalData?.data?.map((item: any) => ({
    date: new Date(item.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    price: item.close,
    open: item.open,
    high: item.high,
    low: item.low,
    volume: item.volume,
  })) || []

  // Mock trending stocks data
  const topGainers = [
    { symbol: 'RELIANCE', name: 'Reliance Industries', price: 2456.50, change: 5.2 },
    { symbol: 'TCS', name: 'Tata Consultancy', price: 3421.30, change: 4.8 },
    { symbol: 'INFY', name: 'Infosys', price: 1523.40, change: 3.9 },
  ]

  const topLosers = [
    { symbol: 'HDFC', name: 'HDFC Bank', price: 1645.20, change: -2.1 },
    { symbol: 'ICICI', name: 'ICICI Bank', price: 987.50, change: -1.8 },
  ]

  const marketIndices = [
    { name: 'NIFTY 50', value: 19845.30, change: 0.52 },
    { name: 'SENSEX', value: 66234.50, change: 0.48 },
    { name: 'Bank Nifty', value: 45234.20, change: 0.35 },
  ]

  return (
    <Box>
      {/* Breadcrumb */}
      <Breadcrumbs sx={{ mb: 2, color: tradingColors.textSecondary }}>
        <Link href="#" sx={{ color: tradingColors.textSecondary, textDecoration: 'none' }}>
          <Home sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
          Dashboard
        </Link>
        <Typography sx={{ color: tradingColors.textPrimary }}>Stock Search</Typography>
      </Breadcrumbs>

      {/* Hero Section with Enhanced Search */}
      <Card 
        className="glass-card" 
        sx={{ 
          mb: 4, 
          p: 4,
          background: `linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%)`,
          border: `1px solid ${tradingColors.accentPurple}40`,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3, color: tradingColors.textPrimary }}>
          Stock Search & Analysis
        </Typography>
        
        {/* Extra Large Search Bar */}
        <TextField
          fullWidth
          placeholder="Search stocks by name, symbol, or sector (e.g., TCS, Reliance, IT sector)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: tradingColors.accentCyan, fontSize: 28 }} />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton sx={{ color: tradingColors.textSecondary }}>
                  <Mic />
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              height: 70,
              fontSize: '18px',
              bgcolor: tradingColors.backgroundCard,
              borderRadius: 3,
              boxShadow: `0 4px 20px rgba(0,0,0,0.2)`,
              border: `2px solid ${tradingColors.borderDark}`,
              transition: 'all 0.3s',
              '&:hover': {
                borderColor: tradingColors.accentCyan,
              },
              '&.Mui-focused': {
                borderColor: tradingColors.accentCyan,
                boxShadow: `0 0 20px ${tradingColors.accentCyan}40`,
              },
            },
            '& .MuiInputBase-input': {
              color: tradingColors.textPrimary,
            },
          }}
        />

        {/* Autocomplete Dropdown */}
        {isSearching && (
          <Box display="flex" justifyContent="center" py={2}>
            <CircularProgress size={24} />
          </Box>
        )}

        {searchResults?.results && searchResults.results.length > 0 && (
          <Paper
            sx={{
              mt: 2,
              bgcolor: tradingColors.backgroundCard,
              border: `1px solid ${tradingColors.borderDark}`,
              borderRadius: 2,
              maxHeight: 300,
              overflow: 'auto',
            }}
          >
            {searchResults.results.map((stock: any) => (
              <Box
                key={stock.symbol}
                onClick={() => {
                  setSelectedSymbol(stock.symbol)
                  setSearchQuery('')
                }}
                sx={{
                  p: 2,
                  cursor: 'pointer',
                  borderBottom: `1px solid ${tradingColors.borderDark}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.2s',
                  '&:hover': {
                    bgcolor: tradingColors.backgroundSecondary,
                  },
                  '&:last-child': {
                    borderBottom: 'none',
                  },
                }}
              >
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                    {stock.symbol}
                  </Typography>
                  <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                    {stock.name || stock.symbol}
                  </Typography>
                </Box>
                <Box textAlign="right">
                  <Typography variant="body2" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                    {formatCurrency(stock.price || 0)}
                  </Typography>
                  <Chip
                    label={`${stock.change_percent >= 0 ? '+' : ''}${stock.change_percent?.toFixed(2) || 0}%`}
                    size="small"
                    sx={{
                      bgcolor: stock.change_percent >= 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                      color: stock.change_percent >= 0 ? tradingColors.accentSuccess : tradingColors.accentError,
                      height: 20,
                      fontSize: '10px',
                    }}
                  />
                </Box>
              </Box>
            ))}
          </Paper>
        )}

        {/* Recent Searches */}
        {!searchQuery && recentSearches.length > 0 && (
          <Box mt={3}>
            <Typography variant="caption" sx={{ color: tradingColors.textMuted, mb: 1, display: 'block' }}>
              Recent Searches
            </Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              {recentSearches.map((search) => (
                <Chip
                  key={search}
                  label={search}
                  onClick={() => {
                    setSearchQuery(search)
                    setSelectedSymbol(search)
                  }}
                  sx={{
                    bgcolor: tradingColors.backgroundSecondary,
                    color: tradingColors.textPrimary,
                    border: `1px solid ${tradingColors.borderDark}`,
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: tradingColors.backgroundElevated,
                      borderColor: tradingColors.accentCyan,
                    },
                  }}
                />
              ))}
            </Box>
          </Box>
        )}
      </Card>

      {/* Trending Stocks Section */}
      {!selectedSymbol && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: tradingColors.textPrimary }}>
            Trending Stocks
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Card className="glass-card" sx={{ p: 2, border: `2px solid ${tradingColors.accentSuccess}40` }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.accentSuccess, mb: 2 }}>
                  Top Gainers
                </Typography>
                <Box display="flex" flexDirection="column" gap={1.5}>
                  {topGainers.map((stock) => (
                    <Box key={stock.symbol} display="flex" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                          {stock.symbol}
                        </Typography>
                        <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                          {stock.name}
                        </Typography>
                      </Box>
                      <Box textAlign="right">
                        <Typography variant="body2" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                          {formatCurrency(stock.price)}
                        </Typography>
                        <Chip
                          label={`+${stock.change}%`}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(16, 185, 129, 0.2)',
                            color: tradingColors.accentSuccess,
                            height: 20,
                          }}
                        />
                      </Box>
                    </Box>
                  ))}
                </Box>
                <Button size="small" sx={{ mt: 2, color: tradingColors.accentSuccess }}>
                  View All →
                </Button>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card className="glass-card" sx={{ p: 2, border: `2px solid ${tradingColors.accentError}40` }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.accentError, mb: 2 }}>
                  Top Losers
                </Typography>
                <Box display="flex" flexDirection="column" gap={1.5}>
                  {topLosers.map((stock) => (
                    <Box key={stock.symbol} display="flex" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                          {stock.symbol}
                        </Typography>
                        <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                          {stock.name}
                        </Typography>
                      </Box>
                      <Box textAlign="right">
                        <Typography variant="body2" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                          {formatCurrency(stock.price)}
                        </Typography>
                        <Chip
                          label={`${stock.change}%`}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(239, 68, 68, 0.2)',
                            color: tradingColors.accentError,
                            height: 20,
                          }}
                        />
                      </Box>
                    </Box>
                  ))}
                </Box>
                <Button size="small" sx={{ mt: 2, color: tradingColors.accentError }}>
                  View All →
                </Button>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card className="glass-card" sx={{ p: 2, border: `2px solid ${tradingColors.accentInfo}40` }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.accentInfo, mb: 2 }}>
                  Market Overview
                </Typography>
                <Box display="flex" flexDirection="column" gap={2}>
                  {marketIndices.map((index) => (
                    <Box key={index.name}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                          {index.name}
                        </Typography>
                        <Chip
                          label={`${index.change >= 0 ? '+' : ''}${index.change}%`}
                          size="small"
                          sx={{
                            bgcolor: index.change >= 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: index.change >= 0 ? tradingColors.accentSuccess : tradingColors.accentError,
                            height: 20,
                          }}
                        />
                      </Box>
                      <Typography variant="h6" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                        {formatCurrency(index.value)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
                <Box mt={2} display="flex" alignItems="center" gap={1}>
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: tradingColors.accentSuccess,
                      animation: 'pulse 2s infinite',
                    }}
                  />
                  <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                    Market Open
                  </Typography>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Stock Details */}
      {selectedSymbol && (
        <>
          {isLoadingStock ? (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress />
            </Box>
          ) : stockData && !stockData.error ? (
            <>
              {/* Stock Info Card */}
              <Card className="glass-card" sx={{ mb: 3 }}>
                <CardContent>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: tradingColors.textPrimary, mb: 1 }}>
                        {stockData.name || stockData.symbol}
                      </Typography>
                      <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 2 }}>
                        {stockData.symbol}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={2} mb={2}>
                        <Typography variant="h4" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                          {formatCurrency(stockData.price || 0)}
                        </Typography>
                        <Chip
                          icon={stockData.change_percent >= 0 ? <TrendingUp /> : <TrendingDown />}
                          label={`${stockData.change_percent >= 0 ? '+' : ''}${stockData.change_percent?.toFixed(2) || 0}%`}
                          sx={{
                            bgcolor: stockData.change_percent >= 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: stockData.change_percent >= 0 ? tradingColors.accentSuccess : tradingColors.accentError,
                            border: `1px solid ${stockData.change_percent >= 0 ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
                            fontSize: '14px',
                            fontWeight: 600,
                            height: 32,
                          }}
                        />
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                            Market Cap
                          </Typography>
                          <Typography variant="body1" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                            {stockData.market_cap ? formatNumber(stockData.market_cap) : 'N/A'}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                            P/E Ratio
                          </Typography>
                          <Typography variant="body1" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                            {stockData.pe_ratio?.toFixed(2) || 'N/A'}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                            52W High
                          </Typography>
                          <Typography variant="body1" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.accentSuccess }}>
                            {stockData['52_week_high'] ? formatCurrency(stockData['52_week_high']) : 'N/A'}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                            52W Low
                          </Typography>
                          <Typography variant="body1" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.accentError }}>
                            {stockData['52_week_low'] ? formatCurrency(stockData['52_week_low']) : 'N/A'}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* Chart */}
              {isLoadingHistory ? (
                <Box display="flex" justifyContent="center" py={4}>
                  <CircularProgress />
                </Box>
              ) : chartData.length > 0 ? (
                <Card className="glass-card" sx={{ mb: 3 }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                        Price Chart
                      </Typography>
                      <Box display="flex" gap={1} flexWrap="wrap">
                        <Tabs value={chartType} onChange={(_, v) => setChartType(v)} size="small">
                          <Tab label="Line" value="line" sx={{ color: tradingColors.textSecondary }} />
                          <Tab label="Area" value="area" sx={{ color: tradingColors.textSecondary }} />
                          <Tab label="Bar" value="bar" sx={{ color: tradingColors.textSecondary }} />
                        </Tabs>
                        <Tabs value={timeRange} onChange={(_, v) => setTimeRange(v)} size="small">
                          <Tab label="1D" value="1d" sx={{ color: tradingColors.textSecondary }} />
                          <Tab label="5D" value="5d" sx={{ color: tradingColors.textSecondary }} />
                          <Tab label="1M" value="1mo" sx={{ color: tradingColors.textSecondary }} />
                          <Tab label="3M" value="3mo" sx={{ color: tradingColors.textSecondary }} />
                          <Tab label="6M" value="6mo" sx={{ color: tradingColors.textSecondary }} />
                          <Tab label="1Y" value="1y" sx={{ color: tradingColors.textSecondary }} />
                        </Tabs>
                      </Box>
                    </Box>
                    <Box sx={{ height: 400, width: '100%' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        {chartType === 'line' ? (
                          <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke={tradingColors.borderDark} />
                            <XAxis dataKey="date" stroke={tradingColors.textSecondary} />
                            <YAxis stroke={tradingColors.textSecondary} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: tradingColors.backgroundCard,
                                border: `1px solid ${tradingColors.borderDark}`,
                                color: tradingColors.textPrimary,
                              }}
                            />
                            <Legend />
                            <Line
                              type="monotone"
                              dataKey="price"
                              stroke={tradingColors.accentCyan}
                              strokeWidth={2}
                              dot={false}
                              name="Price"
                            />
                          </LineChart>
                        ) : chartType === 'area' ? (
                          <AreaChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke={tradingColors.borderDark} />
                            <XAxis dataKey="date" stroke={tradingColors.textSecondary} />
                            <YAxis stroke={tradingColors.textSecondary} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: tradingColors.backgroundCard,
                                border: `1px solid ${tradingColors.borderDark}`,
                                color: tradingColors.textPrimary,
                              }}
                            />
                            <Legend />
                            <Area
                              type="monotone"
                              dataKey="price"
                              stroke={tradingColors.accentCyan}
                              fill={tradingColors.accentCyan}
                              fillOpacity={0.3}
                              name="Price"
                            />
                          </AreaChart>
                        ) : (
                          <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke={tradingColors.borderDark} />
                            <XAxis dataKey="date" stroke={tradingColors.textSecondary} />
                            <YAxis stroke={tradingColors.textSecondary} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: tradingColors.backgroundCard,
                                border: `1px solid ${tradingColors.borderDark}`,
                                color: tradingColors.textPrimary,
                              }}
                            />
                            <Legend />
                            <Bar dataKey="price" fill={tradingColors.accentCyan} name="Price" />
                          </BarChart>
                        )}
                      </ResponsiveContainer>
                    </Box>
                  </CardContent>
                </Card>
              ) : (
                <Alert severity="info" sx={{ bgcolor: tradingColors.backgroundSecondary }}>
                  Historical data not available for this stock
                </Alert>
              )}
            </>
          ) : (
            <Alert severity="error" sx={{ bgcolor: tradingColors.backgroundSecondary }}>
              {stockData?.error || 'Failed to load stock data'}
            </Alert>
          )}
        </>
      )}

      {!selectedSymbol && (
        <Card className="glass-card">
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <ShowChart sx={{ fontSize: 80, color: tradingColors.textMuted, mb: 2, opacity: 0.5 }} />
            <Typography variant="h5" sx={{ mb: 1, color: tradingColors.textPrimary, fontWeight: 600 }}>
              Search for a Stock
            </Typography>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 3 }}>
              Enter a stock symbol or name to view real-time data and interactive charts
            </Typography>
            <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
              <Button variant="outlined" sx={{ color: tradingColors.accentCyan, borderColor: tradingColors.accentCyan }}>
                New to Stocks?
              </Button>
              <Button variant="contained" className="gradient-btn">
                View Investment Ideas
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  )
}
