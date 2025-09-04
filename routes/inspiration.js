const express = require('express');
const { getInspiration } = require('../controllers/inspirationController');
const router = express.Router();

router.route('/').get(getInspiration);

module.exports = router;