const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/user.model');
const { generateOTP, sendOTPEmail, sendPasswordResetEmail } = require('../services/email.service');
const { verifyFirebaseToken } = require('../services/firebase.service');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const {
      fullName, profession, phone, interventionZone,
      address, postalCode, city, email, password,
    } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Un compte avec cet email existe déjà.' });
    }

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 min

    const user = await User.create({
      fullName, profession, phone, interventionZone,
      address, postalCode, city,
      email: email.toLowerCase(),
      password,
      otpCode: otp,
      otpExpiry,
      authProvider: 'email',
    });

    await sendOTPEmail(email, otp, fullName);

    return res.status(201).json({
      success: true,
      message: 'Compte créé. Vérifiez votre email.',
      data: { userId: user._id, email: user.email },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// POST /api/auth/verify-otp
const verifyOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findById(userId).select('+otpCode +otpExpiry');
    if (!user) return res.status(404).json({ success: false, message: 'Utilisateur introuvable.' });
    if (user.isEmailVerified) return res.status(400).json({ success: false, message: 'Email déjà vérifié.' });
    if (!user.otpCode || user.otpCode !== otp) return res.status(400).json({ success: false, message: 'Code invalide.' });
    if (new Date() > user.otpExpiry) return res.status(400).json({ success: false, message: 'Code expiré.' });

    user.isEmailVerified = true;
    user.otpCode = undefined;
    user.otpExpiry = undefined;
    await user.save();

    const token = generateToken(user._id);
    return res.json({ success: true, message: 'Email vérifié.', data: { token, user } });
  } catch (err) {
    console.error('Verify OTP error:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// POST /api/auth/resend-otp
const resendOTP = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'Utilisateur introuvable.' });
    if (user.isEmailVerified) return res.status(400).json({ success: false, message: 'Email déjà vérifié.' });

    const otp = generateOTP();
    user.otpCode = otp;
    user.otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    await sendOTPEmail(user.email, otp, user.fullName);

    return res.json({ success: true, message: 'Code renvoyé.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect.' });
    }
    if (!user.isEmailVerified) {
      return res.status(403).json({ success: false, message: 'Email non vérifié.', data: { userId: user._id } });
    }
    const token = generateToken(user._id);
    return res.json({ success: true, data: { token, user } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// POST /api/auth/social-login (Firebase)
const socialLogin = async (req, res) => {
  try {
    const { firebaseUid, email, fullName, provider, idToken } = req.body;

    // Optional: verify the Firebase ID token server-side for extra security
    if (idToken) {
      const decoded = await verifyFirebaseToken(idToken);
      if (decoded && decoded.uid !== firebaseUid) {
        return res.status(401).json({ success: false, message: 'Token Firebase invalide.' });
      }
    }

    let user = await User.findOne({ $or: [{ firebaseUid }, { email: email?.toLowerCase() }] });

    if (!user) {
      user = await User.create({
        fullName: fullName || 'Utilisateur',
        profession: '',
        phone: '',
        interventionZone: '',
        address: '',
        postalCode: '',
        city: '',
        email: email?.toLowerCase(),
        firebaseUid,
        authProvider: provider || 'google',
        isEmailVerified: true,
      });
    } else if (!user.firebaseUid) {
      user.firebaseUid = firebaseUid;
      user.isEmailVerified = true;
      await user.save();
    }

    const token = generateToken(user._id);
    return res.json({ success: true, data: { token, user, isNewUser: !user.profileComplete } });
  } catch (err) {
    console.error('Social login error:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    // Always return success to prevent email enumeration
    if (!user) return res.json({ success: true, message: 'Si ce compte existe, un email a été envoyé.' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.otpCode = resetToken;
    user.otpExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    const resetLink = `${process.env.APP_URL || 'exp://'}reset-password?token=${resetToken}&userId=${user._id}`;
    await sendPasswordResetEmail(email, resetLink);

    return res.json({ success: true, message: 'Si ce compte existe, un email a été envoyé.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// POST /api/auth/reset-password
const resetPassword = async (req, res) => {
  try {
    const { userId, token, newPassword } = req.body;
    const user = await User.findById(userId).select('+otpCode +otpExpiry');
    if (!user || user.otpCode !== token || new Date() > user.otpExpiry) {
      return res.status(400).json({ success: false, message: 'Lien invalide ou expiré.' });
    }
    user.password = newPassword;
    user.otpCode = undefined;
    user.otpExpiry = undefined;
    await user.save();
    return res.json({ success: true, message: 'Mot de passe mis à jour.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// POST /api/auth/accept-terms
const acceptTerms = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { acceptedTerms: true, profileComplete: true },
      { new: true }
    );
    return res.json({ success: true, data: { user } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

module.exports = { register, verifyOTP, resendOTP, login, socialLogin, forgotPassword, resetPassword, acceptTerms };
