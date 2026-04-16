const supabase = require('./config/supabase');

async function fixCalculations() {
  console.log('开始校准所有顾客的金额计算...');

  // 1. 获取所有顾客
  const { data: customers, error: customersError } = await supabase
    .from('customers')
    .select('id, name');

  if (customersError) {
    console.error('获取顾客失败:', customersError.message);
    return;
  }

  for (const customer of customers) {
    console.log(`正在校准顾客: ${customer.name} (${customer.id})`);

    // 2. 获取该顾客的所有交易记录，按时间顺序排列
    const { data: transactions, error: transError } = await supabase
      .from('transactions')
      .select('*')
      .eq('customer_id', customer.id)
      .order('transaction_time', { ascending: true });

    if (transError) {
      console.error(`获取交易记录失败 (${customer.name}):`, transError.message);
      continue;
    }

    let currentBalance = 0;
    
    // 3. 重新计算每一笔交易的 balance_before 和 balance_after
    // 注意：amount 字段已经包含了正负号（充值为正，消费为负）
    for (const trans of transactions) {
      const balanceBefore = currentBalance;
      const amount = Number(trans.amount);
      
      // 直接加 amount，因为数据库里的 amount 已经区分了正负
      currentBalance += amount;
      
      const balanceAfter = currentBalance;

      console.log(`  记录 ID ${trans.id}: ${balanceBefore} + (${amount}) = ${balanceAfter}`);

      // 更新交易流水中的余额记录
      const { error: updateTransError } = await supabase
        .from('transactions')
        .update({
          balance_before: balanceBefore,
          balance_after: balanceAfter
        })
        .eq('id', trans.id);
      
      if (updateTransError) {
        console.error(`  更新交易记录失败 (ID: ${trans.id}):`, updateTransError.message);
      }
    }

    // 4. 更新顾客表中的最终余额
    const { error: updateCustError } = await supabase
      .from('customers')
      .update({ balance: currentBalance })
      .eq('id', customer.id);

    if (updateCustError) {
      console.error(`  更新顾客余额失败 (${customer.name}):`, updateCustError.message);
    } else {
      console.log(`  顾客 ${customer.name} 校准完成，最终余额: ¥${currentBalance.toFixed(2)}`);
    }
  }

  console.log('所有数据校准完成!');
}

fixCalculations();
