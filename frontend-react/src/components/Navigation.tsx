import { useState } from 'react'
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box, 
  InputBase, 
  IconButton, 
  Badge, 
  Avatar,
  Menu,
  MenuItem,
  Chip
} from '@mui/material'
import { 
  Dashboard, 
  ShoppingBasket, 
  Chat, 
  Search, 
  Notifications, 
  Settings,
  AccountBalance,
  Receipt,
  FlightTakeoff,
  Assessment,
  KeyboardArrowDown,
  Bolt,
  TrendingUp,
  Savings,
  ShowChart
} from '@mui/icons-material'
import { tradingColors } from '../theme/tradingViewTheme'

type Page = 'dashboard' | 'basket' | 'chat' | 'portfolio' | 'expenses' | 'trips' | 'analytics' | 'trading' | 'wealth-planning' | 'stock-search'

interface NavigationProps {
  currentPage: Page
  onNavigate: (page: Page) => void
}

export default function Navigation({ currentPage, onNavigate }: NavigationProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const handleUserMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setUserMenuAnchor(event.currentTarget)
  }

  const handleUserMenuClose = () => {
    setUserMenuAnchor(null)
  }

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: <Dashboard sx={{ fontSize: 20 }} /> },
    { key: 'basket', label: 'Stock Basket', icon: <ShoppingBasket sx={{ fontSize: 20 }} /> },
    { key: 'portfolio', label: 'Portfolio', icon: <AccountBalance sx={{ fontSize: 20 }} /> },
    { key: 'trading', label: 'AI Trading', icon: <TrendingUp sx={{ fontSize: 20 }} /> },
    { key: 'wealth-planning', label: 'Wealth Planning', icon: <Savings sx={{ fontSize: 20 }} /> },
    { key: 'stock-search', label: 'Stock Search', icon: <ShowChart sx={{ fontSize: 20 }} /> },
    { key: 'expenses', label: 'Expenses', icon: <Receipt sx={{ fontSize: 20 }} /> },
    { key: 'trips', label: 'Trip Mode', icon: <FlightTakeoff sx={{ fontSize: 20 }} /> },
    { key: 'analytics', label: 'Analytics', icon: <Assessment sx={{ fontSize: 20 }} /> },
    { key: 'chat', label: 'AI Chat', icon: <Chat sx={{ fontSize: 20 }} /> },
  ]

  return (
    <AppBar 
      position="sticky" 
      className="professional-header"
      sx={{ 
        background: `linear-gradient(135deg, ${tradingColors.backgroundPrimary} 0%, ${tradingColors.backgroundSecondary} 100%)`,
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${tradingColors.borderDark}`,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
      }}
    >
      <Toolbar sx={{ height: '100%', justifyContent: 'space-between', px: 3 }}>
        {/* Left Section - Logo & Brand */}
        <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 240, gap: 2 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              cursor: 'pointer',
              '&:hover': {
                '& .logo-icon': {
                  transform: 'rotate(15deg) scale(1.1)',
                },
              },
            }}
          >
            <Bolt 
              className="logo-icon"
              sx={{ 
                fontSize: 28, 
                background: 'linear-gradient(135deg, #8B5CF6 0%, #00D9FF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.5))',
                transition: 'transform 0.3s ease',
              }} 
            />
            <Box>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 700, 
                  fontSize: '20px',
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #00D9FF 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.5))',
                }}
              >
                FinWiseAI
              </Typography>
              <Typography 
                variant="caption" 
                sx={{ 
                  fontSize: '11px',
                  color: tradingColors.textMuted,
                  opacity: 0.6,
                  display: 'block',
                  lineHeight: 1,
                }}
              >
                Intelligent Trading
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Center Section - Navigation Tabs */}
        <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center', gap: 0.5 }}>
          {navItems.map((item) => (
            <Button
              key={item.key}
              onClick={() => onNavigate(item.key as Page)}
              startIcon={item.icon}
              className={`nav-tab ${currentPage === item.key ? 'active' : ''}`}
              sx={{
                color: currentPage === item.key ? tradingColors.accentCyan : tradingColors.textSecondary,
                fontWeight: currentPage === item.key ? 600 : 400,
                px: 2,
                py: 1.5,
                position: 'relative',
                borderRadius: '8px 8px 0 0',
                transition: 'all 0.2s ease',
                '&:hover': {
                  backgroundColor: 'rgba(0, 217, 255, 0.1)',
                  color: tradingColors.accentCyan,
                },
                '&::after': currentPage === item.key ? {
                  content: '""',
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: `linear-gradient(90deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
                  borderRadius: '3px 3px 0 0',
                } : {},
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>

        {/* Right Section - Utilities */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 320, justifyContent: 'flex-end' }}>
          {/* Global Search */}
          <Box
            sx={{
              position: 'relative',
              borderRadius: '8px',
              backgroundColor: 'rgba(0, 217, 255, 0.1)',
              border: '1px solid rgba(0, 217, 255, 0.2)',
              width: 200,
              display: 'flex',
              alignItems: 'center',
              px: 1.5,
              py: 0.5,
              transition: 'all 0.2s',
              '&:hover': {
                backgroundColor: 'rgba(0, 217, 255, 0.15)',
                borderColor: 'rgba(0, 217, 255, 0.3)',
              },
              '&:focus-within': {
                backgroundColor: 'rgba(0, 217, 255, 0.2)',
                width: 240,
                borderColor: 'rgba(0, 217, 255, 0.4)',
                boxShadow: `0 0 10px ${tradingColors.accentCyan}40`,
              },
            }}
          >
            <Search sx={{ color: 'rgba(226, 232, 240, 0.6)', fontSize: 18, mr: 1 }} />
            <InputBase
              placeholder="Search stocks, commands..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
              sx={{
                color: tradingColors.textPrimary,
                fontSize: '13px',
                width: '100%',
                '& input::placeholder': {
                  color: 'rgba(226, 232, 240, 0.4)',
                },
              }}
            />
            {searchOpen && searchQuery && (
              <Box
                sx={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  mt: 1,
                  bgcolor: tradingColors.backgroundCard,
                  border: `1px solid ${tradingColors.borderAccent}`,
                  borderRadius: '12px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.4)',
                  backdropFilter: 'blur(20px)',
                  maxHeight: 300,
                  overflow: 'auto',
                  zIndex: 1000,
                }}
              >
                <MenuItem sx={{ color: tradingColors.textPrimary }}>Search results...</MenuItem>
              </Box>
            )}
          </Box>

          {/* Notification Bell */}
          <IconButton
            sx={{
              color: tradingColors.textSecondary,
              '&:hover': { backgroundColor: 'rgba(0, 217, 255, 0.1)' },
            }}
          >
            <Badge badgeContent={3} color="error">
              <Notifications />
            </Badge>
          </IconButton>

          {/* Settings */}
          <IconButton
            sx={{
              color: tradingColors.textSecondary,
              '&:hover': { backgroundColor: 'rgba(0, 217, 255, 0.1)' },
            }}
          >
            <Settings />
          </IconButton>

          {/* User Avatar */}
          <IconButton
            onClick={handleUserMenuOpen}
            sx={{
              width: 32,
              height: 32,
              bgcolor: tradingColors.accentCyan,
              cursor: 'pointer',
              boxShadow: '0 0 10px rgba(0, 217, 255, 0.5)',
              '&:hover': { 
                opacity: 0.8,
                boxShadow: '0 0 15px rgba(0, 217, 255, 0.7)',
              },
            }}
          >
            <Avatar sx={{ width: 32, height: 32, bgcolor: tradingColors.accentCyan }}>
              U
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={userMenuAnchor}
            open={Boolean(userMenuAnchor)}
            onClose={handleUserMenuClose}
            PaperProps={{
              sx: {
                bgcolor: tradingColors.backgroundCard,
                border: `1px solid ${tradingColors.borderDark}`,
                backdropFilter: 'blur(20px)',
                mt: 1,
                minWidth: 200,
              },
            }}
          >
            <MenuItem onClick={handleUserMenuClose} sx={{ color: tradingColors.textPrimary }}>
              Profile
            </MenuItem>
            <MenuItem onClick={handleUserMenuClose} sx={{ color: tradingColors.textPrimary }}>
              Settings
            </MenuItem>
            <MenuItem onClick={handleUserMenuClose} sx={{ color: tradingColors.textPrimary }}>
              Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  )
}
