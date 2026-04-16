import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface Customer {
  id: string
  name: string
  phone: string
}

const AdminAddRecord: React.FC = () => {
  const { customerId } = useParams<{ customerId: string }>()
  const navigate = useNavigate()
  const { token } = useAuth()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    visit_date: new Date().toISOString().split('T')[0],
    doctor: '',
    diagnosis: '',
    treatment: '',
    total_amount: '',
    discount_amount: '0',
    actual_amount: '',
    payment_method: '余额支付',
    remark: '',
    services: [] as string[]
  })

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const data = await fetchApi(`/customers/${customerId}`, 'GET', null, token || undefined)
        setCustomer(data)
      } catch (err) {
        setError('获取顾客信息失败')
      } finally {
        setLoading(false)
      }
    }
    if (customerId) fetchCustomer()
  }, [customerId, token])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => {
      const newData = { ...prev, [name]: value }
      // 自动计算实际金额
      if (name === 'total_amount' || name === 'discount_amount') {
        const total = parseFloat(name === 'total_amount' ? value : prev.total_amount) || 0
        const discount = parseFloat(name === 'discount_amount' ? value : prev.discount_amount) || 0
        newData.actual_amount = (total - discount).toString()
      }
      return newData
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const total = parseFloat(formData.total_amount) || 0
      const discount = parseFloat(formData.discount_amount) || 0
      const actual = parseFloat(formData.actual_amount) || (total - discount)

      await fetchApi('/records', 'POST', {
        ...formData,
        diagnosis: formData.diagnosis?.trim() || '无',
        treatment: formData.treatment?.trim() || '无',
        remark : formData.remark?.trim() || '无',
        customer_id: customerId,
        total_amount: total,
        discount_amount: discount,
        actual_amount: actual
      }, token || undefined)
      
      alert('就诊记录添加成功')
      navigate('/admin/customers')
    } catch (err) {
      setError(err instanceof Error ? err.message : '添加失败')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div style={{ padding: '2rem' }}>加载中...</div>
  if (!customer) return <div style={{ padding: '2rem', color: 'red' }}>顾客不存在</div>

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem' }}>
        <button 
          onClick={() => navigate(-1)}
          style={{ padding: '0.5rem 1rem', backgroundColor: '#e2e8f0', border: 'none ', borderRadius: '6px', cursor: 'pointer' }}
        >
          返回
        </button>
        <h2 style={{ margin: 0, color: '#1a202c' }}>为 {customer.name} 添加就诊记录</h2>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #fecaca' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>就诊日期</label>
            <input
              type="date"
              name="visit_date"
              value={formData.visit_date}
              onChange={handleChange}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none' }}
              
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>主治医生</label>
            <input
              type="text"
              name="doctor"
              value={formData.doctor}
              onChange={handleChange}
              placeholder="请输入医生姓名"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none' }}
              
            />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>诊断结果</label>
            <textarea
              name="diagnosis"
              value={formData.diagnosis}
              onChange={handleChange}
              placeholder="请输入诊断详情"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none', minHeight: '100px' }}
             
            />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>治疗方案</label>
            <textarea
              name="treatment"
              value={formData.treatment}
              onChange={handleChange}
              placeholder="请输入治疗过程及建议"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none', minHeight: '100px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>总金额 (¥)</label>
            <input
              type="number"
              name="total_amount"
              value={formData.total_amount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none' }}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>优惠金额 (¥)</label>
            <input
              type="number"
              name="discount_amount"
              value={formData.discount_amount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>实付金额 (¥)</label>
            <input
              type="number"
              name="actual_amount"
              value={formData.actual_amount}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none'}}
              readOnly
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>支付方式</label>
            <select
              name="payment_method"
              value={formData.payment_method}
              onChange={handleChange}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none' }}
            >
              <option value="余额支付">余额支付</option>
              <option value="微信支付">微信支付</option>
              <option value="支付宝">支付宝</option>
              <option value="现金支付">现金支付</option>
            </select>
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>备注</label>
            <textarea
              name="remark"
              value={formData.remark}
              onChange={handleChange}
              placeholder="其他说明事项"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none', minHeight: '60px' }}
            />
          </div>
        </div>

        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{ padding: '0.75rem 2rem', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#646cff', cursor: 'pointer' }}
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting}
            style={{
              padding: '0.75rem 2rem',
              backgroundColor: '#646cff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: submitting ? 'not-allowed' : 'pointer'
            }}
          >
            {submitting ? '提交中...' : '确认添加'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AdminAddRecord
