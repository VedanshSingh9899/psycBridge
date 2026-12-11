// backend/tests/professionals.registration.test.js
// Standalone backend contract & security test suite for `/api/v1/professionals`.
// Runs completely isolated via dependency injection (no live Postgres/Redis or frontend required).

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fsPromises from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import { createProfessionalsRouter } from '../src/modules/professionals/routes.js';
import { createOtpDeliveryService } from '../src/services/notifications/otpDelivery.service.js';
import { createLocalStorageProvider } from '../src/services/storage/localStorage.provider.js';
import { safeJoin } from '../src/utils/fileSecurity.js';

function createFakeKv() {
  const strings = new Map();
  const hashes = new Map();

  return {
    isOpen: true,
    _strings: strings,
    _hashes: hashes,
    async get(key) {
      return strings.has(key) ? strings.get(key) : null;
    },
    async set(key, value) {
      strings.set(key, String(value));
      return 'OK';
    },
    async del(key) {
      const removed = Number(strings.delete(key)) + Number(hashes.delete(key));
      return removed;
    },
    async incr(key) {
      const next = Number(strings.get(key) || '0') + 1;
      strings.set(key, String(next));
      return next;
    },
    async expire() {
      return 1;
    },
    async hSet(key, fields) {
      const cur = hashes.get(key) || {};
      for (const [k, v] of Object.entries(fields)) {
        cur[k] = String(v);
      }
      hashes.set(key, cur);
      return Object.keys(fields).length;
    },
    async hGetAll(key) {
      return { ...(hashes.get(key) || {}) };
    },
    async exists(key) {
      return strings.has(key) || hashes.has(key) ? 1 : 0;
    },
    async EXISTS(key) {
      return this.exists(key);
    },
    clearPrefix(prefix) {
      for (const k of [...strings.keys()]) {
        if (k.startsWith(prefix)) strings.delete(k);
      }
      for (const k of [...hashes.keys()]) {
        if (k.startsWith(prefix)) hashes.delete(k);
      }
    },
    dumpRawValues() {
      return JSON.stringify({
        strings: [...strings.entries()],
        hashes: [...hashes.entries()],
      });
    },
  };
}

