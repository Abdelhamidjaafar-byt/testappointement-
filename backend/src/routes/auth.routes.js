const router = require('express').Router();
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth.middleware');
const {
  register, verifyOTP, resendOTP, login, socialLogin,
  forgotPassword, resetPassword, acceptTerms,
} = require('../controllers/auth.controller');

const validateRequest = (req, res, next) => {
  const { validationResult } = require('express-validator');
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

router.post('/register', [
  body('fullName').trim().notEmpty().withMessage('Nom requis'),
  body('profession').trim().notEmpty().withMessage('Métier requis'),
  body('phone').trim().notEmpty().withMessage('Téléphone requis'),
  body('interventionZone').trim().notEmpty().withMessage('Zone requis'),
  body('address').trim().notEmpty().withMessage('Adresse requise'),
  body('postalCode').trim().notEmpty().withMessage('Code postal requis'),
  body('city').trim().notEmpty().withMessage('Ville requise'),
  body('email').isEmail().withMessage('Email invalide'),
  body('password').isLength({ min: 10 }).withMessage('Mot de passe trop court'),
  validateRequest,
], register);

router.post('/verify-otp', [
  body('userId').notEmpty(),
  body('otp').isLength({ min: 6, max: 6 }),
  validateRequest,
], verifyOTP);

router.post('/resend-otp', [body('userId').notEmpty(), validateRequest], resendOTP);

router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty(),
  validateRequest,
], login);

router.post('/social-login', [
  body('firebaseUid').notEmpty(),
  body('email').isEmail(),
  validateRequest,
], socialLogin);

router.post('/forgot-password', [body('email').isEmail(), validateRequest], forgotPassword);

router.post('/reset-password', [
  body('userId').notEmpty(),
  body('token').notEmpty(),
  body('newPassword').isLength({ min: 10 }),
  validateRequest,
], resetPassword);

router.post('/accept-terms', authenticate, acceptTerms);

module.exports = router;
