const { syncAllData } = require("../services/syncService");
const { getCustomerOutstanding } = require("../services/syncService");

async function syncData(req, res) {
  try {
    const result = await syncAllData();
    res.json({ message: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function customerOutstanding(req, res) {

  try {

    const customerId = req.params.id;

    const data = await getCustomerOutstanding(customerId);

    res.json(data);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Failed to fetch outstanding balance"
    });

  }

}

module.exports = { syncData, customerOutstanding };