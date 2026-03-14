const axios = require("axios");

const BASE_URL = "http://localhost:4000";

async function fetchCustomers() {
  const res = await axios.get(`${BASE_URL}/customers`);
  return res.data;
}

async function fetchInvoices() {
  const res = await axios.get(`${BASE_URL}/invoices`);
  return res.data;
}

async function fetchPayments() {
  const res = await axios.get(`${BASE_URL}/payments`);
  return res.data;
}

module.exports = {
  fetchCustomers,
  fetchInvoices,
  fetchPayments
};