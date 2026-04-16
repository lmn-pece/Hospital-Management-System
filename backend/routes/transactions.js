const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const auth = require('../middleware/auth');
const { requireAdmin, getScopedCustomerId } = require('../middleware/authorization');

// 获取交易记录列表
router.get('/', auth, async (req, res) => {
  try {
    const { customer_id, start_date, end_date } = req.query;
    const scopedCustomerId = getScopedCustomerId(req, customer_id);

    if (!scopedCustomerId && req.user?.role !== 'admin') {
      return res.status(403).json({ error: '无权限' });
    }
    
    let query = supabase.from('transactions').select('*');
    
    if (scopedCustomerId) {
      query = query.eq('customer_id', scopedCustomerId);
    }
    
    if (start_date) {
      query = query.gte('transaction_time', start_date);
    }
    
    if (end_date) {
      query = query.lte('transaction_time', end_date);
    }
    
    const { data: transactions, error } = await query.order('transaction_time', { ascending: false });
    
    if (error) {
      return res.status(500).json({ error: '获取交易记录失败' });
    }
    
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 充值
router.post('/recharge', auth, requireAdmin, async (req, res) => {
  try {
    const { customer_id, amount, remark } = req.body;
    
    // 开始事务
    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('balance')
      .eq('id', customer_id)
      .single();
    
    if (customerError) {
      return res.status(404).json({ error: '顾客不存在' });
    }
    
    const newBalance = customer.balance + amount;
    
    // 更新顾客余额
    const { error: updateError } = await supabase
      .from('customers')
      .update({ balance: newBalance })
      .eq('id', customer_id);
    
    if (updateError) {
      return res.status(500).json({ error: '更新余额失败' });
    }
    
    // 生成交易记录
    const { data: transaction, error: transactionError } = await supabase
      .from('transactions')
      .insert({
        customer_id,
        transaction_type: '充值',
        amount,
        balance_before: customer.balance,
        balance_after: newBalance,
        operator: req.user.name,
        remark
      })
      .select()
      .single();
    
    if (transactionError) {
      return res.status(500).json({ error: '生成交易记录失败' });
    }
    
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 消费
router.post('/consume', auth, requireAdmin, async (req, res) => {
  try {
    const { customer_id, amount, remark, record_id } = req.body;
    
    // 开始事务
    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('balance')
      .eq('id', customer_id)
      .single();
    
    if (customerError) {
      return res.status(404).json({ error: '顾客不存在' });
    }
    
    // 允许余额为负数
    const newBalance = customer.balance - amount;
    const negativeAmount = -Math.abs(amount);
    
    // 更新顾客余额
    const { error: updateError } = await supabase
      .from('customers')
      .update({ balance: newBalance })
      .eq('id', customer_id);
    
    if (updateError) {
      return res.status(500).json({ error: '更新余额失败' });
    }
    
    // 生成交易记录
    const { data: transaction, error: transactionError } = await supabase
      .from('transactions')
      .insert({
        customer_id,
        transaction_type: '消费',
        amount: negativeAmount,
        balance_before: customer.balance,
        balance_after: newBalance,
        operator: req.user.name,
        remark,
        record_id
      })
      .select()
      .single();
    
    if (transactionError) {
      return res.status(500).json({ error: '生成交易记录失败' });
    }
    
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;
