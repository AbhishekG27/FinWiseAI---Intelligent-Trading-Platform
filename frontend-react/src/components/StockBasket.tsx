import { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Grid,
  CircularProgress,
  Alert,
  InputAdornment,
  Autocomplete,
  Stack,
} from '@mui/material'
import { Add, Delete, TrendingUp, TrendingDown, Search, Download, FilterList, Close } from '@mui/icons-material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE } from '../config/api'
import { tradingColors } from '../theme/tradingViewTheme'
import AIInsights from './AIInsights'

const USER_ID = 1

interface StockHolding {
  symbol: string
  quantity: number
  purchase_price: number
  purchase_date: string
  notes?: string
}

interface StockHoldingWithMarketData extends StockHolding {
  current_price: number
  investment: number
  current_value: number
  gain_loss: number
  gain_loss_percent: number
  name: string
  change_percent: number
}

interface BasketAnalysis {
  total_investment: number
  current_value: number
  total_gain_loss: number
  total_gain_loss_percent: number
  holdings: StockHoldingWithMarketData[]
  best_performer?: StockHoldingWithMarketData
  worst_performer?: StockHoldingWithMarketData
  analysis_timestamp: string
}

export default function StockBasket() {
  const queryClient = useQueryClient()
  const [openAddStock, setOpenAddStock] = useState(false)
  const [newStock, setNewStock] = useState<StockHolding>({
    symbol: '',
    quantity: 0,
    purchase_price: 0,
    purchase_date: new Date().toISOString().split('T')[0],
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [selectedStock, setSelectedStock] = useState<any>(null)
  const [filters, setFilters] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<string>('symbol')

  const { data: baskets, isLoading: isLoadingBaskets, isFetching: isFetchingBaskets, error: basketsError } = useQuery({
    queryKey: ['stockBaskets', USER_ID],
    queryFn: async () => {
      try {
        const response = await axios.get(`${API_BASE}/stock-basket/user/${USER_ID}`)
        return response.data?.baskets || []
      } catch (error) {
        console.error('Error fetching baskets:', error)
        return []
      }
    },
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    refetchInterval: 30000,
    staleTime: 5000,
    cacheTime: 300000,
    retry: 2,
  })

  const firstBasketId = baskets?.[0]?.id
  const { data: analysis, isLoading: isLoadingAnalysis, isFetching: isFetchingAnalysis, error: analysisError } = useQuery<BasketAnalysis>({
    queryKey: ['basketAnalysis', firstBasketId],
    queryFn: async () => {
      if (!firstBasketId) {
        throw new Error('No basket ID')
      }
      try {
        const response = await axios.post(`${API_BASE}/stock-basket/${firstBasketId}/analyze`)
        return response.data
      } catch (error) {
        console.error('Error analyzing basket:', error)
        throw error
      }
    },
    enabled: !!firstBasketId && !isLoadingBaskets,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    refetchInterval: 30000,
    staleTime: 5000,
    cacheTime: 300000,
    retry: 2,
  })

  const createOrUpdateBasketMutation = useMutation({
    mutationFn: async (stocksToAdd: StockHolding[]) => {
      if (firstBasketId) {
        // Get current basket to get existing stocks
        const basketResponse = await axios.get(`${API_BASE}/stock-basket/${firstBasketId}`)
        const currentStocks = basketResponse.data.stocks || []
        const updatedStocks = [...currentStocks, ...stocksToAdd]
        const response = await axios.put(`${API_BASE}/stock-basket/${firstBasketId}`, {
          stocks: updatedStocks,
        })
        return response.data
      } else {
        const response = await axios.post(`${API_BASE}/stock-basket/create`, {
          user_id: USER_ID,
          stocks: stocksToAdd,
        })
        return response.data
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stockBaskets', USER_ID] })
      queryClient.invalidateQueries({ queryKey: ['basketAnalysis', firstBasketId] })
      setOpenAddStock(false)
      setNewStock({ symbol: '', quantity: 0, purchase_price: 0, purchase_date: new Date().toISOString().split('T')[0] })
      setSelectedStock(null)
      setSearchTerm('')
    },
  })

  const deleteStockMutation = useMutation({
    mutationFn: async (symbolToDelete: string) => {
      if (!firstBasketId) throw new Error('No basket found')
      // Get current basket to get existing stocks
      const basketResponse = await axios.get(`${API_BASE}/stock-basket/${firstBasketId}`)
      const currentStocks = basketResponse.data.stocks || []
      const updatedStocks = currentStocks.filter((s: StockHolding) => s.symbol !== symbolToDelete)
      const response = await axios.put(`${API_BASE}/stock-basket/${firstBasketId}`, {
        stocks: updatedStocks,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stockBaskets', USER_ID] })
      queryClient.invalidateQueries({ queryKey: ['basketAnalysis', firstBasketId] })
    },
  })

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchTerm.length > 1) {
        try {
          const response = await axios.get(`${API_BASE}/indian-stocks/search`, {
            params: { query: searchTerm }
          })
          setSearchResults(response.data.results || [])
        } catch (error) {
          console.error('Error searching stocks:', error)
          setSearchResults([])
        }
      } else {
        setSearchResults([])
      }
    }, 300)
    return () => clearTimeout(delayDebounceFn)
  }, [searchTerm])

  const handleAddStock = () => {
    if (selectedStock && newStock.quantity > 0 && newStock.purchase_price > 0) {
      createOrUpdateBasketMutation.mutate([{ ...newStock, symbol: selectedStock.symbol }])
    }
  }

  const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
  }

  const handleSelectStock = (stock: any) => {
    setSelectedStock(stock)
    setNewStock(prev => ({ ...prev, symbol: stock.symbol }))
    setSearchResults([])
    setSearchTerm(`${stock.symbol} - ${stock.name}`)
  }

  // Debug logging
  useEffect(() => {
    console.log('StockBasket Debug:', {
      baskets,
      firstBasketId,
      analysis,
      isLoadingBaskets,
      isLoadingAnalysis,
      basketsError,
      analysisError
    })
  }, [baskets, firstBasketId, analysis, isLoadingBaskets, isLoadingAnalysis, basketsError, analysisError])

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
          Stock Basket
        </Typography>
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<Download />}
            sx={{ textTransform: 'none', borderColor: tradingColors.borderLight }}
          >
            Export
          </Button>
          <Button
            variant="outlined"
            startIcon={<FilterList />}
            sx={{ textTransform: 'none', borderColor: tradingColors.borderLight }}
          >
            Filter
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenAddStock(true)}
            className="gradient-btn"
            sx={{ textTransform: 'none' }}
          >
            Add Stock
          </Button>
        </Box>
      </Box>

      {/* Filter Bar */}
      {filters.length > 0 && (
        <Card className="glass-card" sx={{ mb: 3, p: 2 }}>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {filters.map((filter) => (
              <Chip
                key={filter}
                label={filter}
                onDelete={() => setFilters(filters.filter(f => f !== filter))}
                deleteIcon={<Close />}
                sx={{
                  bgcolor: tradingColors.backgroundSecondary,
                  color: tradingColors.textPrimary,
                  border: `1px solid ${tradingColors.borderLight}`,
                }}
              />
            ))}
          </Stack>
        </Card>
      )}

      {/* Summary Cards */}
      {analysis && !analysisError && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <Card className="metric-card card-entrance">
              <CardContent>
                <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '11px' }}>
                  Total Investment
                </Typography>
                <Typography variant="h4" className="financial-number" sx={{ fontSize: '28px', fontWeight: 700, color: tradingColors.textPrimary }}>
                  {formatCurrency(analysis.total_investment)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card className="metric-card card-entrance card-stagger-2">
              <CardContent>
                <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '11px' }}>
                  Current Value
                </Typography>
                <Typography variant="h4" className="financial-number" sx={{ fontSize: '28px', fontWeight: 700, color: tradingColors.textPrimary }}>
                  {formatCurrency(analysis.current_value)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card className="metric-card card-entrance card-stagger-3">
              <CardContent>
                <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '11px' }}>
                  Total Gain/Loss
                </Typography>
                <Typography 
                  variant="h4" 
                  className="financial-number"
                  sx={{ 
                    fontSize: '28px', 
                    fontWeight: 700,
                    color: analysis.total_gain_loss >= 0 ? tradingColors.accentSuccess : tradingColors.accentError
                  }}
                >
                  {formatCurrency(analysis.total_gain_loss)} ({analysis.total_gain_loss_percent >= 0 ? '+' : ''}{analysis.total_gain_loss_percent.toFixed(2)}%)
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Error Messages */}
      {basketsError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Error loading baskets: {basketsError instanceof Error ? basketsError.message : 'Unknown error'}
        </Alert>
      )}
      {analysisError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Error analyzing basket: {analysisError instanceof Error ? analysisError.message : 'Unknown error'}
        </Alert>
      )}

      {/* Stock Holdings Table */}
      {(isLoadingBaskets || isLoadingAnalysis || isFetchingBaskets || isFetchingAnalysis) ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      ) : !baskets || baskets.length === 0 ? (
        <Card className="glass-card">
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" sx={{ mb: 1, color: tradingColors.textPrimary }}>
              No stock baskets yet
            </Typography>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 3 }}>
              Create your first stock basket to get started
            </Typography>
            <Button variant="contained" onClick={() => setOpenAddStock(true)} className="gradient-btn">
              Add Stock
            </Button>
          </CardContent>
        </Card>
      ) : analysis && analysis.holdings && analysis.holdings.length > 0 ? (
        <TableContainer 
          component={Paper} 
          className="glass-card"
          sx={{ 
            borderRadius: '20px', 
            overflow: 'hidden',
          }}
        >
          <Table className="data-table">
            <TableHead>
              <TableRow>
                <TableCell><strong>Symbol</strong></TableCell>
                <TableCell align="right"><strong>Quantity</strong></TableCell>
                <TableCell align="right"><strong>Buy Price</strong></TableCell>
                <TableCell align="right"><strong>LTP</strong></TableCell>
                <TableCell align="right"><strong>Day Change</strong></TableCell>
                <TableCell align="right"><strong>Investment</strong></TableCell>
                <TableCell align="right"><strong>Current Value</strong></TableCell>
                <TableCell align="right"><strong>Total P&L</strong></TableCell>
                <TableCell align="center"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {analysis.holdings.map((holding) => (
                <TableRow key={holding.symbol}>
                  <TableCell>
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                        {holding.symbol}
                      </Typography>
                      <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                        {holding.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right" className="financial-number">{holding.quantity}</TableCell>
                  <TableCell align="right" className="financial-number">{formatCurrency(holding.purchase_price)}</TableCell>
                  <TableCell align="right" className="financial-number">
                    {formatCurrency(holding.current_price)}
                    <Chip
                      label={`${holding.change_percent >= 0 ? '+' : ''}${holding.change_percent.toFixed(2)}%`}
                      className={`change-chip ${holding.change_percent >= 0 ? 'up' : 'down'}`}
                      size="small"
                      sx={{ ml: 1 }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Chip
                      label={`${holding.change_percent >= 0 ? '+' : ''}${holding.change_percent.toFixed(2)}%`}
                      className={`change-chip ${holding.change_percent >= 0 ? 'up' : 'down'}`}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right" className="financial-number">{formatCurrency(holding.investment)}</TableCell>
                  <TableCell align="right" className="financial-number">{formatCurrency(holding.current_value)}</TableCell>
                  <TableCell align="right">
                    <Chip
                      label={`${holding.gain_loss >= 0 ? '+' : ''}${formatCurrency(holding.gain_loss)} (${holding.gain_loss_percent.toFixed(2)}%)`}
                      className={`change-chip ${holding.gain_loss >= 0 ? 'up' : 'down'}`}
                      icon={holding.gain_loss >= 0 ? <TrendingUp /> : <TrendingDown />}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton 
                      color="error" 
                      onClick={() => deleteStockMutation.mutate(holding.symbol)}
                      disabled={deleteStockMutation.isPending}
                      size="small"
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Card className="glass-card">
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" sx={{ mb: 1, color: tradingColors.textPrimary }}>
              No holdings yet
            </Typography>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 3 }}>
              Add your first stock to get started
            </Typography>
            <Button variant="contained" onClick={() => setOpenAddStock(true)} className="gradient-btn">
              Add Stock
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add Stock Dialog */}
      <Dialog 
        open={openAddStock} 
        onClose={() => setOpenAddStock(false)} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: tradingColors.backgroundCard,
            border: `1px solid ${tradingColors.borderDark}`,
            backdropFilter: 'blur(20px)',
          }
        }}
      >
        <DialogTitle sx={{ bgcolor: tradingColors.backgroundSecondary, color: tradingColors.textPrimary }}>
          Add New Stock to Basket
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <TextField
            autoFocus
            fullWidth
            label="Search Stock"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setSelectedStock(null)
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />
          {searchResults.length > 0 && (
            <Box sx={{ mb: 3, maxHeight: 200, overflow: 'auto' }}>
              {searchResults.map((stock) => (
                <Card 
                  key={stock.symbol}
                  sx={{ 
                    mb: 1, 
                    cursor: 'pointer',
                    background: selectedStock?.symbol === stock.symbol ? tradingColors.backgroundSecondary : tradingColors.backgroundCard,
                    border: `1px solid ${selectedStock?.symbol === stock.symbol ? tradingColors.accentCyan : tradingColors.borderDark}`,
                    '&:hover': { 
                      borderColor: tradingColors.accentCyan,
                      transform: 'translateX(4px)'
                    },
                    transition: 'all 0.2s'
                  }}
                  onClick={() => handleSelectStock(stock)}
                >
                  <CardContent sx={{ py: 1.5 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                      {stock.symbol}
                    </Typography>
                    <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                      {stock.name}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
          {selectedStock && (
            <Alert severity="info" sx={{ mb: 2, bgcolor: tradingColors.backgroundSecondary }}>
              Selected: {selectedStock.symbol} - {selectedStock.name}
            </Alert>
          )}
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="number"
                label="Quantity"
                value={newStock.quantity || ''}
                onChange={(e) => setNewStock({ ...newStock, quantity: parseFloat(e.target.value) || 0 })}
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="number"
                label="Purchase Price (₹)"
                value={newStock.purchase_price || ''}
                onChange={(e) => setNewStock({ ...newStock, purchase_price: parseFloat(e.target.value) || 0 })}
                required
              />
            </Grid>
          </Grid>
          <TextField
            fullWidth
            type="date"
            label="Purchase Date"
            value={newStock.purchase_date}
            onChange={(e) => setNewStock({ ...newStock, purchase_date: e.target.value })}
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
            required
          />
          <TextField
            fullWidth
            label="Notes (Optional)"
            value={newStock.notes || ''}
            onChange={(e) => setNewStock({ ...newStock, notes: e.target.value })}
            multiline
            rows={2}
          />
          {newStock.quantity > 0 && newStock.purchase_price > 0 && (
            <Box sx={{ mt: 2, p: 2, bgcolor: tradingColors.backgroundSecondary, borderRadius: 1, border: `1px dashed ${tradingColors.accentCyan}` }}>
              <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                Investment Summary:
              </Typography>
              <Typography variant="h6" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                Total Investment: {formatCurrency(newStock.quantity * newStock.purchase_price)}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary }}>
          <Button onClick={() => setOpenAddStock(false)} sx={{ color: tradingColors.textSecondary }}>
            Cancel
          </Button>
          <Button
            onClick={handleAddStock}
            variant="contained"
            disabled={!selectedStock || !newStock.quantity || !newStock.purchase_price || createOrUpdateBasketMutation.isPending}
            className="gradient-btn"
          >
            {createOrUpdateBasketMutation.isPending ? <CircularProgress size={20} /> : 'Add Stock'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* AI Insights */}
      <AIInsights section="stock_basket" userId={USER_ID} autoRefresh={true} />
    </Box>
  )
}
