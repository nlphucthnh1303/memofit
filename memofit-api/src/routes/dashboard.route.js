const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const auth = require('../middleware/auth');

router.get('/overview', auth, dashboardController.getDashboardOverview);

module.exports = router;
