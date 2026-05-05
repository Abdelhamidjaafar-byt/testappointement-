const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const { getMe, updateMe } = require('../controllers/user.controller');

router.use(authenticate);
router.get('/me', getMe);
router.patch('/me', updateMe);

module.exports = router;
