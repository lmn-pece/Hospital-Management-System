const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const auth = require('../middleware/auth');
const { requireAdmin, getScopedCustomerId } = require('../middleware/authorization');

// 生成就诊单号
const generateRecordId = () => {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `RZ${dateStr}${randomStr}`;
};

// 获取就诊记录列表
router.get('/', auth, async (req, res) => {
  try {
    const { customer_id, start_date, end_date, doctor } = req.query;
    const scopedCustomerId = getScopedCustomerId(req, customer_id);

    if (!scopedCustomerId && req.user?.role !== 'admin') {
      return res.status(403).json({ error: '无权限' });
    }
    
    let query = supabase.from('records').select('*, customers(name)');
    
    if (scopedCustomerId) {
      query = query.eq('customer_id', scopedCustomerId);
    }
    
    if (start_date) {
      query = query.gte('visit_date', start_date);
    }
    
    if (end_date) {
      query = query.lte('visit_date', end_date);
    }
    
    if (doctor) {
      query = query.eq('doctor', doctor);
    }
    
    const { data: records, error } = await query.order('visit_date', { ascending: false });
    
    if (error) {
      return res.status(500).json({ error: '获取就诊记录失败' });
    }
    
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 新增就诊记录
router.post('/', auth, requireAdmin, async (req, res) => {
  try {
    const {
      customer_id,
      visit_date,
      doctor,
      services,
      diagnosis,
      treatment,
      total_amount,
      discount_amount,
      actual_amount,
      payment_method,
      follow_up_date,
      remark
    } = req.body;

    if (!customer_id || !visit_date || !actual_amount || !payment_method) {
      return res.status(400).json({ error: '缺少必要字段' });
    }

    // 1. 生成就诊单号
    const recordId = generateRecordId();

    // 2. 如果是余额支付，检查并扣除余额
    if (payment_method === '余额支付') {
      const { data: customer, error: customerError } = await supabase
        .from('customers')
        .select('balance, name')
        .eq('id', customer_id)
        .single();

      if (customerError || !customer) {
        return res.status(404).json({ error: '找不到该顾客' });
      }

      // 扣除余额 (允许为负数)
      const newBalance = customer.balance - actual_amount;
      const { error: updateError } = await supabase
        .from('customers')
        .update({ balance: newBalance })
        .eq('id', customer_id);

      if (updateError) {
        return res.status(500).json({ error: '扣除余额失败' });
      }

      // 记录交易
      const { error: transactionError } = await supabase
        .from('transactions')
        .insert({
          customer_id,
          transaction_type: '消费',
          amount: -Math.abs(actual_amount),
          balance_before: customer.balance,
          balance_after: newBalance,
          operator: req.user.name,
          remark: diagnosis || '未填写',
          record_id: recordId
        });

      if (transactionError) {
        return res.status(500).json({ error: '记录交易失败' });
      }
    } else {
      // 非余额支付，也记录一笔交易，但余额不扣
      const { data: customer } = await supabase
        .from('customers')
        .select('balance')
        .eq('id', customer_id)
        .single();
        
      if (customer) {
        await supabase.from('transactions').insert({
          customer_id,
          transaction_type: '消费',
          amount: 0,
          balance_before: customer.balance,
          balance_after: customer.balance,
          operator: req.user.name,
          remark: diagnosis || '未填写',
          record_id: recordId
        });
      }
    }
    
    // 3. 插入就诊记录
    const { data: record, error } = await supabase
      .from('records')
      .insert({
        id: recordId,
        customer_id,
        visit_date,
        doctor,
        services: services || [],
        diagnosis,
        treatment,
        total_amount,
        discount_amount: discount_amount || 0,
        actual_amount,
        payment_method,
        follow_up_date,
        remark
      })
      .select()
      .single();
    
    if (error) {
      return res.status(500).json({ error: `新增就诊记录失败: ${error.message}` });
    }
    
    res.json(record);
  } catch {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 编辑就诊记录
router.put('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      visit_date,
      doctor,
      services,
      diagnosis,
      treatment,
      total_amount,
      discount_amount,
      actual_amount,
      payment_method,
      follow_up_date,
      remark
    } = req.body;
    
    const { data: record, error } = await supabase
      .from('records')
      .update({
        visit_date,
        doctor,
        services,
        diagnosis,
        treatment,
        total_amount,
        discount_amount,
        actual_amount,
        payment_method,
        follow_up_date,
        remark
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      return res.status(500).json({ error: '编辑就诊记录失败' });
    }
    
    res.json(record);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 删除就诊记录
router.delete('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data: record, error } = await supabase
      .from('records')
      .delete()
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      return res.status(500).json({ error: '删除就诊记录失败' });
    }
    
    res.json(record);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取单个就诊记录
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    
    let query = supabase
      .from('records')
      .select('*, customers(id, name, phone)')
      .eq('id', id);

    if (req.user?.role === 'customer') {
      query = query.eq('customer_id', req.user.id);
    }

    const { data: record, error } = await query.single();
    
    if (error) {
      return res.status(404).json({ error: '就诊记录不存在' });
    }
    
    res.json(record);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;