function createFakePgPool() {
  let state = {
    accounts: [],
    profiles: [],
    credentials: [],
    addresses: [],
    documents: [],
    consents: [],
    reviews: [],
    sessions: [],
    audits: [],
  };

  function norm(sql) {
    return sql.replace(/\s+/g, ' ').trim();
  }

  function exec(db, rawSql, params = []) {
    const sql = norm(rawSql);
    const now = new Date().toISOString();

    if (sql.startsWith('INSERT INTO audit_events')) {
      db.audits.push({ id: crypto.randomUUID(), sql, params, created_at: now });
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith('SELECT 1 FROM practitioner_profiles WHERE provisional_code = $1 OR application_code = $2')) {
      const hit = db.profiles.find((p) => p.provisional_code === params[0] || p.application_code === params[1]);
      return { rowCount: hit ? 1 : 0, rows: hit ? [{ '?column?': 1 }] : [] };
    }

    if (sql.startsWith('SELECT id, email, phone_e164, status FROM accounts WHERE email = $1 OR phone_e164 = $2')) {
      const rows = db.accounts
        .filter((a) => a.email === params[0] || a.phone_e164 === params[1])
        .map(({ id, email, phone_e164, status }) => ({ id, email, phone_e164, status }));
      return { rowCount: rows.length, rows };
    }

    if (sql.startsWith("INSERT INTO accounts (primary_role, email, phone_e164, auth_provider, status) VALUES ('practitioner'")) {
      const row = {
        id: crypto.randomUUID(),
        primary_role: 'practitioner',
        email: params[0],
        phone_e164: params[1],
        auth_provider: 'otp_only',
        status: 'pending',
        phone_verified_at: null,
        email_verified_at: null,
        last_login_at: null,
        created_at: now,
      };
      db.accounts.push(row);
      return {
        rowCount: 1,
        rows: [{ id: row.id, phone_verified_at: row.phone_verified_at, email_verified_at: row.email_verified_at }],
      };
    }

    if (sql.startsWith('INSERT INTO practitioner_profiles ( account_id, full_legal_name') || sql.startsWith('INSERT INTO practitioner_profiles (account_id, full_legal_name')) {
      const existing = db.profiles.find((p) => p.account_id === params[0]);
      if (existing && sql.includes('ON CONFLICT')) {
        Object.assign(existing, {
          full_legal_name: params[1],
          public_alias: params[2],
          dob: params[3],
          gender: params[4],
          base_state: params[5],
          base_city: params[6],
          geo_lat: params[7],
          geo_lng: params[8],
          linkedin_url: params[9],
        });
      } else {
        db.profiles.push({
          account_id: params[0],
          application_code: null,
          provisional_code: null,
          full_legal_name: params[1],
          public_alias: params[2],
          dob: params[3],
          gender: params[4],
          base_state: params[5],
          base_city: params[6],
          geo_lat: params[7],
          geo_lng: params[8],
          linkedin_url: params[9],
          is_student_intern: false,
          category: null,
          custom_category: null,
          languages: [],
          focus_areas: [],
          therapeutic_approaches: [],
          consultation_mode: null,
          session_fee_inr: null,
          opt_in_talk_now: true,
          short_bio: null,
          payout_upi_encrypted: null,
          payout_verified: false,
          verification_stage: 'draft',
          is_publicly_listed: false,
          availability_mode: 'offline',
          submitted_at: null,
          verified_at: null,
        });
      }
      return { rowCount: 1, rows: [] };
    }

    if (sql === 'SELECT id, email, phone_e164, status, phone_verified_at, email_verified_at FROM accounts WHERE id = $1 FOR UPDATE') {
      const row = db.accounts.find((a) => a.id === params[0]);
      return { rowCount: row ? 1 : 0, rows: row ? [{ ...row }] : [] };
    }

    if (sql.startsWith('UPDATE accounts SET email = $2, phone_e164 = $3')) {
      const row = db.accounts.find((a) => a.id === params[0]);
      row.email = params[1];
      row.phone_e164 = params[2];
      if (params[3]) row.phone_verified_at = null;
      if (params[4]) row.email_verified_at = null;
      return { rowCount: 1, rows: [{ phone_verified_at: row.phone_verified_at, email_verified_at: row.email_verified_at }] };
    }

    if (sql === 'SELECT id, email, phone_e164 FROM accounts WHERE id = $1') {
      const row = db.accounts.find((a) => a.id === params[0]);
      return { rowCount: row ? 1 : 0, rows: row ? [{ id: row.id, email: row.email, phone_e164: row.phone_e164 }] : [] };
    }

    if (sql.startsWith('UPDATE accounts SET phone_verified_at = now() WHERE id = $1')) {
      const row = db.accounts.find((a) => a.id === params[0]);
      row.phone_verified_at = now;
      return { rowCount: 1, rows: [{ phone_verified_at: row.phone_verified_at, email_verified_at: row.email_verified_at }] };
    }

    if (sql.startsWith('UPDATE accounts SET email_verified_at = now() WHERE id = $1')) {
      const row = db.accounts.find((a) => a.id === params[0]);
      row.email_verified_at = now;
      return { rowCount: 1, rows: [{ phone_verified_at: row.phone_verified_at, email_verified_at: row.email_verified_at }] };
    }

    if (sql.includes('FROM accounts a JOIN practitioner_profiles p ON p.account_id = a.id WHERE a.id = $1')) {
      const a = db.accounts.find((x) => x.id === params[0]);
      const p = db.profiles.find((x) => x.account_id === params[0]);
      if (!a || !p) return { rowCount: 0, rows: [] };
      return { rowCount: 1, rows: [{ ...p, ...a }] };
    }

    if (sql.includes('FROM practitioner_profiles p JOIN accounts a ON a.id = p.account_id WHERE p.provisional_code = $1')) {
      const p = db.profiles.find((x) => x.provisional_code === params[0]);
      const a = p && db.accounts.find((x) => x.id === p.account_id);
      return a && p ? { rowCount: 1, rows: [{ ...p, ...a }] } : { rowCount: 0, rows: [] };
    }

    if (sql.includes('FROM accounts a JOIN practitioner_profiles p ON p.account_id = a.id WHERE a.email = $1')) {
      const a = db.accounts.find((x) => x.email === params[0]);
      const p = a && db.profiles.find((x) => x.account_id === a.id);
      return a && p ? { rowCount: 1, rows: [{ ...p, ...a }] } : { rowCount: 0, rows: [] };
    }

    if (sql.includes('FROM accounts a JOIN practitioner_profiles p ON p.account_id = a.id WHERE a.phone_e164 = $1')) {
      const a = db.accounts.find((x) => x.phone_e164 === params[0]);
      const p = a && db.profiles.find((x) => x.account_id === a.id);
      return a && p ? { rowCount: 1, rows: [{ ...p, ...a }] } : { rowCount: 0, rows: [] };
    }

    if (sql === 'SELECT full_legal_name FROM practitioner_profiles WHERE account_id = $1') {
      const p = db.profiles.find((x) => x.account_id === params[0]);
      return p ? { rowCount: 1, rows: [{ full_legal_name: p.full_legal_name }] } : { rowCount: 0, rows: [] };
    }

    if (sql === 'SELECT full_legal_name, verification_stage FROM practitioner_profiles WHERE account_id = $1') {
      const p = db.profiles.find((x) => x.account_id === params[0]);
      return p
        ? { rowCount: 1, rows: [{ full_legal_name: p.full_legal_name, verification_stage: p.verification_stage }] }
        : { rowCount: 0, rows: [] };
    }

    if (sql.includes('FROM practitioner_credentials WHERE statutory_group = $1')) {
      const normText = (v) => String(v ?? '').trim().toUpperCase();
      const rows = db.credentials.filter(
        (c) =>
          c.statutory_group === params[0] &&
          normText(c.license_number) === normText(params[1]) &&
          normText(c.state_medical_council) === normText(params[2]) &&
          c.practitioner_id !== params[3],
      );
      return { rowCount: rows.length, rows: rows.slice(0, 1) };
    }

    if (sql === 'SELECT * FROM practitioner_credentials WHERE practitioner_id = $1') {
      const rows = db.credentials.filter((c) => c.practitioner_id === params[0]);
      return { rowCount: rows.length, rows: rows.map((r) => ({ ...r })) };
    }

    if (sql === 'SELECT * FROM practitioner_addresses WHERE practitioner_id = $1') {
      const rows = db.addresses.filter((a) => a.practitioner_id === params[0]);
      return { rowCount: rows.length, rows: rows.map((r) => ({ ...r })) };
    }

    if (sql.startsWith('SELECT id, storage_object_key, processing_status FROM practitioner_documents WHERE practitioner_id = $1 AND doc_kind = $2')) {
      const rows = db.documents.filter(
        (d) =>
          d.practitioner_id === params[0] &&
          d.doc_kind === params[1] &&
          d.deleted_at === null &&
          d.processing_status !== 'rejected_invalid_file',
      );
      return { rowCount: rows.length, rows: rows.map((r) => ({ ...r })) };
    }

    if (sql.startsWith('SELECT id, doc_kind, storage_object_key, processing_status, sha256_checksum FROM practitioner_documents WHERE practitioner_id = $1 AND deleted_at IS NULL')) {
      const rows = db.documents.filter(
        (d) =>
          d.practitioner_id === params[0] &&
          d.deleted_at === null &&
          d.processing_status !== 'rejected_invalid_file',
      );
      return { rowCount: rows.length, rows: rows.map((r) => ({ ...r })) };
    }

    if (sql.startsWith('SELECT id, doc_kind, storage_provider, storage_bucket, storage_object_key') && sql.includes('FROM practitioner_documents WHERE practitioner_id = $1 AND deleted_at IS NULL')) {
      const rows = db.documents
        .filter((d) => d.practitioner_id === params[0] && d.deleted_at === null)
        .sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at));
      return { rowCount: rows.length, rows: rows.map((r) => ({ ...r })) };
    }

    if (sql.startsWith('SELECT id, practitioner_id, doc_kind, storage_object_key, original_filename, mime_type, processing_status FROM practitioner_documents WHERE id = $1 AND deleted_at IS NULL')) {
      const doc = db.documents.find((d) => d.id === params[0] && d.deleted_at === null);
      return { rowCount: doc ? 1 : 0, rows: doc ? [{ ...doc }] : [] };
    }

    if (sql === 'UPDATE practitioner_documents SET deleted_at = now() WHERE id = $1') {
      const doc = db.documents.find((d) => d.id === params[0]);
      if (doc) doc.deleted_at = now;
      return { rowCount: doc ? 1 : 0, rows: [] };
    }

    if (sql === 'UPDATE practitioner_documents SET deleted_at = now() WHERE practitioner_id = $1 AND deleted_at IS NULL') {
      let count = 0;
      for (const doc of db.documents) {
        if (doc.practitioner_id === params[0] && doc.deleted_at === null) {
          doc.deleted_at = now;
          count++;
        }
      }
      return { rowCount: count, rows: [] };
    }

    if (sql.startsWith('UPDATE practitioner_documents SET deleted_at = now() WHERE id = $1 AND practitioner_id = $2 AND deleted_at IS NULL')) {
      const doc = db.documents.find((d) => d.id === params[0] && d.practitioner_id === params[1] && d.deleted_at === null);
      if (!doc) return { rowCount: 0, rows: [] };
      doc.deleted_at = now;
      return { rowCount: 1, rows: [{ id: doc.id, doc_kind: doc.doc_kind, storage_object_key: doc.storage_object_key }] };
    }

    if (sql.startsWith('INSERT INTO practitioner_documents')) {
      const row = {
        id: crypto.randomUUID(),
        practitioner_id: params[0],
        doc_kind: params[1],
        storage_provider: params[2],
        storage_bucket: params[3],
        storage_object_key: params[4],
        original_filename: params[5],
        mime_type: params[6],
        size_bytes: params[7],
        sha256_checksum: null,
        kms_key_id: null,
        processing_status: 'queued',
        processing_error: null,
        review_status: 'pending',
        rejection_note: null,
        uploaded_at: now,
        processed_at: null,
        deleted_at: null,
      };
      db.documents.push(row);
      return { rowCount: 1, rows: [{ ...row }] };
    }

    if (sql.startsWith("UPDATE practitioner_documents SET processing_status = 'processing'")) {
      const doc = db.documents.find((d) => d.id === params[0]);
      if (doc) {
        doc.processing_status = 'processing';
        doc.processing_error = null;
      }
      return { rowCount: doc ? 1 : 0, rows: [] };
    }

    if (sql.startsWith("UPDATE practitioner_documents SET processing_status = 'rejected_invalid_file'")) {
      const doc = db.documents.find((d) => d.id === params[0]);
      if (doc) {
        doc.processing_status = 'rejected_invalid_file';
        doc.processing_error = params[1];
        doc.processed_at = now;
      }
      return { rowCount: doc ? 1 : 0, rows: [] };
    }

    if (sql.startsWith("UPDATE practitioner_documents SET processing_status = 'failed'")) {
      const doc = db.documents.find((d) => d.id === params[0]);
      if (doc) {
        doc.processing_status = 'failed';
        doc.processing_error = params[1];
        doc.processed_at = now;
      }
      return { rowCount: doc ? 1 : 0, rows: [] };
    }

    if (sql.startsWith('UPDATE practitioner_documents SET storage_provider = $2')) {
      const doc = db.documents.find((d) => d.id === params[0]);
      Object.assign(doc, {
        storage_provider: params[1],
        storage_bucket: params[2],
        storage_object_key: params[3],
        mime_type: params[4],
        size_bytes: params[5],
        sha256_checksum: params[6],
        kms_key_id: params[7],
        processing_status: 'stored',
        processing_error: null,
        processed_at: now,
      });
      return { rowCount: 1, rows: [{ ...doc }] };
    }

    if (sql.startsWith('UPDATE practitioner_profiles SET application_code = $2')) {
      const p = db.profiles.find((x) => x.account_id === params[0]);
      Object.assign(p, {
        application_code: params[1],
        provisional_code: params[2],
        full_legal_name: params[3] || p.full_legal_name,
        public_alias: params[4] ?? p.public_alias,
        is_student_intern: params[5],
        category: params[6],
        custom_category: params[7],
        languages: params[8],
        focus_areas: params[9],
        therapeutic_approaches: params[10],
        consultation_mode: params[11],
        session_fee_inr: params[12],
        opt_in_talk_now: params[13],
        short_bio: params[14],
        payout_upi_encrypted: params[15],
        verification_stage: 'submitted',
        is_publicly_listed: false,
        submitted_at: now,
      });
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith("UPDATE practitioner_profiles SET is_publicly_listed = FALSE, availability_mode = 'offline'")) {
      const p = db.profiles.find((x) => x.account_id === params[0]);
      if (p) {
        p.is_publicly_listed = false;
        p.availability_mode = 'offline';
      }
      return { rowCount: p ? 1 : 0, rows: [] };
    }

    if (sql.startsWith('INSERT INTO practitioner_credentials')) {
      const record = {
        practitioner_id: params[0],
        statutory_group: params[1],
        highest_qualification: params[2],
        custom_qualification: params[3],
        university_name: params[4],
        qualifying_year: params[5],
        degree_mode: params[6],
        experience_years: params[7],
        license_number: params[8],
        state_medical_council: params[9],
        license_registered_year: params[10],
        license_valid_until_year: params[11],
        license_expires_on: params[12],
        supervisor_name: params[13],
        supervisor_credential: params[14],
        association_membership: params[15],
        has_indemnity_insurance: params[16],
        indemnity_policy_no: params[17],
        psv_status: 'pending',
        psv_checked_at: null,
      };
      const idx = db.credentials.findIndex((c) => c.practitioner_id === params[0]);
      if (idx >= 0) db.credentials[idx] = record;
      else db.credentials.push(record);
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith('INSERT INTO practitioner_addresses')) {
      const kind = sql.includes("'residential_kyc'") ? 'residential_kyc' : 'practice_clinic';
      const record = {
        practitioner_id: params[0],
        address_kind: kind,
        practice_setting: params[1],
        clinic_name: params[2],
        line1_encrypted: params[3],
        line2_encrypted: params[4],
        city: params[5],
        state: params[6],
        pincode: params[7],
        is_public: kind === 'practice_clinic' ? Boolean(params[8]) : false,
      };
      const idx = db.addresses.findIndex((a) => a.practitioner_id === params[0] && a.address_kind === kind);
      if (idx >= 0) db.addresses[idx] = record;
      else db.addresses.push(record);
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith("DELETE FROM practitioner_addresses WHERE practitioner_id = $1 AND address_kind = 'practice_clinic'")) {
      db.addresses = db.addresses.filter((a) => !(a.practitioner_id === params[0] && a.address_kind === 'practice_clinic'));
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith('INSERT INTO practitioner_consents')) {
      db.consents.push({
        id: crypto.randomUUID(),
        practitioner_id: params[0],
        consent_type: params[1],
        policy_version: params[2],
        accepted: true,
        ip_hash: params[3],
        user_agent: params[4],
        accepted_at: now,
      });
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith('INSERT INTO verification_reviews')) {
      db.reviews.push({
        id: crypto.randomUUID(),
        practitioner_id: params[0],
        decision: 'queued',
        internal_notes: params[1],
        applicant_feedback: null,
        created_at: now,
      });
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith('SELECT id, decision, applicant_feedback, created_at FROM verification_reviews WHERE practitioner_id = $1')) {
      const rows = db.reviews
        .filter((r) => r.practitioner_id === params[0])
        .map(({ id, decision, applicant_feedback, created_at }) => ({ id, decision, applicant_feedback, created_at }));
      return { rowCount: rows.length, rows };
    }

    if (sql === "UPDATE accounts SET status = 'provisional', last_login_at = now() WHERE id = $1") {
      const a = db.accounts.find((x) => x.id === params[0]);
      a.status = 'provisional';
      a.last_login_at = now;
      return { rowCount: 1, rows: [] };
    }

    if (sql === "UPDATE accounts SET status = 'deactivated' WHERE id = $1") {
      const a = db.accounts.find((x) => x.id === params[0]);
      a.status = 'deactivated';
      return { rowCount: 1, rows: [] };
    }

    if (sql === 'UPDATE accounts SET last_login_at = now() WHERE id = $1') {
      const a = db.accounts.find((x) => x.id === params[0]);
      a.last_login_at = now;
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith('INSERT INTO auth_sessions')) {
      db.sessions.push({
        id: crypto.randomUUID(),
        account_id: params[0],
        token_family_id: params[1],
        refresh_token_sha256: params[2],
        access_jti: params[3],
        ip_hash: params[4],
        user_agent: params[5],
        expires_at: params[6] instanceof Date ? params[6].toISOString() : params[6],
        revoked_at: null,
        revoke_reason: null,
      });
      return { rowCount: 1, rows: [] };
    }

    if (sql.includes('FROM auth_sessions s JOIN accounts a ON a.id = s.account_id')) {
      const s = db.sessions.find((x) => x.refresh_token_sha256 === params[0]);
      if (!s) return { rowCount: 0, rows: [] };
      const a = db.accounts.find((x) => x.id === s.account_id);
      const p = db.profiles.find((x) => x.account_id === a.id);
      return {
        rowCount: 1,
        rows: [
          {
            id: s.id,
            account_id: s.account_id,
            token_family_id: s.token_family_id,
            expires_at: s.expires_at,
            revoked_at: s.revoked_at,
            primary_role: a.primary_role,
            status: a.status,
            provisional_code: p?.provisional_code || null,
          },
        ],
      };
    }

    if (sql.startsWith("UPDATE auth_sessions SET revoked_at = COALESCE(revoked_at, now()), revoke_reason = 'reuse_detected'")) {
      for (const s of db.sessions) {
        if (s.token_family_id === params[0]) {
          s.revoked_at = s.revoked_at || now;
          s.revoke_reason = 'reuse_detected';
        }
      }
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith("UPDATE auth_sessions SET revoked_at = now(), revoke_reason = 'rotated' WHERE id = $1")) {
      const s = db.sessions.find((x) => x.id === params[0]);
      if (s) {
        s.revoked_at = now;
        s.revoke_reason = 'rotated';
      }
      return { rowCount: s ? 1 : 0, rows: [] };
    }

    if (sql.startsWith("UPDATE auth_sessions SET revoked_at = now(), revoke_reason = 'application_withdrawn'")) {
      for (const s of db.sessions) {
        if (s.account_id === params[0] && !s.revoked_at) {
          s.revoked_at = now;
          s.revoke_reason = 'application_withdrawn';
        }
      }
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith("UPDATE auth_sessions SET revoked_at = now(), revoke_reason = 'logout'")) {
      for (const s of db.sessions) {
        if (s.account_id === params[1] && (s.refresh_token_sha256 === params[0] || s.access_jti === params[0])) {
          s.revoked_at = now;
          s.revoke_reason = 'logout';
        }
      }
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith("UPDATE auth_sessions SET revoked_at = now(), revoke_reason = 'logout_all'")) {
      for (const s of db.sessions) {
        if (s.account_id === params[0] && !s.revoked_at) {
          s.revoked_at = now;
          s.revoke_reason = 'logout_all';
        }
      }
      return { rowCount: 1, rows: [] };
    }

    throw new Error(`Unhandled SQL in test fake pool: ${sql}`);
  }

  return {
    get state() {
      return state;
    },
    async query(sql, params) {
      return exec(state, sql, params);
    },
    async connect() {
      let txDb = null;
      return {
        async query(sql, params) {
          const clean = norm(sql);
          if (clean === 'BEGIN') {
            txDb = structuredClone(state);
            return { rowCount: 0, rows: [] };
          }
          if (clean === 'COMMIT') {
            if (txDb) state = txDb;
            txDb = null;
            return { rowCount: 0, rows: [] };
          }
          if (clean === 'ROLLBACK') {
            txDb = null;
            return { rowCount: 0, rows: [] };
          }
          return exec(txDb || state, sql, params);
        },
        release() {
          txDb = null;
        },
      };
    },
  };
}

