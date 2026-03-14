const express = require("express");

const router = express.Router();

const { syncData, customerOutstanding } = require("../controllers/syncController");

router.post("/sync", syncData);

router.get("/customers/:id/outstanding", customerOutstanding);

module.exports = router;