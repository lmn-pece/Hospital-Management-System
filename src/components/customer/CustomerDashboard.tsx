import React, { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fetchApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface CustomerDashboardProps {
  user: {
    id: string
    role: 'customer'
    name: string
  }
  setUser: (user: null) => void
}

const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ user, setUser }) => {
  const navigate = useNavigate()
  const { token } = useAuth()
  const [balance, setBalance] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [showRecharge, setShowRecharge] = useState(false)
  const [rechargeAmount, setRechargeAmount] = useState('')
  const [rechargeMethod, setRechargeMethod] = useState('微信支付')
  const [isRecharging, setIsRecharging] = useState(false)

  const loadBalance = useCallback(async () => {
    try {
      const data = await fetchApi(`/customers/${user.id}`, 'GET', null, token || undefined)
      setBalance(data.balance)
    } catch (err) {
      console.error('获取余额失败:', err)
    } finally {
      setLoading(false)
    }
  }, [token, user.id])

  useEffect(() => {
    loadBalance()
  }, [loadBalance])

  const handleRecharge = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseFloat(rechargeAmount)
    if (isNaN(amount) || amount <= 0) {
      alert('请输入有效的充值金额')
      return
    }

    setIsRecharging(true)
    try {
      await fetchApi('/transactions/recharge', 'POST', {
        customer_id: user.id,
        amount: amount,
        remark: `用户自助充值 (${rechargeMethod})`
      }, token || undefined)
      
      alert('充值成功！')
      setRechargeAmount('')
      setShowRecharge(false)
      loadBalance() // 重新加载余额
    } catch (err) {
      alert(err instanceof Error ? err.message : '充值失败')
    } finally {
      setIsRecharging(false)
    }
  }

  const handleLogout = () => {
    setUser(null)
    navigate('/login')
  }

  return (
    <div style={{ width: '100%', minHeight: '100vh' }}>
      {/* 顶部导航栏 */}
      <header style={{
        backgroundColor: '#646cff',
        color: 'white',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>顾客余额与就诊记录管理系统</h1>
        <div>
          <span style={{ marginRight: '1rem' }}>欢迎，{user.name}</span>
          <button
            onClick={handleLogout}
            style={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            退出登录
          </button>
        </div>
      </header>

      {/* 主要内容区 */}
      <main style={{ padding: '2rem' }}>
        {/* 余额卡片 */}
        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '2rem',
          textAlign: 'center'
        }}>
          <h2 style={{ marginBottom: '1rem' }}>我的余额</h2>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', color: '#4caf50', margin: '0 0 1rem 0' }}>
            {loading ? '加载中...' : `¥${Number(balance).toFixed(2)}`}
          </p>
          <button
            onClick={() => setShowRecharge(!showRecharge)}
            style={{
              padding: '0.6rem 2rem',
              backgroundColor: '#646cff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '1rem',
              transition: 'all 0.2s',
              boxShadow: '0 4px 6px rgba(100, 108, 255, 0.2)'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#535bf2'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#646cff'}
          >
            {showRecharge ? '取消充值' : '立即充值'}
          </button>

          {showRecharge && (
            <div style={{
              marginTop: '2rem',
              paddingTop: '2rem',
              borderTop: '1px solid #eee',
              maxWidth: '400px',
              margin: '2rem auto 0 auto',
              textAlign: 'left'
            }}>
              <form onSubmit={handleRecharge}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>充值金额 (¥)</label>
                  <input
                    type="number"
                    value={rechargeAmount}
                    onChange={(e) => setRechargeAmount(e.target.value)}
                    placeholder="请输入充值金额"
                    min="0.01"
                    step="0.01"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '2px solid #e2e8f0',
                      outline: 'none',
                      fontSize: '1.1rem',
                      boxSizing: 'border-box'
                    }}
                    required
                  />
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>支付方式</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    {['微信支付', '支付宝', '银行卡', '现金充值'].map(method => (
                      <label key={method} style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0.75rem',
                        border: `2px solid ${rechargeMethod === method ? '#646cff' : '#e2e8f0'}`,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        backgroundColor: rechargeMethod === method ? '#f0f4ff' : 'white',
                        transition: 'all 0.2s'
                      }}>
                        <input
                          type="radio"
                          name="rechargeMethod"
                          value={method}
                          checked={rechargeMethod === method}
                          onChange={(e) => setRechargeMethod(e.target.value)}
                          style={{ marginRight: '0.5rem' }}
                        />
                        <span style={{ fontSize: '0.9rem', color: rechargeMethod === method ? '#646cff' : '#4a5568', fontWeight: rechargeMethod === method ? '600' : '400' }}>{method}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isRecharging}
                  style={{
                    width: '100%',
                    padding: '1rem',
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    fontSize: '1.1rem',
                    cursor: isRecharging ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 6px rgba(16, 185, 129, 0.2)'
                  }}
                >
                  {isRecharging ? '处理中...' : '确认支付'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* 功能菜单 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          <Link
            to="/customer/records"
            style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              textAlign: 'center',
              textDecoration: 'none',
              color: '#333',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            <h3>我的就诊记录</h3>
            <p>查看历史就诊详情</p>
          </Link>
          <Link
            to="/customer/transactions"
            style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              textAlign: 'center',
              textDecoration: 'none',
              color: '#333',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            <h3>交易流水</h3>
            <p>查看充值和消费记录</p>
          </Link>
          <Link
            to="/customer/profile"
            style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              textAlign: 'center',
              textDecoration: 'none',
              color: '#333',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            <h3>个人资料</h3>
            <p>查看和修改个人信息</p>
          </Link>
        </div>
      </main>
    </div>
  )
}

export default CustomerDashboard
