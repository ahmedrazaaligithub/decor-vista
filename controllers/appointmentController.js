const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const Availability = require("../models/Availability");

const createAppointment = asyncHandler(async (req, res) => {
  const { designerId, scheduledDateTime, notes } = req.body;

  // 1. VALIDATION: Check if designerId is a valid MongoDB ObjectId
  if (!mongoose.Types.ObjectId.isValid(designerId)) {
    res.status(400);
    throw new Error("Invalid designer ID format");
  }

  // 2. VALIDATION: Check if the designer exists AND has the correct role
  const designer = await User.findById(designerId);
  if (!designer) {
    res.status(404);
    throw new Error("Designer not found");
  }
  if (designer.role !== "designer") {
    res.status(400);
    throw new Error("The selected user is not a designer");
  }

  // 3. VALIDATION: Check if the date is in the future
  if (new Date(scheduledDateTime) < new Date()) {
    res.status(400);
    throw new Error("Cannot book an appointment in the past");
  }

  const appointment = await Appointment.create({
    user: req.user._id,
    designer: designerId,
    scheduledDateTime,
    notes,
    status: "Scheduled",
  });

  // Populate designer details for the response
  await appointment.populate("designer", "username email");
  await appointment.populate("user", "username email");

  res.status(201).json(appointment);
});
const getMyAppointments = asyncHandler(async (req, res) => {
  let filter = {};
  // If user is a designer, show appointments where they are the designer
  if (req.user.role === "designer") {
    filter = { designer: req.user._id };
  } else {
    // If user is a homeowner, show their own appointments
    filter = { user: req.user._id };
  }

  const appointments = await Appointment.find(filter)
    .populate("designer", "username email")
    .populate("user", "username email")
    .sort({ scheduledDateTime: 1 });

  res.json(appointments);
});
const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    res.status(404);
    throw new Error("Appointment not found");
  }

  // Check if the logged-in user owns this appointment OR is the designer
  const isOwner = appointment.user.toString() === req.user._id.toString();
  const isDesigner =
    appointment.designer.toString() === req.user._id.toString();

  if (!isOwner && !isDesigner) {
    res.status(403);
    throw new Error("Not authorized to cancel this appointment");
  }

  // Only allow cancellation if it's not completed
  if (appointment.status === "Completed") {
    res.status(400);
    throw new Error("Cannot cancel a completed appointment");
  }

  appointment.status = "Cancelled";
  const updatedAppointment = await appointment.save();

  res.json(updatedAppointment);
});
const requestAppointment = asyncHandler(async (req, res) => {
  const { availabilityId, notes } = req.body; // User requests a specific slot

  // 1. VALIDATION: Check if the availability slot exists and is still available
  const availabilitySlot = await Availability.findById(availabilityId);
  if (!availabilitySlot) {
    res.status(404);
    throw new Error("Time slot not found");
  }
  if (!availabilitySlot.isAvailable) {
    res.status(400);
    throw new Error("This time slot is no longer available");
  }
  if (availabilitySlot.startTime < new Date()) {
    res.status(400);
    throw new Error("Cannot book a past time slot");
  }

  // 2. Check if the slot belongs to a valid designer
  const designer = await User.findById(availabilitySlot.designer);
  if (!designer || designer.role !== "designer") {
    res.status(400);
    throw new Error("Invalid designer for this time slot");
  }

  // 3. Create the appointment with status 'Requested'
  const appointment = await Appointment.create({
    user: req.user._id,
    designer: availabilitySlot.designer,
    scheduledDateTime: availabilitySlot.startTime, // Use the slot's start time
    notes,
    status: "Requested", // It's a request, not a confirmed booking
  });

  await appointment.populate("designer", "username email");
  await appointment.populate("user", "username email");

  res.status(201).json(appointment);
});
const respondToAppointmentRequest = asyncHandler(async (req, res) => {
  const { status } = req.body; // 'Confirmed' or 'Rejected'
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    res.status(404);
    throw new Error("Appointment request not found");
  }

  // Check if the logged-in user is the designer for this appointment
  if (appointment.designer._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to respond to this request");
  }

  // Check if the request is still in 'Requested' status
  if (appointment.status !== "Requested") {
    res.status(400);
    throw new Error("Can only respond to pending requests");
  }

  // Update the status
  appointment.status = status;
  const updatedAppointment = await appointment.save();

  res.json(updatedAppointment);
});

module.exports = {
  createAppointment,
  requestAppointment,
  respondToAppointmentRequest,
  getMyAppointments,
  cancelAppointment,
};
