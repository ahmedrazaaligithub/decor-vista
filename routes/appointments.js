const express = require('express');
const { createAppointment, getMyAppointments, cancelAppointment, requestAppointment, respondToAppointmentRequest } = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// All routes are protected
router.route('/request').post(protect, requestAppointment);
router.route('/:id/respond').put(protect, respondToAppointmentRequest);
router.route('/').post(protect, createAppointment);
router.route('/my-appointments').get(protect, getMyAppointments);
router.route('/:id/cancel').put(protect, cancelAppointment);

module.exports = router;