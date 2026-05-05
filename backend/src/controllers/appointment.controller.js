const Appointment = require('../models/appointment.model');

// GET /api/appointments
const getAppointments = async (req, res) => {
  try {
    const { view, month, year } = req.query;
    const filter = { professional: req.user._id };

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
      filter.date = { $gte: startDate, $lte: endDate };
    }

    const appointments = await Appointment.find(filter).sort({ date: 1 });
    return res.json({ success: true, data: appointments });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// GET /api/appointments/:id
const getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      professional: req.user._id,
    });
    if (!appointment) return res.status(404).json({ success: false, message: 'Rendez-vous introuvable.' });
    return res.json({ success: true, data: appointment });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// POST /api/appointments
const createAppointment = async (req, res) => {
  try {
    const { client, date, timeSlot, duration, reason, notes } = req.body;
    const appointment = await Appointment.create({
      professional: req.user._id,
      client,
      date: new Date(date),
      timeSlot,
      duration: duration || 90,
      reason,
      notes,
    });
    return res.status(201).json({ success: true, data: appointment });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// PATCH /api/appointments/:id/confirm
const confirmAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, professional: req.user._id },
      { status: 'confirmed' },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ success: false, message: 'Rendez-vous introuvable.' });
    return res.json({ success: true, data: appointment });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// PATCH /api/appointments/:id/cancel
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, professional: req.user._id },
      { status: 'cancelled' },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ success: false, message: 'Rendez-vous introuvable.' });
    return res.json({ success: true, data: appointment });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// GET /api/appointments/available-slots?date=YYYY-MM-DD
const getAvailableSlots = async (req, res) => {
  try {
    const { date } = req.query;
    const allSlots = ['09:00', '09:30', '10:00', '10:30', '12:00', '12:30', '14:00', '14:30', '16:00', '17:30'];

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const booked = await Appointment.find({
      professional: req.user._id,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: 'cancelled' },
    }).select('timeSlot');

    const bookedSlots = booked.map((a) => a.timeSlot);
    const availableSlots = allSlots.map((slot) => ({
      slot,
      available: !bookedSlots.includes(slot),
    }));

    return res.json({ success: true, data: availableSlots });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

module.exports = { getAppointments, getAppointment, createAppointment, confirmAppointment, cancelAppointment, getAvailableSlots };
