import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import AdminCustomers from './AdminCustomers'
import AdminCustomerDetail from './AdminCustomerDetail'
import AdminAddRecord from './AdminAddRecord'
import AdminRecords from './AdminRecords'
import AdminRecordDetail from './AdminRecordDetail'
import { fetchApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface AdminDashboardProps {
  user: {
    id: string
    role: 'admin'
    name: string
  }
  setUser: (user: null) => void
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, setUser }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { token } = useAuth()

  const [drawerOpen, setDrawerOpen] = useState(false)

  const [statsLoading, setStatsLoading] = useState(false)
  const [statsError, setStatsError] = useState<string | null>(null)
  const [totalCustomers, setTotalCustomers] = useState<number | null>(null)
  const [todayVisits, setTodayVisits] = useState<number | null>(null)
  const [todayIncome, setTodayIncome] = useState<number | null>(null)

  const todayDateStr = useMemo(() => {
    const now = new Date()
    const yyyy = String(now.getFullYear())
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const dd = String(now.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }, [])

  useEffect(() => {
    if (!token) return

    let cancelled = false

    const loadStats = async () => {
      setStatsLoading(true)
      setStatsError(null)
      try {
        const customers = await fetchApi('/customers', 'GET', undefined, token)
        const records = await fetchApi(
          `/records?start_date=${encodeURIComponent(todayDateStr)}&end_date=${encodeURIComponent(todayDateStr)}`,
          'GET',
          undefined,
          token
        )

        if (cancelled) return

        const customerCount = Array.isArray(customers) ? customers.length : 0
        const recordList = Array.isArray(records) ? records : []
        const visits = recordList.length
        const income = recordList.reduce((sum, r) => sum + (Number(r?.actual_amount) || 0), 0)

        setTotalCustomers(customerCount)
        setTodayVisits(visits)
        setTodayIncome(income)
      } catch (e) {
        if (cancelled) return
        setStatsError(e instanceof Error ? e.message : '统计数据获取失败')
      } finally {
        if (cancelled) return
        setStatsLoading(false)
      }
    }

    loadStats()
    return () => {
      cancelled = true
    }
  }, [token, todayDateStr])

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const prev = document.body.style.overflow
    if (drawerOpen) document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [drawerOpen])

  const formattedIncome = useMemo(() => {
    if (todayIncome === null) return null
    return new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(todayIncome)
  }, [todayIncome])

  const StatsOverview = () => {
    const customersDisplay = statsLoading ? '...' : totalCustomers ?? '—'
    const visitsDisplay = statsLoading ? '...' : todayVisits ?? '—'
    const incomeDisplay = statsLoading ? '...' : formattedIncome ?? '—'

    return (
      <>
        <h2 style={{ marginBottom: '0.5rem' }}>统计报表</h2>
        <div style={{ marginBottom: '2rem', color: '#666' }}>
          <span>今日（{todayDateStr}）</span>
          {statsError ? <span style={{ marginLeft: '1rem', color: '#d32f2f' }}>{statsError}</span> : null}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
          <div style={{
            backgroundColor: 'white',
            padding: '1.5rem',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            border: '1px solid #f0f0f0'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#666', fontSize: '1rem' }}>总顾客数</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#333' }}>{customersDisplay}</p>
          </div>
          <div style={{
            backgroundColor: 'white',
            padding: '1.5rem',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            border: '1px solid #f0f0f0'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#666', fontSize: '1rem' }}>今日收入</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#4caf50' }}>{incomeDisplay}</p>
          </div>
          <div style={{
            backgroundColor: 'white',
            padding: '1.5rem',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            border: '1px solid #f0f0f0'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#666', fontSize: '1rem' }}>今日就诊</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#333' }}>{visitsDisplay}</p>
          </div>
        </div>
      </>
    )
  }

  const handleLogout = () => {
    setUser(null)
    navigate('/login')
  }

  const navItems = [
    { to: '/admin/customers', label: '顾客管理' },
    { to: '/admin/customers/deleted', label: '已删除顾客' },
    { to: '/admin/records', label: '就诊记录' },
    { to: '/admin/statistics', label: '统计报表' },
  ]

  const navList = (
    <nav>
      <ul className="hms-navList">
        {navItems.map(item => (
          <li key={item.to} className="hms-navItem">
            <Link
              to={item.to}
              className={`hms-navLink${location.pathname === item.to ? ' isActive' : ''}`}
              onClick={() => setDrawerOpen(false)}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )

  return (
    <div className="hms-appShell">
      <header className="hms-header">
        <div className="hms-headerLeft">
          <button className="hms-menuBtn" type="button" onClick={() => setDrawerOpen(true)}>
            菜单
          </button>
          <h1 className="hms-headerTitle">顾客余额与就诊记录管理系统</h1>
        </div>
        <div className="hms-headerRight">
          <span className="hms-headerUser">欢迎，{user.name}</span>
          <button
            onClick={handleLogout}
            style={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: 'none',
              padding: '0.4rem 0.8rem',
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            退出
          </button>
        </div>
      </header>

      <div className="hms-body">
        <aside className="hms-sidebar">{navList}</aside>
        <main className="hms-main">
          <Routes>
            <Route path="/" element={
              <>
                <h2 style={{ marginBottom: '2rem' }}>管理员仪表盘</h2>
                <StatsOverview />
              </>
            } />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="customers/:id" element={<AdminCustomerDetail />} />
            <Route path="customers/deleted" element={<AdminCustomers showDeletedOnly />} />
            <Route path="records" element={<AdminRecords />} />
            <Route path="records/:id" element={<AdminRecordDetail />} />
            <Route path="add-record/:customerId" element={<AdminAddRecord />} />
            <Route path="statistics" element={<StatsOverview />} />
            <Route path="transactions/*" element={<Navigate to="/admin/records" replace />} />
          </Routes>
        </main>
      </div>

      {drawerOpen ? (
        <div className="hms-drawerOverlay" role="dialog" aria-modal="true" onClick={() => setDrawerOpen(false)}>
          <div className="hms-drawerPanel" onClick={(e) => e.stopPropagation()}>
            <div className="hms-drawerHeader">
              <div className="hms-drawerTitle">导航</div>
              <button className="hms-drawerClose" type="button" onClick={() => setDrawerOpen(false)}>
                关闭
              </button>
            </div>
            {navList}
            <div style={{ marginTop: 'auto' }}>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  width: '100%',
                  backgroundColor: '#fee2e2',
                  color: '#991b1b',
                  border: '1px solid #fecaca',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontWeight: 800
                }}
              >
                退出登录
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default AdminDashboard
