import React, { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fetchApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface Customer {
  id: string
  name: string
  phone: string
  balance: number
  status: string
  created_at: string
}

const AdminCustomers: React.FC<{ showDeletedOnly?: boolean }> = ({ showDeletedOnly = false }) => {
  const navigate = useNavigate()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [keyword, setKeyword] = useState('')
  const [pendingAction, setPendingAction] = useState<{ type: 'delete' | 'restore'; customer: Customer } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { token } = useAuth()

  const trimmedKeyword = keyword.trim()
  const baseCustomers = showDeletedOnly ? customers.filter(c => c.status === '已删除') : customers.filter(c => c.status !== '已删除')
  const displayCustomers = (trimmedKeyword ? baseCustomers.filter(c => (c.name || '').includes(trimmedKeyword) || (c.phone || '').includes(trimmedKeyword)) : baseCustomers)
    .slice()
    .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'zh-Hans-CN'))

  const loadCustomers = useCallback(async (q?: string) => {
    setLoading(true)
    try {
      const qs = new URLSearchParams()
      if (showDeletedOnly) qs.set('includeDeleted', 'true')
      const trimmed = (q ?? '').trim()
      if (trimmed) qs.set('q', trimmed)
      const data = await fetchApi(`/customers?${qs.toString()}`, 'GET', null, token || undefined)
      setCustomers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取顾客列表失败')
    } finally {
      setLoading(false)
    }
  }, [showDeletedOnly, token])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  const handleSearch = () => {
    setError('')
    loadCustomers(keyword)
  }

  const handleReset = () => {
    setKeyword('')
    setError('')
    loadCustomers('')
  }

  const requestDelete = (customer: Customer) => {
    setPendingAction({ type: 'delete', customer })
  }

  const requestRestore = (customer: Customer) => {
    setPendingAction({ type: 'restore', customer })
  }

  const cancelPending = () => {
    if (isSubmitting) return
    setPendingAction(null)
  }

  const confirmPending = async () => {
    if (!pendingAction || isSubmitting) return
    setIsSubmitting(true)

    try {
      if (pendingAction.type === 'delete') {
        await fetchApi(`/customers/${pendingAction.customer.id}`, 'DELETE', null, token || undefined)
      } else {
        await fetchApi(`/customers/${pendingAction.customer.id}/restore`, 'POST', null, token || undefined)
      }
      setPendingAction(null)
      loadCustomers(keyword)
    } catch (err) {
      alert(err instanceof Error ? err.message : (pendingAction.type === 'delete' ? '删除失败' : '恢复失败'))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) return <div>加载中...</div>
  if (error) return <div style={{ color: 'red' }}>{error}</div>

  return (
    <div className="hms-page">
      <div className="hms-pageHeader">
        <h2 style={{ margin: 0, color: '#1a202c', fontWeight: 'bold' }}>
          {showDeletedOnly ? '已删除顾客' : '顾客账号管理'}
        </h2>
        {showDeletedOnly ? (
          <Link
            to="/admin/customers"
            style={{
              backgroundColor: '#f1f5f9',
              color: '#334155',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '0.6rem 1rem',
              textDecoration: 'none',
              fontWeight: '600'
            }}
          >
            返回全部顾客
          </Link>
        ) : (
          <Link
            to="/admin/customers/deleted"
            style={{
              backgroundColor: '#fee2e2',
              color: '#991b1b',
              border: '1px solid #fecaca',
              borderRadius: '10px',
              padding: '0.6rem 1rem',
              textDecoration: 'none',
              fontWeight: '600'
            }}
          >
            查看已删除
          </Link>
        )}
      </div>
      <div className="hms-toolbar">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="输入姓名或手机号查询"
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSearch()
          }}
          style={{
            flex: 1,
            padding: '0.75rem 1rem',
            borderRadius: '10px',
            border: '2px solid #e2e8f0',
            outline: 'none',
            fontSize: '0.95rem',
            color: '#0f172a',
            backgroundColor: '#ffffff'
          }}
        />
        <button
          onClick={handleSearch}
          style={{
            padding: '0.75rem 1.1rem',
            backgroundColor: '#646cff',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#535bf2'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#646cff'}
        >
          查询
        </button>
        <button
          onClick={handleReset}
          style={{
            padding: '0.75rem 1.1rem',
            backgroundColor: '#f1f5f9',
            color: '#334155',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e2e8f0'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
        >
          重置
        </button>
      </div>
      <div className="hms-tableView" style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>姓名</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>手机号</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>余额</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>状态</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>注册时间</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {displayCustomers.map(customer => (
              <tr key={customer.id} style={{
                borderBottom: '1px solid #f1f5f9',
                backgroundColor: customer.status === '已删除' ? '#fff5f5' : 'transparent',
                transition: 'background-color 0.2s ease',
                cursor: 'pointer'
              }}
              onClick={() => navigate(`/admin/customers/${customer.id}`)}
              >
                <td style={{ padding: '1rem', color: '#1e293b', fontWeight: '500' }}>{customer.name}</td>
                <td style={{ padding: '1rem', color: '#475569' }}>{customer.phone}</td>
                <td style={{ padding: '1rem', color: '#0f172a', fontWeight: 'bold' }}>¥{Number(customer.balance).toFixed(2)}</td>
                <td style={{ padding: '1rem' }}>
                  <span className={`hms-pill${customer.status === '正常' ? ' hms-pill--ok' : ' hms-pill--danger'}`}>
                    {customer.status}
                  </span>
                </td>
                <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.875rem' }}>{new Date(customer.created_at).toLocaleString()}</td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {customer.status === '已删除' ? (
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          requestRestore(customer)
                        }}
                        style={{
                          backgroundColor: '#10b981',
                          color: 'white',
                          border: 'none',
                          padding: '0.5rem 1rem',
                          borderRadius: '10px',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: '700'
                        }}
                      >
                        恢复
                      </button>
                    ) : (
                      <>
                        <Link
                          to={`/admin/add-record/${customer.id}`}
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            navigate(`/admin/add-record/${customer.id}`)
                          }}
                          style={{
                            backgroundColor: '#646cff',
                            color: 'white',
                            textDecoration: 'none',
                            padding: '0.5rem 0.8rem',
                            borderRadius: '10px',
                            fontSize: '0.875rem',
                            fontWeight: '700'
                          }}
                        >
                          添加就诊
                        </Link>
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            requestDelete(customer)
                          }}
                          style={{
                            backgroundColor: '#ef4444',
                            color: 'white',
                            border: 'none',
                            padding: '0.5rem 1rem',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '700'
                          }}
                        >
                          删除
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {displayCustomers.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
            {trimmedKeyword ? '未查询到匹配的顾客' : (showDeletedOnly ? '暂无已删除顾客' : '暂无顾客数据')}
          </div>
        ) : null}
      </div>

      <div className="hms-cardListView">
        {displayCustomers.length === 0 ? (
          <div style={{ padding: '1rem', textAlign: 'center', color: '#666' }}>
            {trimmedKeyword ? '未查询到匹配的顾客' : (showDeletedOnly ? '暂无已删除顾客' : '暂无顾客数据')}
          </div>
        ) : (
          <div className="hms-cardList">
            {displayCustomers.map(customer => (
              <div
                key={customer.id}
                className={`hms-listCard${customer.status === '已删除' ? ' isDeleted' : ''}`}
                onClick={() => navigate(`/admin/customers/${customer.id}`)}
              >
                <div className="hms-cardTop">
                  <div className="hms-cardTitle">{customer.name}</div>
                  <span className={`hms-pill${customer.status === '正常' ? ' hms-pill--ok' : ' hms-pill--danger'}`}>
                    {customer.status}
                  </span>
                </div>
                <div className="hms-cardMeta">
                  <div>手机号：{customer.phone}</div>
                  <div>余额：¥{Number(customer.balance).toFixed(2)}</div>
                  <div>注册：{new Date(customer.created_at).toLocaleString()}</div>
                </div>
                <div className="hms-cardActions">
                  {customer.status === '已删除' ? (
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        requestRestore(customer)
                      }}
                      style={{
                        backgroundColor: '#10b981',
                        color: 'white',
                        border: 'none',
                        padding: '0.55rem 0.9rem',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: 800
                      }}
                    >
                      恢复
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          navigate(`/admin/add-record/${customer.id}`)
                        }}
                        style={{
                          backgroundColor: '#646cff',
                          color: 'white',
                          border: 'none',
                          padding: '0.55rem 0.9rem',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          fontSize: '0.9rem',
                          fontWeight: 800
                        }}
                      >
                        添加就诊
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          requestDelete(customer)
                        }}
                        style={{
                          backgroundColor: '#ef4444',
                          color: 'white',
                          border: 'none',
                          padding: '0.55rem 0.9rem',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          fontSize: '0.9rem',
                          fontWeight: 800
                        }}
                      >
                        删除
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {pendingAction && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem'
          }}
          onClick={cancelPending}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '460px',
              backgroundColor: 'white',
              borderRadius: '14px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15), 0 10px 10px -5px rgba(0,0,0,0.08)',
              padding: '1.25rem'
            }}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.75rem' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>
                {pendingAction.type === 'delete' ? '确认删除' : '确认恢复'}
              </div>
            </div>
            <div style={{ color: '#334155', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              {pendingAction.type === 'delete'
                ? `确定要删除该顾客吗？（软删除，数据会保留）`
                : '确定要恢复该顾客吗？'}
              <div style={{ marginTop: '0.75rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontWeight: '700', color: '#0f172a' }}>{pendingAction.customer.name}</div>
                <div style={{ color: '#64748b', marginTop: '0.25rem' }}>{pendingAction.customer.phone}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                onClick={cancelPending}
                disabled={isSubmitting}
                style={{
                  padding: '0.65rem 1rem',
                  backgroundColor: '#f1f5f9',
                  color: '#334155',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  fontWeight: '700'
                }}
              >
                取消
              </button>
              <button
                onClick={confirmPending}
                disabled={isSubmitting}
                style={{
                  padding: '0.65rem 1rem',
                  backgroundColor: pendingAction.type === 'delete' ? '#ef4444' : '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  fontWeight: '800',
                  opacity: isSubmitting ? 0.8 : 1
                }}
              >
                {isSubmitting ? '处理中...' : '确认'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCustomers
