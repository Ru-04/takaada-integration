const pool = require("../config/db");
const { fetchCustomers, fetchInvoices, fetchPayments } = require("./externalApiService");

async function syncAllData() {

  const customers = await fetchCustomers();
  const invoices = await fetchInvoices();
  const payments = await fetchPayments();

  for (const c of customers) {
    await pool.query(
      `INSERT INTO customers (external_id,name,email)
       VALUES ($1,$2,$3)
       ON CONFLICT (external_id) DO NOTHING`,
      [c.id, c.name, c.email]
    );
  }

  for (const inv of invoices) {
    const customer = await pool.query(
      `SELECT id FROM customers WHERE external_id=$1`,
      [inv.customer_id]
    );

    if (customer.rows.length === 0) continue;

    await pool.query(
      `INSERT INTO invoices (external_id,customer_id,amount,due_date)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (external_id) DO NOTHING`,
      [inv.id, customer.rows[0].id, inv.amount, inv.due_date]
    );
  }

  for (const pay of payments) {
    const invoice = await pool.query(
      `SELECT id FROM invoices WHERE external_id=$1`,
      [pay.invoice_id]
    );

    if (invoice.rows.length === 0) continue;

    await pool.query(
      `INSERT INTO payments (external_id,invoice_id,amount,payment_date)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (external_id) DO NOTHING`,
      [pay.id, invoice.rows[0].id, pay.amount, pay.payment_date]
    );
  }

  return "Data synced successfully";
}

async function getCustomerOutstanding(customerId) {

  const result = await pool.query(
    `
    SELECT
      c.id AS customer_id,
      c.name,

      COALESCE(SUM(i.amount),0) AS total_invoice,

      COALESCE(SUM(p.amount),0) AS total_paid,

      COALESCE(SUM(i.amount),0) - COALESCE(SUM(p.amount),0) AS outstanding,

      COALESCE(
        SUM(
          CASE 
            WHEN i.due_date < CURRENT_DATE 
            THEN (i.amount - COALESCE(p.amount,0))
            ELSE 0
          END
        ),0
      ) AS overdue

    FROM customers c

    LEFT JOIN invoices i
    ON c.id = i.customer_id

    LEFT JOIN payments p
    ON i.id = p.invoice_id

    WHERE c.id = $1

    GROUP BY c.id, c.name
    `,
    [customerId]
  );

  return result.rows[0];
}


module.exports = { syncAllData, getCustomerOutstanding};