function parseSetCookies(res) {
  const rawList = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  const pairs = {};
  for (const line of rawList) {
    const [nv] = line.split(';');
    const eq = nv.indexOf('=');
    if (eq > 0) pairs[nv.slice(0, eq).trim()] = nv.slice(eq + 1).trim();
  }
  return { rawList, pairs };
}

function makeCookieHeader(pairs) {
  return Object.entries(pairs)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

const VALID_PDF_BYTES = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n');
const VALID_PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

describe('Decoupled Professional Registration Backend (/api/v1/professionals)', () => {
  let tmpRoot;
  let kv;
  let pool;
  let storage;
  let server;
  let baseUrl;
  let testConfig;

  let draftA;
  let cookiesA;
  let csrfA;
  let licenseDocIdA;
  let temporaryLoginIdA;
  let tokensA;

  before(async () => {
    tmpRoot = await fsPromises.mkdtemp(path.join(os.tmpdir(), 'psycbridge-kyc-test-'));
    kv = createFakeKv();
    pool = createFakePgPool();
    storage = createLocalStorageProvider({ rootDir: tmpRoot });

    testConfig = {
      NODE_ENV: 'development',
      JWT_SECRET: 'test-jwt-secret-minimum-32-characters-long',
      JWT_EXPIRES_IN: '15m',
      ONBOARDING_TOKEN_EXPIRES_IN: '2h',
      OTP_HMAC_SECRET: 'test-otp-hmac-secret-minimum-32-chars',
      PII_ENCRYPTION_KEY: crypto.randomBytes(32).toString('hex'),
      COOKIE_SECURE: false,
      CORS_ALLOWED_ORIGINS: ['http://localhost:3000'],
      OTP_EXPIRATION: 600,
      OTP_MAX_ATTEMPTS: 5,
      OTP_MAX_SENDS_PER_HOUR: 10,
      OTP_RESEND_COOLDOWN_SEC: 30,
      OTP_DEV_ECHO: true,
      SMS_PROVIDER: '',
      EMAIL_USER: '',
      EMAIL_PASS: '',
      KYC_WORKER_MODE: 'inline',
      STORAGE_PROVIDER: 'local',
      KYC_STORAGE_DIR: tmpRoot,
      POLICY_VERSION: '2026-01',
    };

    const otpDelivery = createOtpDeliveryService(testConfig);
    const app = express();
    app.use(express.json({ limit: '64kb' }));
    app.use('/api/v1/professionals', createProfessionalsRouter({ config: testConfig, pool, kv, storage, otpDelivery }));

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}/api/v1/professionals`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (tmpRoot) {
      await fsPromises.rm(tmpRoot, { recursive: true, force: true });
    }
  });

  async function uploadDoc(token, docKind, filename, buffer, mimeType) {
    const form = new FormData();
    form.set('docKind', docKind);
    form.set('file', new Blob([buffer], { type: mimeType }), filename);
    const res = await fetch(`${baseUrl}/documents/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    return { status: res.status, body: await res.json() };
  }

  it('rejects Step 1 payload with missing or invalid fields and returns field-level map', async () => {
    const res = await fetch(`${baseUrl}/register/personal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'A',
        dob: '2015-05-01',
        gender: 'Unknown',
        state: 'Atlantis',
        city: '',
        email: 'bad-email',
        phone: '12345',
        linkedinOrProfileUrl: 'javascript:alert(1)',
      }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.ok(body.error.fields.fullName);
    assert.ok(body.error.fields.dob);
    assert.ok(body.error.fields.email);
    assert.ok(body.error.fields.phone);
    assert.ok(body.error.fields.linkedinOrProfileUrl);
  });

  it('saves Step 1 draft, issues onboarding token + HttpOnly & CSRF cookies, and previews practitioner folder', async () => {
    const res = await fetch(`${baseUrl}/register/personal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Dr. Maya Sen',
        dob: '1991-04-12',
        gender: 'Female',
        state: 'Karnataka',
        city: 'Bengaluru',
        email: 'maya.sen@example.com',
        phone: '9876543210',
        linkedinOrProfileUrl: 'https://linkedin.com/in/dr-maya-sen',
      }),
    });
    assert.equal(res.status, 201);
    const parsedCookies = parseSetCookies(res);
    assert.ok(parsedCookies.pairs.pb_pro_onboarding);
    assert.ok(parsedCookies.pairs.pb_csrf);
    const onboardingHeader = parsedCookies.rawList.find((c) => c.startsWith('pb_pro_onboarding='));
    assert.match(onboardingHeader, /HttpOnly/i);
    assert.match(onboardingHeader, /SameSite=Strict/i);

    const body = await res.json();
    assert.equal(body.success, true);
    draftA = body.data;
    cookiesA = {
      pb_pro_onboarding: parsedCookies.pairs.pb_pro_onboarding,
      pb_csrf: parsedCookies.pairs.pb_csrf,
    };
    csrfA = parsedCookies.pairs.pb_csrf;
    assert.match(draftA.folderPreview, /^dr-maya-sen_[0-9a-f]{8}$/);
  });

  it('enforces CSRF double-submit token on cookie-authenticated mutations', async () => {
    const res = await fetch(`${baseUrl}/otp/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: makeCookieHeader(cookiesA),
      },
      body: JSON.stringify({ channel: 'phone' }),
    });
    assert.equal(res.status, 403);
    const body = await res.json();
    assert.equal(body.error.code, 'CSRF_TOKEN_MISSING');
  });

  it('issues HMAC-hashed mobile OTP in dev_console mode, blocks brute force after 5 wrong guesses, then verifies fresh OTP', async () => {
    const send1 = await fetch(`${baseUrl}/otp/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: makeCookieHeader(cookiesA),
        'X-CSRF-Token': csrfA,
      },
      body: JSON.stringify({ channel: 'phone' }),
    });
    assert.equal(send1.status, 200);
    const send1Body = await send1.json();
    assert.equal(send1Body.data.deliveryMode, 'dev_console');
    assert.match(send1Body.data.devOtp, /^\d{6}$/);

    // Raw OTP must NEVER appear inside Redis/KV state
    assert.equal(kv.dumpRawValues().includes(send1Body.data.devOtp), false);

    // Resend cooldown enforced
    const cooldownRes = await fetch(`${baseUrl}/otp/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${draftA.onboardingToken}` },
      body: JSON.stringify({ channel: 'phone' }),
    });
    assert.equal(cooldownRes.status, 429);
    assert.equal((await cooldownRes.json()).error.code, 'OTP_COOLDOWN');

    // 4 wrong guesses return 401 with decremented attemptsRemaining; 5th burns OTP with 429
    const wrongOtp = send1Body.data.devOtp === '000000' ? '111111' : '000000';
    for (let i = 1; i <= 4; i++) {
      const bad = await fetch(`${baseUrl}/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${draftA.onboardingToken}` },
        body: JSON.stringify({ channel: 'phone', code: wrongOtp }),
      });
      assert.equal(bad.status, 401);
      assert.equal((await bad.json()).error.attemptsRemaining, 5 - i);
    }
    const fifth = await fetch(`${baseUrl}/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${draftA.onboardingToken}` },
      body: JSON.stringify({ channel: 'phone', code: wrongOtp }),
    });
    assert.equal(fifth.status, 429);
    assert.equal((await fifth.json()).error.code, 'OTP_MAX_ATTEMPTS');

    // Clear cooldown key to issue fresh OTP without sleeping
    kv.clearPrefix('pb:otp:cd:');
    const send2 = await fetch(`${baseUrl}/otp/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${draftA.onboardingToken}` },
      body: JSON.stringify({ channel: 'phone' }),
    });
    const freshOtp = (await send2.json()).data.devOtp;

    const ok = await fetch(`${baseUrl}/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${draftA.onboardingToken}` },
      body: JSON.stringify({ channel: 'phone', code: freshOtp }),
    });
    assert.equal(ok.status, 200);
    const okBody = await ok.json();
    assert.equal(okBody.data.verification.phoneVerified, true);
    assert.equal(okBody.data.verification.emailVerified, false); // Email OTP intentionally skipped to prove it is optional
  });

  it('fails closed in production when SMS/SMTP provider credentials are not configured', async () => {
    const prodOtp = createOtpDeliveryService({
      NODE_ENV: 'production',
      OTP_DEV_ECHO: true,
      SMS_PROVIDER: '',
      EMAIL_USER: '',
      EMAIL_PASS: '',
    });
    await assert.rejects(
      () => prodOtp.sendOtp({ channel: 'phone', target: '+919876543210', otp: '123456', purpose: 'register' }),
      (err) => err.statusCode === 503 && err.code === 'OTP_PROVIDER_NOT_CONFIGURED',
    );
    await assert.rejects(
      () => prodOtp.sendOtp({ channel: 'email', target: 'maya@example.com', otp: '123456', purpose: 'register' }),
      (err) => err.statusCode === 503 && err.code === 'OTP_PROVIDER_NOT_CONFIGURED',
    );
  });

  it('validates statutory license pre-check rules (RCI available, NMC requires State Medical Council)', async () => {
    const nmcMissingSmc = await fetch(`${baseUrl}/verify-license-precheck`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${draftA.onboardingToken}` },
      body: JSON.stringify({ category: 'Psychiatrist (MD / DNB / DPM)', licenseNo: 'KMC-55123' }),
    });
    assert.equal(nmcMissingSmc.status, 400);
    assert.ok((await nmcMissingSmc.json()).error.fields.stateMedicalCouncil);

    const rciOk = await fetch(`${baseUrl}/verify-license-precheck`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${draftA.onboardingToken}` },
      body: JSON.stringify({ category: 'Clinical Psychologist', licenseNo: 'A58921' }),
    });
    assert.equal(rciOk.status, 200);
    const body = await rciOk.json();
    assert.equal(body.data.statutoryGroup, 'RCI');
    assert.equal(body.data.available, true);
  });

  it('rejects spoofed PDF magic bytes and cleans up staged incoming file', async () => {
    const spoofed = await uploadDoc(
      draftA.onboardingToken,
      'govt_id',
      'fake.pdf',
      Buffer.from('<script>alert(1)</script>'),
      'application/pdf',
    );
    assert.equal(spoofed.status, 400);
    assert.equal(spoofed.body.error.code, 'INVALID_FILE_CONTENT');

    const rejectedRow = pool.state.documents.find((d) => d.processing_status === 'rejected_invalid_file');
    assert.ok(rejectedRow);
    const incomingFiles = await fsPromises.readdir(path.join(tmpRoot, 'incoming'));
    assert.equal(incomingFiles.length, 0);
  });

  it('renames & stores valid KYC documents inside the practitioner vault folder with SHA-256 and _manifest.json', async () => {
    const govt = await uploadDoc(draftA.onboardingToken, 'govt_id', 'aadhaar_masked.pdf', VALID_PDF_BYTES, 'application/pdf');
    assert.equal(govt.status, 201);
    const degree = await uploadDoc(draftA.onboardingToken, 'degree', 'mphil.pdf', VALID_PDF_BYTES, 'application/pdf');
    assert.equal(degree.status, 201);
    const lic = await uploadDoc(draftA.onboardingToken, 'license', 'rci_crr.pdf', VALID_PDF_BYTES, 'application/pdf');
    assert.equal(lic.status, 201);
    const sig = await uploadDoc(draftA.onboardingToken, 'signature', 'sign.png', VALID_PNG_BYTES, 'image/png');
    assert.equal(sig.status, 201);

    licenseDocIdA = lic.body.data.document.id;
    const addr = lic.body.data.document.storageAddress;
    assert.match(addr, /^vault\/dr-maya-sen_[0-9a-f]{8}\/dr-maya-sen_license_\d{4}_[0-9a-f]{8}\.pdf$/);
    assert.equal(lic.body.data.document.sha256Checksum.length, 64);

    const manifestPath = path.join(tmpRoot, 'vault', draftA.folderPreview, '_manifest.json');
    const manifest = JSON.parse(await fsPromises.readFile(manifestPath, 'utf8'));
    assert.deepEqual(Object.keys(manifest.documents).sort(), ['degree', 'govt_id', 'license', 'signature']);
  });

  it('rejects incomplete submit payloads and issues Temporary Login ID with encrypted PII on valid submit (even without email OTP)', async () => {
    const incomplete = await fetch(`${baseUrl}/register/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${draftA.onboardingToken}` },
      body: JSON.stringify({
        practice: { category: 'Clinical Psychologist', isStudent: false },
        addresses: {},
        compliance: {},
      }),
    });
    assert.equal(incomplete.status, 400);
    const incBody = await incomplete.json();
    assert.equal(incBody.error.code, 'INCOMPLETE_APPLICATION');
    assert.ok(incBody.error.fields['practice.licenseNo']);
    assert.ok(incBody.error.fields['compliance.acceptedGoodStandingNoSanctions']);

    const submit = await fetch(`${baseUrl}/register/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${draftA.onboardingToken}` },
      body: JSON.stringify({
        practice: {
          isStudent: false,
          category: 'Clinical Psychologist',
          qualification: 'M.Phil Clinical Psychology (RCI)',
          university: 'NIMHANS Bengaluru',
          qualifyingYear: 2019,
          degreeMode: 'regular',
          experienceYears: 6,
          licenseNo: 'A58921',
          licenseValidUntil: 2029,
          languages: ['English', 'Hindi'],
          focusAreas: ['Anxiety & Panic', 'Depression & Low Mood'],
          therapeuticApproaches: ['CBT', 'ACT'],
          modality: 'online_video',
          sessionFeeInr: 1500,
          shortBio: 'Licensed clinical psychologist focusing on anxiety and mood care.',
        },
        addresses: {
          practiceSetting: 'online_home',
          sameAsResidential: true,
          residentialAddress: {
            line1: 'Flat 402 Secret Palm Residency Indiranagar',
            line2: '100 Feet Road',
            city: 'Bengaluru',
            state: 'Karnataka',
            pincode: '560038',
          },
          payoutUpiOrBankNote: 'mayasenprivate@okicici',
        },
        compliance: {
          acceptedGoodStandingNoSanctions: true,
          acceptedIndianTelehealthAndDpdp: true,
        },
      }),
    });
    assert.equal(submit.status, 201);
    const body = await submit.json();
    assert.equal(body.data.status, 'PROVISIONAL_PENDING_AUDIT');
    assert.equal(body.data.emailVerified, false);
    assert.match(body.data.temporaryLoginId, /^PB-PROV-\d{6}$/);
    assert.match(body.data.applicationId, /^PB-APP-\d{4}-\d{6}$/);
    temporaryLoginIdA = body.data.temporaryLoginId;

    // Sensitive fields must be sealed with AES-256-GCM ("v1:...") in PostgreSQL rows, never plaintext
    const profileRow = pool.state.profiles.find((p) => p.account_id === draftA.draftId);
    assert.match(profileRow.payout_upi_encrypted, /^v1:/);
    assert.equal(profileRow.payout_upi_encrypted.includes('mayasenprivate'), false);

    const addrRow = pool.state.addresses.find((a) => a.practitioner_id === draftA.draftId && a.address_kind === 'residential_kyc');
    assert.match(addrRow.line1_encrypted, /^v1:/);
    assert.equal(addrRow.line1_encrypted.includes('Secret Palm Residency'), false);

    const summaryPath = path.join(tmpRoot, 'vault', draftA.folderPreview, 'application_summary.json');
    const summary = JSON.parse(await fsPromises.readFile(summaryPath, 'utf8'));
    assert.equal(summary.provisionalCode, temporaryLoginIdA);
    assert.equal(summary.documents.length, 4);
  });

  it('logs in with Temporary Login ID (PB-PROV-XXXXXX), returns masked PII from /me, rotates refresh tokens, and revokes family on replay', async () => {
    kv.clearPrefix('pb:otp:cd:');
    const sendLogin = await fetch(`${baseUrl}/login/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: temporaryLoginIdA }),
    });
    assert.equal(sendLogin.status, 200);
    const loginOtp = (await sendLogin.json()).data.devOtp;

    const verifyLogin = await fetch(`${baseUrl}/login/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: temporaryLoginIdA, code: loginOtp }),
    });
    assert.equal(verifyLogin.status, 200);
    const loginBody = await verifyLogin.json();
    assert.equal(loginBody.data.user.temporaryLoginId, temporaryLoginIdA);
    tokensA = loginBody.data.tokens;

    const meRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${tokensA.accessToken}` },
    });
    assert.equal(meRes.status, 200);
    const me = (await meRes.json()).data;
    assert.equal(me.temporaryLoginId, temporaryLoginIdA);
    assert.equal(me.contact.maskedPhone.includes('9876543210'), false);
    assert.equal(me.profile.maskedPayoutUpi.includes('mayasenprivate'), false);
    assert.equal(me.addresses.residential_kyc.line1.includes('Secret Palm Residency'), false);

    const statusRes = await fetch(`${baseUrl}/application/status`, {
      headers: { Authorization: `Bearer ${tokensA.accessToken}` },
    });
    assert.equal(statusRes.status, 200);
    assert.deepEqual((await statusRes.json()).data.missingRequiredDocs, []);

    // First refresh rotates cleanly
    const refresh1 = await fetch(`${baseUrl}/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: tokensA.refreshToken }),
    });
    assert.equal(refresh1.status, 200);
    const rotatedTokens = (await refresh1.json()).data.tokens;
    assert.notEqual(rotatedTokens.refreshToken, tokensA.refreshToken);

    // Replaying the already-rotated token revokes the entire session family
    const replay = await fetch(`${baseUrl}/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: tokensA.refreshToken }),
    });
    assert.equal(replay.status, 401);
    assert.equal((await replay.json()).error.code, 'SESSION_REVOKED');

    // Even the newer sibling token in that family is now rejected
    const siblingAfterReplay = await fetch(`${baseUrl}/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: rotatedTokens.refreshToken }),
    });
    assert.equal(siblingAfterReplay.status, 401);
    assert.equal((await siblingAfterReplay.json()).error.code, 'SESSION_REVOKED');
  });

  it('blocks cross-account document download with 404 (anti-IDOR) and blocks path traversal via safeJoin', async () => {
    const regB = await fetch(`${baseUrl}/register/personal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Dr. Rohan Mehta',
        dob: '1989-08-20',
        gender: 'Male',
        state: 'Maharashtra',
        city: 'Mumbai',
        email: 'rohan.mehta@example.com',
        phone: '9876543211',
      }),
    });
    assert.equal(regB.status, 201);
    const tokenB = (await regB.json()).data.onboardingToken;

    const idorAttempt = await fetch(`${baseUrl}/documents/${licenseDocIdA}/download`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal(idorAttempt.status, 404);
    assert.equal((await idorAttempt.json()).error.code, 'DOCUMENT_NOT_FOUND');

    // Owner download succeeds with nosniff + PDF signature
    const ownDownload = await fetch(`${baseUrl}/documents/${licenseDocIdA}/download`, {
      headers: { Authorization: `Bearer ${tokensA.accessToken}` },
    });
    assert.equal(ownDownload.status, 200);
    assert.equal(ownDownload.headers.get('x-content-type-options'), 'nosniff');
    const bytes = Buffer.from(await ownDownload.arrayBuffer());
    assert.equal(bytes.subarray(0, 5).toString('utf8'), '%PDF-');

    assert.throws(
      () => safeJoin(tmpRoot, '../outside-secret.txt'),
      (err) => err.code === 'PATH_TRAVERSAL_BLOCKED',
    );
  });

  it('supports DPDP withdrawal by removing the practitioner vault folder and deactivating the account', async () => {
    const folderPath = path.join(tmpRoot, 'vault', draftA.folderPreview);
    await fsPromises.access(folderPath);

    const del = await fetch(`${baseUrl}/application`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokensA.accessToken}` },
    });
    assert.equal(del.status, 200);
    assert.equal((await del.json()).data.filesRemoved, true);

    await assert.rejects(() => fsPromises.access(folderPath), { code: 'ENOENT' });

    const accRow = pool.state.accounts.find((a) => a.id === draftA.draftId);
    assert.equal(accRow.status, 'deactivated');

    // Revoked JWT access token is immediately rejected
    const afterWithdraw = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${tokensA.accessToken}` },
    });
    assert.equal(afterWithdraw.status, 401);
    assert.equal((await afterWithdraw.json()).error.code, 'TOKEN_REVOKED');
  });
});
