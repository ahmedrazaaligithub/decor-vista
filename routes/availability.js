const express = require('express');
const { addAvailability, getMyAvailability, getDesignerAvailability } = require('../controllers/availabilityController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/').post(protect, addAvailability);
router.route('/my-availability').get(protect, getMyAvailability);
router.route('/designer/:designerId').get(getDesignerAvailability);

module.exports = router;