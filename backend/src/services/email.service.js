const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendOTPEmail = async (email, otp, userName) => {
  const { data, error } = await resend.emails.send({
    from: process.env.RESEND_SENDER_EMAIL || 'send@aserrar.dev',
    to: email,
    subject: 'Vérification de votre email - Atelier',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; background: #f5f5f5; margin: 0; padding: 20px; }
            .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 16px; padding: 40px; }
            .logo { text-align: center; margin-bottom: 24px; }
            .logo-icon { width: 60px; height: 60px; background: #1C3557; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; }
            h1 { color: #1C3557; font-size: 24px; text-align: center; margin-bottom: 8px; }
            p { color: #666; text-align: center; margin-bottom: 24px; }
            .otp-box { background: #F5F7FA; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0; }
            .otp-code { font-size: 36px; font-weight: bold; color: #1C3557; letter-spacing: 8px; }
            .warning { color: #999; font-size: 12px; text-align: center; }
            .footer { border-top: 1px solid #eee; margin-top: 32px; padding-top: 16px; text-align: center; color: #999; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">
              <div style="font-size: 32px; font-weight: bold; color: #1C3557;">📋</div>
            </div>
            <h1>Vérifiez votre email</h1>
            <p>Bonjour ${userName || ''},<br>Un code de confirmation a été envoyé.</p>
            <div class="otp-box">
              <div class="otp-code">${otp}</div>
            </div>
            <p class="warning">Ce code est valable pendant <strong>15 minutes</strong>.</p>
            <p>Si vous n'avez pas créé de compte, ignorez cet email.</p>
            <div class="footer">Atelier © 2026 — Gérez vos chantiers simplement.</div>
          </div>
        </body>
      </html>
    `,
  });

  if (error) throw new Error(`Email send failed: ${error.message}`);
  return data;
};

const sendPasswordResetEmail = async (email, resetLink) => {
  const { data, error } = await resend.emails.send({
    from: process.env.RESEND_SENDER_EMAIL || 'send@aserrar.dev',
    to: email,
    subject: 'Réinitialisation de mot de passe - Atelier',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; background: #f5f5f5; margin: 0; padding: 20px; }
            .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 16px; padding: 40px; }
            h1 { color: #1C3557; font-size: 24px; text-align: center; }
            p { color: #666; text-align: center; }
            .btn { display: block; width: fit-content; margin: 24px auto; background: #E8702A; color: white; padding: 14px 32px; border-radius: 50px; text-decoration: none; font-weight: bold; }
            .warning { color: #999; font-size: 12px; text-align: center; }
            .footer { border-top: 1px solid #eee; margin-top: 32px; padding-top: 16px; text-align: center; color: #999; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Réinitialisation du mot de passe</h1>
            <p>Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe. Ce lien est valable <strong>1 heure</strong>.</p>
            <a href="${resetLink}" class="btn">Réinitialiser le mot de passe</a>
            <p class="warning">Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
            <div class="footer">Atelier © 2026</div>
          </div>
        </body>
      </html>
    `,
  });

  if (error) throw new Error(`Email send failed: ${error.message}`);
  return data;
};

module.exports = { generateOTP, sendOTPEmail, sendPasswordResetEmail };
