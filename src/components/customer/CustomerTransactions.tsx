import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface Transaction {
  id: number
  customer_id: string
  transaction_type: string
  amount: number
  balance_before: number
  balance_after: number
  transaction_time: string
  remark: string
  operator: string
  record_id?: string
}

const CustomerTransactions: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user, token } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const loadTransactions = async () => {
      if (!user) return
      try {
        const data = await fetchApi(`/transactions?customer_id=${user.id}`, 'GET', null, token || undefined)
        setTransactions(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : '获取交易流水失败')
      } finally {
        setLoading(false)
      }
    }
    loadTransactions()
  }, [user, token])

  if (loading) return <div style={{ padding: '2rem' }}>加载中...</div>

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem', gap: '1rem' }}>
        <button 
          onClick={() => navigate('/')}
          style={{ 
            padding: '0.6rem 1.2rem', 
            backgroundColor: 'white', 
            border: '1px solid #e2e8f0', 
            borderRadius: '8px', 
            cursor: 'pointer',
            color: '#475569',
            fontWeight: '500',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            transition: 'all 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
        >
          ← 返回首页
        </button>
        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.875rem', fontWeight: 'bold' }}>我的交易流水</h2>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #fecaca' }}>
          {error}
        </div>
      )}

      <div style={{ backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', overflow: 'hidden', border: '1px solid #f1f5f9' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase' }}>时间</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase' }}>订单编号</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase' }}>变动金额</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase' }}>变动后余额</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase' }}>详情</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(transaction => (
              <tr key={transaction.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background-color 0.2s' }}>
                <td style={{ padding: '1.25rem 1rem', color: '#64748b', fontSize: '0.875rem' }}>
                  {new Date(transaction.transaction_time).toLocaleString()}
                </td>
                <td style={{ padding: '1.25rem 1rem' }}>
                  <span style={{
                    padding: '0.375rem 0.75rem',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    backgroundColor: '#f1f5f9',
                    color: '#475569',
                    fontFamily: 'monospace'
                  }}>
                    {transaction.record_id || `TR${transaction.id.toString().padStart(6, '0')}`}
                  </span>
                </td>
                <td style={{ padding: '1.25rem 1rem', fontWeight: 'bold', fontSize: '1.1rem', color: transaction.transaction_type === '充值' ? '#10b981' : '#ef4444' }}>
                  {transaction.transaction_type === '充值' ? '+' : '-'}{Math.abs(Number(transaction.amount)).toFixed(2)}
                </td>
                <td style={{ padding: '1.25rem 1rem', color: '#1e293b', fontWeight: '600' }}>
                  ¥{Number(transaction.balance_after).toFixed(2)}
                </td>
                <td style={{ padding: '1.25rem 1rem', color: '#475569', fontSize: '0.875rem', maxWidth: '300px' }}>
                  <div>{transaction.remark || '-'}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {transactions.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>
            暂无交易记录
          </div>
        )}
      </div>
    </div>
  )
}

export default CustomerTransactions
