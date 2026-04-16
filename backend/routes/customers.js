const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const { requireAdmin, canAccessCustomer } = require('../middleware/authorization');

// 获取顾客列表
router.get('/', auth, requireAdmin, async (req, res) => {
  try {
    const { includeDeleted, q } = req.query;
    
    let query = supabase.from('customers').select('id, name, phone, balance, status, remark, created_at');
    
    // 如果不是管理员或者没有明确要求包含已删除用户，则过滤掉已删除用户
    if (req.user.role !== 'admin' || includeDeleted !== 'true') {
      query = query.neq('status', '已删除');
    }

    const keyword = typeof q === 'string' ? q.trim() : '';
    if (keyword) {
      const escaped = keyword.replace(/,/g, ' ');
      query = query.or(`name.ilike.%${escaped}%,phone.ilike.%${escaped}%`);
    }
    
    const { data: customers, error } = await query.order('name', { ascending: true });
    
    if (error) {
      return res.status(500).json({ error: '获取顾客列表失败' });
    }
    
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 新增顾客
router.post('/', auth, requireAdmin, async (req, res) => {
  try {
    const { name, phone, remark } = req.body;

    // 校验姓名：必须是中文
    const nameRegex = /^[\u4e00-\u9fa5]+$/;
    if (name && !nameRegex.test(name)) {
      return res.status(400).json({ error: '姓名必须全部为中文' });
    }

    // 校验手机号：必须是11位数字
    const phoneRegex = /^\d{11}$/;
    if (phone && !phoneRegex.test(phone)) {
      return res.status(400).json({ error: '手机号必须是11位数字' });
    }
    
    // 生成随机顾客编号
    const customerId = 'C' + Math.random().toString(36).substring(2, 10).toUpperCase();
    
    // 生成初始密码（手机号后6位）
    const initialPassword = phone.slice(-6);
    const hashedPassword = await bcrypt.hash(initialPassword, 10);
    
    const { data: customer, error } = await supabase
      .from('customers')
      .insert({
        id: customerId,
        name,
        phone,
        balance: 0,
        status: '正常',
        remark,
        password: hashedPassword
      })
      .select()
      .single();
    
    if (error) {
      return res.status(500).json({ error: '新增顾客失败' });
    }
    
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 编辑顾客
router.put('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, remark, status } = req.body;

    // 校验姓名：必须是中文
    const nameRegex = /^[\u4e00-\u9fa5]+$/;
    if (name && !nameRegex.test(name)) {
      return res.status(400).json({ error: '姓名必须全部为中文' });
    }

    // 校验手机号：必须是11位数字
    const phoneRegex = /^\d{11}$/;
    if (phone && !phoneRegex.test(phone)) {
      return res.status(400).json({ error: '手机号必须是11位数字' });
    }
    
    const { data: customer, error } = await supabase
      .from('customers')
      .update({ name, phone, remark, status })
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      return res.status(500).json({ error: '编辑顾客失败' });
    }
    
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 删除顾客（软删除）
router.delete('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data: customer, error } = await supabase
      .from('customers')
      .update({ status: '已删除' })
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      return res.status(500).json({ error: '删除顾客失败' });
    }
    
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 恢复顾客（取消软删除）
router.post('/:id/restore', auth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const { data: customer, error } = await supabase
      .from('customers')
      .update({ status: '正常' })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: '恢复顾客失败' });
    }

    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取单个顾客信息
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!canAccessCustomer(req, id)) {
      return res.status(403).json({ error: '无权限' });
    }
    
    const { data: customer, error } = await supabase
      .from('customers')
      .select('id, name, phone, balance, status, remark, created_at')
      .eq('id', id)
      .single();
    
    if (error) {
      return res.status(404).json({ error: '顾客不存在' });
    }
    
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 调整顾客余额（写入交易流水）
router.post('/:id/balance', auth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { balance, remark } = req.body;

    const targetBalance = Number(balance);
    if (!Number.isFinite(targetBalance)) {
      return res.status(400).json({ error: '余额格式不正确' });
    }

    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('id, balance, name')
      .eq('id', id)
      .single();

    if (customerError || !customer) {
      return res.status(404).json({ error: '顾客不存在' });
    }

    const before = Number(customer.balance) || 0;
    const delta = targetBalance - before;

    const { error: updateError } = await supabase
      .from('customers')
      .update({ balance: targetBalance })
      .eq('id', id);

    if (updateError) {
      return res.status(500).json({ error: '更新余额失败' });
    }

    if (delta !== 0) {
      const transaction_type = delta > 0 ? '充值' : '消费';
      const amount = delta;
      await supabase
        .from('transactions')
        .insert({
          customer_id: id,
          transaction_type,
          amount,
          balance_before: before,
          balance_after: targetBalance,
          operator: req.user.name,
          remark: remark || '店长调整余额'
        });
    }

    const { data: updated, error: updatedError } = await supabase
      .from('customers')
      .select('id, name, phone, balance, status, remark, created_at')
      .eq('id', id)
      .single();

    if (updatedError) {
      return res.status(500).json({ error: '获取更新后的顾客信息失败' });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;
