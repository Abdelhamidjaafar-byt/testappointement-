const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const {
  getAppointments, getAppointment, createAppointment,
  confirmAppointment, cancelAppointment, getAvailableSlots,
} = require('../controllers/appointment.controller');

router.use(authenticate);

router.get('/', getAppointments);
router.get('/available-slots', getAvailableSlots);
router.get('/:id', getAppointment);
router.post('/', createAppointment);
router.patch('/:id/confirm', confirmAppointment);
router.patch('/:id/cancel', cancelAppointment);

module.exports = router;
