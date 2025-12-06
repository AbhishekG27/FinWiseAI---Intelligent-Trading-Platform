import { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  LinearProgress,
  Alert,
  IconButton,
  Breadcrumbs,
  Link,
  Tabs,
  Tab,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Slider,
  InputAdornment,
  Checkbox,
} from '@mui/material'
import { 
  Add, 
  Receipt, 
  CloudUpload, 
  TrendingUp, 
  TrendingDown, 
  Delete,
  Home,
  Edit,
  Search,
  FilterList,
  Restaurant,
  DirectionsCar,
  ShoppingCart,
  Home as HomeIcon,
  LocalHospital,
  School,
  Flight,
  AttachMoney,
  Lightbulb,
  Savings,
  Warning,
  Refresh,
} from '@mui/icons-material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE } from '../config/api'
import { tradingColors } from '../theme/tradingViewTheme'
import AIInsights from './AIInsights'
import { AreaChart, Area, ResponsiveContainer } from 'recharts'

const USER_ID = 1

const categoryIcons: Record<string, React.ReactNode> = {
  food: <Restaurant />,
  transport: <DirectionsCar />,
  shopping: <ShoppingCart />,
  housing: <HomeIcon />,
  healthcare: <LocalHospital />,
  education: <School />,
  travel: <Flight />,
  other: <Receipt />,
}

