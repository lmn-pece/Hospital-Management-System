const supabase = require('./config/supabase');

async function inspectData() {
  console.log('--- Inspecting transactions for 李梦年 ---');
  
  const { data: customers } = await supabase.from('customers').select('id, name').ilike('name', '%李梦年%');
  if (!customers || customers.length === 0) {
    console.log('Customer not found');
    return;
  }
  
  const customerId = customers[0].id;
  console.log(`Found customer: ${customers[0].name} (${customerId})`);

  const { data: transactions, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('customer_id', customerId)
    .order('transaction_time', { ascending: true });

  if (error) {
    console.error('Error:', error.message);
    return;
  }

  console.table(transactions.map(t => ({
    time: t.transaction_time,
    type: t.transaction_type,
    amount: t.amount,
    before: t.balance_before,
    after: t.balance_after,
    remark: t.remark
  })));
}

inspectData();
