// backend/src/services/notifications/otpDelivery.service.js
// Pluggable Mobile SMS & Email OTP delivery.
// - When SMTP / SMS credentials are configured -> sends via live provider.
// - When credentials are NOT provided:
//     * In development/test -> safely falls back to `dev_console` mode (never crashes).
//       Optionally returns `devOtp` in payload ONLY when OTP_DEV_ECHO=true & non-production.
//     * In production -> fails closed with 503 OTP_PROVIDER_NOT_CONFIGURED.

import nodemailer from 'nodemailer';
import env from '../../config/env.js';
import { maskEmail, maskPhone } from '../../utils/crypto.js';
import logger from '../../utils/logger.js';

function isSmtpConfigured(config) {
  const host = String(config.SMTP_HOST || '').trim();
  const user = String(config.SMTP_USER || '').trim();
  const pass = String(config.SMTP_PASS || '').trim();
  if (!host || host.includes('example.com') || host.includes('#')) return false;
  if (String(config.SMTP_AUTH).toLowerCase() === 'true' && (!user || !pass || user === 'username' || pass === 'password')) {
    return false;
  }
  return true;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildEmailHtml({ recipientName, otp, purpose, ttlMinutes }) {
  const label = purpose === 'login' ? 'sign-in' : 'practitioner registration';
  return `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #0A2540; padding: 24px; border: 1px solid #E2E8F0; border-radius: 10px;">
      <p style="font-size: 13px; font-weight: 700; color: #0F5257; margin: 0 0 8px;">psycBridge Practitioner Portal</p>
      <h2 style="font-size: 20px; margin: 0 0 12px;">Your verification code</h2>
      <p style="font-size: 14px; color: #334155; line-height: 1.5;">
        Hi ${escapeHtml(recipientName || 'Practitioner')}, use the one-time code below to complete your ${escapeHtml(label)}.
      </p>
      <div style="font-family: monospace; font-size: 28px; font-weight: 700; letter-spacing: 6px; background: #F6F8FA; border: 1px solid #CBD5E1; border-radius: 8px; padding: 14px; text-align: center; margin: 20px 0;">
        ${escapeHtml(otp)}
      </div>
      <p style="font-size: 12px; color: #64748B; margin: 0;">
        This code expires in ${ttlMinutes} minutes. Never share it with anyone — psycBridge staff will never ask for your OTP.
      </p>
    </div>
  `;
}

export function createOtpDeliveryService(config = env) {
  let cachedTransporter = null;

  function getTransporter() {
    if (!cachedTransporter) {
      cachedTransporter = nodemailer.createTransport({
        host: config.SMTP_HOST,
        port: Number(config.SMTP_PORT) || 465,
        secure: Number(config.SMTP_PORT) === 465,
        auth:
          String(config.SMTP_AUTH).toLowerCase() === 'true'
            ? { user: config.SMTP_USER, pass: config.SMTP_PASS }
            : undefined,
      });
    }
    return cachedTransporter;
  }

  function handleUnconfigured(channel, target, otp, purpose, reason) {
    const isProd = (config.NODE_ENV || process.env.NODE_ENV) === 'production';
    const masked = channel === 'phone' ? maskPhone(target) : maskEmail(target);
    if (isProd) {
      logger.error(`[otp-delivery] ${channel} provider not configured in production (${reason})`);
      throw Object.assign(
        new Error(`${channel === 'phone' ? 'SMS' : 'Email'} OTP service is not configured.`),
        { statusCode: 503, code: 'OTP_PROVIDER_NOT_CONFIGURED' },
      );
    }
    const echoEnabled = Boolean(config.OTP_DEV_ECHO) && (config.NODE_ENV || process.env.NODE_ENV) !== 'production';
    logger.warn(
      `[otp-delivery:dev_console] channel=${channel} purpose=${purpose} target=${masked} (${reason})${echoEnabled ? ` otp=${otp}` : ''}`,
    );
    return {
      delivered: true,
      mode: 'dev_console',
      provider: 'dev_console',
      maskedTarget: masked,
      note: `${channel === 'phone' ? 'SMS' : 'SMTP email'} provider not configured; running in local dev console mode.`,
      ...(echoEnabled ? { devOtp: otp } : {}),
    };
  }

  async function sendEmailOtp({ email, otp, purpose, recipientName, ttlSec = 600 }) {
    if (!isSmtpConfigured(config)) {
      return handleUnconfigured('email', email, otp, purpose, 'SMTP env vars missing');
    }
    const ttlMinutes = Math.max(1, Math.round(ttlSec / 60));
    await getTransporter().sendMail({
      from: config.EMAIL_FROM || `"psycBridge" <${config.SMTP_USER}>`,
      to: email,
      subject: purpose === 'login' ? 'psycBridge Sign-In OTP' : 'psycBridge Registration Verification Code',
      text: `Your psycBridge OTP is ${otp}. It expires in ${ttlMinutes} minutes. Do not share this code.`,
      html: buildEmailHtml({ recipientName, otp, purpose, ttlMinutes }),
    });
    return {
      delivered: true,
      mode: 'live',
      provider: 'smtp',
      maskedTarget: maskEmail(email),
    };
  }

  async function sendSmsOtp({ phoneE164, otp, purpose, ttlSec = 600 }) {
    const provider = (config.SMS_PROVIDER || 'none').toLowerCase();
    const masked = maskPhone(phoneE164);

    if (provider === 'msg91' && config.MSG91_AUTH_KEY && config.MSG91_TEMPLATE_ID) {
      const mobileDigits = phoneE164.replace(/^\+/, '');
      const res = await fetch('https://control.msg91.com/api/v5/otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authkey: config.MSG91_AUTH_KEY,
        },
        body: JSON.stringify({
          template_id: config.MSG91_TEMPLATE_ID,
          mobile: mobileDigits,
          otp,
          otp_expiry: Math.max(1, Math.round(ttlSec / 60)),
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        throw Object.assign(new Error('Failed to send SMS OTP via MSG91'), {
          statusCode: 502,
          code: 'SMS_DELIVERY_FAILED',
        });
      }
      return { delivered: true, mode: 'live', provider: 'msg91', maskedTarget: masked };
    }

    if (provider === 'twilio' && config.TWILIO_ACCOUNT_SID && config.TWILIO_AUTH_TOKEN && config.TWILIO_FROM_NUMBER) {
      const ttlMinutes = Math.max(1, Math.round(ttlSec / 60));
      const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(config.TWILIO_ACCOUNT_SID)}/Messages.json`;
      const body = new URLSearchParams({
        To: phoneE164,
        From: config.TWILIO_FROM_NUMBER,
        Body: `Your psycBridge verification code is ${otp}. Valid for ${ttlMinutes} min. Do not share it.`,
      });
      const auth = Buffer.from(`${config.TWILIO_ACCOUNT_SID}:${config.TWILIO_AUTH_TOKEN}`).toString('base64');
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        throw Object.assign(new Error('Failed to send SMS OTP via Twilio'), {
          statusCode: 502,
          code: 'SMS_DELIVERY_FAILED',
        });
      }
      return { delivered: true, mode: 'live', provider: 'twilio', maskedTarget: masked };
    }

    return handleUnconfigured('phone', phoneE164, otp, purpose, `SMS_PROVIDER=${provider} not configured`);
  }

  async function sendApplicationSubmittedEmail({ email, fullLegalName, applicationCode, provisionalCode }) {
    if (!email || !isSmtpConfigured(config)) {
      return { delivered: false, mode: 'skipped' };
    }
    await getTransporter().sendMail({
      from: config.EMAIL_FROM || `"psycBridge" <${config.SMTP_USER}>`,
      to: email,
      subject: `psycBridge Application Received (${applicationCode})`,
      text: `Hi ${fullLegalName},\n\nYour practitioner application (${applicationCode}) has been received.\nTemporary Login / Provisional Workspace ID: ${provisionalCode}\n\nYou can sign in using your Temporary Login ID, mobile number, or email while our Clinical Quality Board reviews your credentials (24-48 business hours).`,
    });
    return { delivered: true, mode: 'live' };
  }

  return {
    sendOtp({ channel, target, otp, purpose, recipientName, ttlSec }) {
      if (channel === 'phone') {
        return sendSmsOtp({ phoneE164: target, otp, purpose, ttlSec });
      }
      return sendEmailOtp({ email: target, otp, purpose, recipientName, ttlSec });
    },
    sendApplicationSubmittedEmail,
  };
}