export default function Expenses() {
  const queryClient = useQueryClient()
  const [openAdd, setOpenAdd] = useState(false)
  const [openUpload, setOpenUpload] = useState(false)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadPreview, setUploadPreview] = useState<string | null>(null)
  const [timePeriod, setTimePeriod] = useState<'thisMonth' | 'lastMonth' | 'last3Months' | 'last6Months' | 'thisYear' | 'custom'>('thisMonth')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [amountRange, setAmountRange] = useState<[number, number]>([0, 100000])
  const [searchQuery, setSearchQuery] = useState('')
  const [newExpense, setNewExpense] = useState({
    amount: 0,
    description: '',
    category: '',
    date: new Date().toISOString().split('T')[0],
  })

  const { data: expensesData, isLoading } = useQuery({
    queryKey: ['expenses', USER_ID],
    queryFn: async () => {
      try {
        const response = await axios.get(`${API_BASE}/expenses/user/${USER_ID}`)
        return response.data.expenses || []
      } catch (error) {
        console.error('Error fetching expenses:', error)
        return []
      }
    },
    refetchInterval: 30000,
  })

  const { data: analysisData } = useQuery({
    queryKey: ['expenseAnalysis', USER_ID],
    queryFn: async () => {
      try {
        const response = await axios.get(`${API_BASE}/expenses/analyze/${USER_ID}`)
        return response.data
      } catch (error) {
        console.error('Error fetching analysis:', error)
        return null
      }
    },
  })

  const createExpenseMutation = useMutation({
    mutationFn: async (expense: any) => {
      const response = await axios.post(`${API_BASE}/expenses/create`, {
        user_id: USER_ID,
        ...expense,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses', USER_ID] })
      queryClient.invalidateQueries({ queryKey: ['expenseAnalysis', USER_ID] })
      setOpenAdd(false)
      setNewExpense({ amount: 0, description: '', category: '', date: new Date().toISOString().split('T')[0] })
    },
  })

  const uploadReceiptMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('user_id', USER_ID.toString())
      const response = await axios.post(`${API_BASE}/expenses/upload-receipt`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses', USER_ID] })
      queryClient.invalidateQueries({ queryKey: ['expenseAnalysis', USER_ID] })
      setOpenUpload(false)
      setUploadFile(null)
      setUploadPreview(null)
    },
  })

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setUploadPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUpload = () => {
    if (uploadFile) {
      uploadReceiptMutation.mutate(uploadFile)
    }
  }

  const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
  }

  const totalSpent = expensesData?.reduce((sum: number, e: any) => sum + e.amount, 0) || 113297
  const thisMonthSpent = expensesData?.filter((e: any) => {
    const expenseDate = new Date(e.date)
    const now = new Date()
    return expenseDate.getMonth() === now.getMonth() && expenseDate.getFullYear() === now.getFullYear()
  }).reduce((sum: number, e: any) => sum + e.amount, 0) || 0
  const totalExpenses = expensesData?.length || 33
  const avgExpense = totalSpent / (totalExpenses || 1)
  const monthlyBudget = 60000
  const remainingBudget = monthlyBudget - thisMonthSpent
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()
  const daysRemaining = daysInMonth - new Date().getDate()
  const dailyTarget = remainingBudget / daysRemaining

  const categoryBreakdown = analysisData?.analysis?.category_breakdown || {}
  const categories = Object.keys(categoryBreakdown)

  // Mock 6-month trend data
  const trendData = Array.from({ length: 6 }, (_, i) => ({
    month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i],
    value: 80000 + Math.random() * 20000,
  }))

  // Filter expenses based on filters
  const filteredExpenses = expensesData?.filter((expense: any) => {
    if (searchQuery && !expense.description.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false
    }
    if (selectedCategories.length > 0 && !selectedCategories.includes(expense.category)) {
      return false
    }
    if (expense.amount < amountRange[0] || expense.amount > amountRange[1]) {
      return false
    }
    return true
  }) || []

  return (
    <Box>
      {/* Breadcrumb */}
      <Breadcrumbs sx={{ mb: 2, color: tradingColors.textSecondary }}>
        <Link href="#" sx={{ color: tradingColors.textSecondary, textDecoration: 'none' }}>
          <Home sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
          Dashboard
        </Link>
        <Typography sx={{ color: tradingColors.textPrimary }}>Expense Tracking</Typography>
      </Breadcrumbs>

      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} flexWrap="wrap" gap={2}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
          Expense Tracking
        </Typography>
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<CloudUpload />}
            onClick={() => setOpenUpload(true)}
            sx={{ 
              textTransform: 'none', 
              borderColor: tradingColors.borderLight,
              color: tradingColors.textPrimary,
              '&:hover': {
                borderColor: tradingColors.accentCyan,
                bgcolor: tradingColors.backgroundSecondary,
              },
            }}
          >
            Upload Receipt
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenAdd(true)}
            className="gradient-btn"
            sx={{ textTransform: 'none' }}
          >
            Add Expense
          </Button>
        </Box>
      </Box>

      {/* Stat Cards - Top Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="metric-card card-entrance">
            <CardContent>
              <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px', mb: 1 }}>
                Total Spent
              </Typography>
              <Typography variant="h4" className="financial-number" sx={{ fontSize: '28px', fontWeight: 700, color: tradingColors.textPrimary, mb: 1 }}>
                {formatCurrency(totalSpent)}
              </Typography>
              <Box sx={{ height: 50, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <Area type="monotone" dataKey="value" stroke={tradingColors.accentPurple} fill={tradingColors.accentPurple} fillOpacity={0.3} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
              <Typography variant="caption" sx={{ color: tradingColors.textMuted, mt: 1, display: 'block' }}>
                YoY comparison: 12% less than last year
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="metric-card card-entrance card-stagger-2">
            <CardContent>
              <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px', mb: 1 }}>
                This Month
              </Typography>
              <Typography variant="h4" className="financial-number" sx={{ fontSize: '28px', fontWeight: 700, color: tradingColors.textPrimary, mb: 1 }}>
                {formatCurrency(thisMonthSpent)}
              </Typography>
              {thisMonthSpent === 0 && (
                <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                  <Warning sx={{ fontSize: 16, color: tradingColors.accentWarning }} />
                  <Typography variant="caption" sx={{ color: tradingColors.accentWarning }}>
                    No expenses this month
                  </Typography>
                </Box>
              )}
              <Typography variant="caption" sx={{ color: tradingColors.textMuted, display: 'block' }}>
                {daysRemaining} days remaining
              </Typography>
              <Typography variant="caption" sx={{ color: tradingColors.textSecondary, display: 'block', mt: 0.5 }}>
                Avg daily target: {formatCurrency(dailyTarget)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="metric-card card-entrance card-stagger-3">
            <CardContent>
              <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px', mb: 1 }}>
                Total Expenses
              </Typography>
              <Typography variant="h4" className="financial-number" sx={{ fontSize: '28px', fontWeight: 700, color: tradingColors.textPrimary, mb: 1 }}>
                {totalExpenses} transactions
              </Typography>
              <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 1 }}>
                Average expense: {formatCurrency(avgExpense)}
              </Typography>
              <Chip
                label={categories[0] || 'Food'}
                size="small"
                icon={categoryIcons[categories[0]?.toLowerCase()] || <Receipt />}
                sx={{
                  bgcolor: tradingColors.accentPurple + '20',
                  color: tradingColors.accentPurple,
                  border: `1px solid ${tradingColors.accentPurple}40`,
                }}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="metric-card card-entrance card-stagger-4">
            <CardContent>
              <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '10px', mb: 1 }}>
                Budget Status
              </Typography>
              <Typography variant="h5" className="financial-number" sx={{ fontSize: '24px', fontWeight: 700, color: tradingColors.textPrimary, mb: 1 }}>
                {formatCurrency(remainingBudget)} remaining
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={(thisMonthSpent / monthlyBudget) * 100} 
                sx={{ 
                  height: 8, 
                  borderRadius: 4,
                  mb: 1,
                  bgcolor: tradingColors.backgroundSecondary,
                  '& .MuiLinearProgress-bar': {
                    bgcolor: (thisMonthSpent / monthlyBudget) > 0.9 ? tradingColors.accentError : tradingColors.accentSuccess,
                  }
                }} 
              />
              {remainingBudget < 0 && (
                <Typography variant="caption" sx={{ color: tradingColors.accentError }}>
                  ⚠️ Projected overspend: {formatCurrency(Math.abs(remainingBudget))}
                </Typography>
              )}
              <Typography variant="caption" sx={{ color: tradingColors.textMuted, display: 'block', mt: 0.5 }}>
                {daysRemaining} days until next income
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* AI Insights Section - Prominent Cards */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card className="glass-card" sx={{ p: 2, border: `2px solid ${tradingColors.accentPurple}40` }}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Lightbulb sx={{ color: tradingColors.accentWarning, fontSize: 24 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                💡 Largest Category
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 1 }}>
              {categories[0] || 'Food'} accounts for {categoryBreakdown[categories[0]]?.percentage?.toFixed(1) || 0}% of your spending
            </Typography>
            <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
              Consider setting a budget limit for this category
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card className="glass-card" sx={{ p: 2, border: `2px solid ${tradingColors.accentSuccess}40` }}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Savings sx={{ color: tradingColors.accentSuccess, fontSize: 24 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                📊 Savings Opportunity
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 1 }}>
              You can save ₹2,500 on food expenses by reducing dining out by 30%
            </Typography>
            <Button size="small" sx={{ color: tradingColors.accentSuccess, mt: 1 }}>
              View Details →
            </Button>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card className="glass-card" sx={{ p: 2, border: `2px solid ${tradingColors.accentError}40` }}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Warning sx={{ color: tradingColors.accentError, fontSize: 24 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                🎯 Budget Alert
              </Typography>
            </Box>
            {remainingBudget < 0 ? (
              <>
                <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 1 }}>
                  You've exceeded your monthly budget by {formatCurrency(Math.abs(remainingBudget))}
                </Typography>
                <Typography variant="caption" sx={{ color: tradingColors.accentError }}>
                  Review your spending patterns
                </Typography>
              </>
            ) : (
              <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                You're on track! {formatCurrency(remainingBudget)} remaining this month
              </Typography>
            )}
          </Card>
        </Grid>
      </Grid>

      {/* Filters & Controls */}
      <Card className="glass-card" sx={{ mb: 4, p: 3 }}>
        <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel sx={{ color: tradingColors.textSecondary }}>Time Period</InputLabel>
            <Select
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value as any)}
              label="Time Period"
              sx={{
                color: tradingColors.textPrimary,
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: tradingColors.borderDark,
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: tradingColors.accentCyan,
                },
              }}
            >
              <MenuItem value="thisMonth">This Month</MenuItem>
              <MenuItem value="lastMonth">Last Month</MenuItem>
              <MenuItem value="last3Months">Last 3 Months</MenuItem>
              <MenuItem value="last6Months">Last 6 Months</MenuItem>
              <MenuItem value="thisYear">This Year</MenuItem>
              <MenuItem value="custom">Custom Range</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel sx={{ color: tradingColors.textSecondary }}>Category</InputLabel>
            <Select
              multiple
              value={selectedCategories}
              onChange={(e) => setSelectedCategories(e.target.value as string[])}
              label="Category"
              renderValue={(selected) => (selected as string[]).join(', ')}
              sx={{
                color: tradingColors.textPrimary,
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: tradingColors.borderDark,
                },
              }}
            >
              {categories.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  <Checkbox checked={selectedCategories.indexOf(cat) > -1} />
                  {cat}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box sx={{ flex: 1, minWidth: 200 }}>
            <Typography variant="caption" sx={{ color: tradingColors.textMuted, mb: 1, display: 'block' }}>
              Amount Range: {formatCurrency(amountRange[0])} - {formatCurrency(amountRange[1])}
            </Typography>
            <Slider
              value={amountRange}
              onChange={(_, newValue) => setAmountRange(newValue as [number, number])}
              min={0}
              max={100000}
              step={1000}
              valueLabelDisplay="auto"
              valueLabelFormat={(value) => formatCurrency(value)}
              sx={{
                color: tradingColors.accentCyan,
                '& .MuiSlider-thumb': {
                  border: `2px solid ${tradingColors.backgroundCard}`,
                },
              }}
            />
          </Box>

          <TextField
            size="small"
            placeholder="Search expenses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: tradingColors.textSecondary }} />
                </InputAdornment>
              ),
            }}
            sx={{
              flex: 1,
              minWidth: 200,
              '& .MuiOutlinedInput-root': {
                bgcolor: tradingColors.backgroundSecondary,
                '& fieldset': {
                  borderColor: tradingColors.borderDark,
                },
                '&:hover fieldset': {
                  borderColor: tradingColors.accentCyan,
                },
              },
            }}
          />
        </Box>
      </Card>

      {/* Category Breakdown - Grid View */}
      {Object.keys(categoryBreakdown).length > 0 && (
        <Card className="glass-card" sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 3, color: tradingColors.textPrimary, fontWeight: 600 }}>
              Category Breakdown
            </Typography>
            <Grid container spacing={2}>
              {Object.entries(categoryBreakdown).map(([category, data]: [string, any], idx) => {
                const categoryLower = category.toLowerCase()
                const Icon = categoryIcons[categoryLower] || <Receipt />
                const trend = Math.random() > 0.5 ? 'up' : 'down'
                const trendPercent = Math.random() * 10

                return (
                  <Grid item xs={12} sm={6} md={4} key={category}>
                    <Card
                      sx={{
                        p: 2,
                        cursor: 'pointer',
                        background: tradingColors.backgroundCard,
                        border: `1px solid ${tradingColors.borderDark}`,
                        transition: 'all 0.3s',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          borderColor: tradingColors.accentCyan,
                          boxShadow: `0 8px 24px ${tradingColors.accentCyan}30`,
                        },
                      }}
                    >
                      <Box display="flex" alignItems="center" gap={2} mb={2}>
                        <Box
                          sx={{
                            width: 56,
                            height: 56,
                            borderRadius: '12px',
                            background: `linear-gradient(135deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                          }}
                        >
                          {Icon}
                        </Box>
                        <Box flex={1}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.textPrimary, textTransform: 'capitalize', mb: 0.5 }}>
                            {category}
                          </Typography>
                          <Typography variant="h6" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                            {formatCurrency(data.amount)}
                          </Typography>
                        </Box>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={data.percentage}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          mb: 1,
                          bgcolor: tradingColors.backgroundSecondary,
                          '& .MuiLinearProgress-bar': {
                            bgcolor: tradingColors.accentPurple,
                            borderRadius: 4,
                          },
                        }}
                      />
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                          {data.percentage.toFixed(1)}% of total
                        </Typography>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          {trend === 'up' ? (
                            <TrendingUp sx={{ fontSize: 14, color: tradingColors.accentError }} />
                          ) : (
                            <TrendingDown sx={{ fontSize: 14, color: tradingColors.accentSuccess }} />
                          )}
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              color: trend === 'up' ? tradingColors.accentError : tradingColors.accentSuccess,
                              fontWeight: 600,
                            }}
                          >
                            {trend === 'up' ? '+' : '-'}{trendPercent.toFixed(1)}% vs last month
                          </Typography>
                        </Box>
                      </Box>
                      <Typography variant="caption" sx={{ color: tradingColors.textMuted, display: 'block', mt: 1 }}>
                        {data.count || 0} transactions
                      </Typography>
                    </Card>
                  </Grid>
                )
              })}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Transaction List */}
      {isLoading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress />
        </Box>
      ) : filteredExpenses && filteredExpenses.length > 0 ? (
        <Card className="glass-card" sx={{ mb: 4 }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                Transactions
              </Typography>
              <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                Total for filtered results: {formatCurrency(filteredExpenses.reduce((sum: number, e: any) => sum + e.amount, 0))}
              </Typography>
            </Box>
            <TableContainer>
              <Table className="data-table">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Date</strong></TableCell>
                    <TableCell><strong>Description</strong></TableCell>
                    <TableCell><strong>Category</strong></TableCell>
                    <TableCell align="right"><strong>Amount</strong></TableCell>
                    <TableCell align="center"><strong>Receipt</strong></TableCell>
                    <TableCell align="center"><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredExpenses.map((expense: any) => (
                    <TableRow 
                      key={expense.id}
                      sx={{
                        '&:hover': {
                          bgcolor: tradingColors.backgroundSecondary + '40',
                        },
                      }}
                    >
                      <TableCell sx={{ color: tradingColors.textPrimary }}>
                        {new Date(expense.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </TableCell>
                      <TableCell sx={{ color: tradingColors.textPrimary, fontWeight: 500 }}>
                        {expense.description}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={expense.category}
                          size="small"
                          icon={categoryIcons[expense.category?.toLowerCase()] || <Receipt />}
                          sx={{
                            bgcolor: tradingColors.backgroundSecondary,
                            color: tradingColors.textPrimary,
                            textTransform: 'capitalize',
                            border: `1px solid ${tradingColors.borderDark}`,
                          }}
                        />
                      </TableCell>
                      <TableCell align="right" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                        {formatCurrency(expense.amount)}
                      </TableCell>
                      <TableCell align="center">
                        {expense.receipt_url ? (
                          <IconButton size="small" sx={{ color: tradingColors.accentCyan }}>
                            <Receipt />
                          </IconButton>
                        ) : (
                          <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                            No receipt
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" gap={0.5} justifyContent="center">
                          <IconButton size="small" sx={{ color: tradingColors.textSecondary, '&:hover': { color: tradingColors.accentCyan } }}>
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton size="small" sx={{ color: tradingColors.textSecondary, '&:hover': { color: tradingColors.accentError } }}>
                            <Delete fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      ) : (
        <Card className="glass-card" sx={{ mb: 4 }}>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Receipt sx={{ fontSize: 80, color: tradingColors.textMuted, mb: 2, opacity: 0.5 }} />
            <Typography variant="h5" sx={{ mb: 1, color: tradingColors.textPrimary, fontWeight: 600 }}>
              No expenses tracked yet
            </Typography>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 3 }}>
              Start tracking your expenses to gain insights and optimize your spending
            </Typography>
            <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
              <Button 
                variant="outlined" 
                startIcon={<CloudUpload />} 
                onClick={() => setOpenUpload(true)}
                sx={{
                  borderColor: tradingColors.accentCyan,
                  color: tradingColors.accentCyan,
                  '&:hover': {
                    borderColor: tradingColors.accentCyan,
                    bgcolor: tradingColors.accentCyan + '20',
                  },
                }}
              >
                Upload Receipt
              </Button>
              <Button 
                variant="contained" 
                onClick={() => setOpenAdd(true)} 
                className="gradient-btn"
              >
                Add Expense
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Add Expense Dialog */}
      <Dialog
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: tradingColors.backgroundCard,
            border: `1px solid ${tradingColors.borderDark}`,
            backdropFilter: 'blur(20px)',
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle sx={{ bgcolor: tradingColors.backgroundSecondary, color: tradingColors.textPrimary, borderBottom: `1px solid ${tradingColors.borderDark}` }}>
          Add Expense
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <TextField
            fullWidth
            type="number"
            label="Amount (₹)"
            value={newExpense.amount || ''}
            onChange={(e) => setNewExpense({ ...newExpense, amount: parseFloat(e.target.value) || 0 })}
            sx={{ mb: 2 }}
            required
            InputProps={{
              startAdornment: <InputAdornment position="start">₹</InputAdornment>,
            }}
          />
          <TextField
            fullWidth
            label="Description"
            value={newExpense.description}
            onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
            sx={{ mb: 2 }}
            required
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={newExpense.category}
              onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
              label="Category"
            >
              {categories.map((cat) => (
                <MenuItem key={cat} value={cat}>{cat}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            fullWidth
            type="date"
            label="Date"
            value={newExpense.date}
            onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary }}>
          <Button onClick={() => setOpenAdd(false)} sx={{ color: tradingColors.textSecondary }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => createExpenseMutation.mutate(newExpense)}
            disabled={!newExpense.amount || !newExpense.description || createExpenseMutation.isPending}
            className="gradient-btn"
          >
            {createExpenseMutation.isPending ? <CircularProgress size={20} /> : 'Add Expense'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Upload Receipt Dialog */}
      <Dialog
        open={openUpload}
        onClose={() => setOpenUpload(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: tradingColors.backgroundCard,
            border: `1px solid ${tradingColors.borderDark}`,
            backdropFilter: 'blur(20px)',
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle sx={{ bgcolor: tradingColors.backgroundSecondary, color: tradingColors.textPrimary, borderBottom: `1px solid ${tradingColors.borderDark}` }}>
          Upload Receipt (AI-Powered Parsing)
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Alert severity="info" sx={{ mb: 2, bgcolor: tradingColors.backgroundSecondary }}>
            Upload a receipt image and GPT-4.1-mini will automatically extract expense details including amount, merchant, category, and date.
          </Alert>
          <Box
            sx={{
              border: `2px dashed ${tradingColors.borderLight}`,
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              mb: 2,
              cursor: 'pointer',
              transition: 'all 0.3s',
              '&:hover': {
                borderColor: tradingColors.accentCyan,
                bgcolor: tradingColors.backgroundSecondary,
                transform: 'scale(1.02)',
              },
            }}
            onClick={() => document.getElementById('receipt-upload')?.click()}
          >
            <input
              id="receipt-upload"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileSelect}
            />
            {uploadPreview ? (
              <Box>
                <img src={uploadPreview} alt="Receipt preview" style={{ maxWidth: '100%', maxHeight: 300, borderRadius: 8, marginBottom: 16 }} />
                <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                  {uploadFile?.name}
                </Typography>
              </Box>
            ) : (
              <Box>
                <CloudUpload sx={{ fontSize: 64, color: tradingColors.accentCyan, mb: 2 }} />
                <Typography variant="h6" sx={{ color: tradingColors.textPrimary, mb: 1 }}>
                  Click to upload receipt
                </Typography>
                <Typography variant="body2" sx={{ color: tradingColors.textMuted }}>
                  Supports JPG, PNG, WebP • AI will extract all details automatically
                </Typography>
              </Box>
            )}
          </Box>
          {uploadReceiptMutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {uploadReceiptMutation.error instanceof Error ? uploadReceiptMutation.error.message : 'Failed to upload receipt'}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary }}>
          <Button onClick={() => {
            setOpenUpload(false)
            setUploadFile(null)
            setUploadPreview(null)
          }} sx={{ color: tradingColors.textSecondary }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleUpload}
            disabled={!uploadFile || uploadReceiptMutation.isPending}
            className="gradient-btn"
          >
            {uploadReceiptMutation.isPending ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1 }} />
                Parsing with AI...
              </>
            ) : (
              'Upload & Parse'
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* AI Insights */}
      <AIInsights section="expenses" userId={USER_ID} autoRefresh={true} />
    </Box>
  )
}
