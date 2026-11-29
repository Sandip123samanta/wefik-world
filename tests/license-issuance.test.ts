import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeUserFacingError } from '../src/lib/sanitize';

// Recreate shared license logic for node environment testing
const CHARSET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function generateLicenseKey(): string {
  const segment = (len = 4) => {
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    let result = '';
    for (let i = 0; i < len; i++) {
      result += CHARSET[bytes[i] % CHARSET.length];
    }
    return result;
  };
  return `WFK-${segment(4)}-${segment(4)}-${segment(4)}`;
}

class SafeLicenseError extends Error {
  public refId: string;
  constructor(message: string, refId: string) {
    super(message);
    this.name = 'SafeLicenseError';
    this.refId = refId;
  }
}

async function issueLicenseMock({
  mockDb,
  userId,
  productId,
  orderId = null,
  licenseType = 'single',
}: {
  mockDb: {
    licenses: any[];
    failInsert?: boolean;
    insertErrorMsg?: string;
    downloadsCount: Record<string, number>;
  };
  userId: string;
  productId: string;
  orderId?: string | null;
  licenseType?: 'single' | 'unlimited';
}) {
  const normType = licenseType === 'unlimited' ? 'unlimited' : 'single';
  const maxActivations = normType === 'unlimited' ? 9999 : 1;

  // 1. Free claim idempotency check
  if (!orderId) {
    const existing = mockDb.licenses.find(
      (l) => l.user_id === userId && l.product_id === productId && l.status === 'active'
    );
    if (existing) {
      return {
        success: true,
        licenseKey: existing.license_key,
        licenseId: existing.id,
        isExisting: true,
      };
    }
  }

  // 2. Generate key
  const licenseKey = generateLicenseKey();

  if (mockDb.failInsert) {
    const refId = `REF-${Date.now().toString(36).toUpperCase()}-TEST`;
    throw new SafeLicenseError(
      `Unable to issue license at this time. Please contact support with reference ${refId}`,
      refId
    );
  }

  // 3. Insert record setting both license_type and type
  const newRecord = {
    id: `lic_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    license_key: licenseKey,
    user_id: userId,
    product_id: productId,
    order_id: orderId,
    license_type: normType,
    type: normType, // Legacy column compatibility
    status: 'active',
    max_activations: maxActivations,
    activated_domains: [],
  };
  mockDb.licenses.push(newRecord);

  // 4. Increment downloads
  mockDb.downloadsCount[productId] = (mockDb.downloadsCount[productId] || 0) + 1;

  return {
    success: true,
    licenseKey,
    licenseId: newRecord.id,
    isExisting: false,
  };
}

test('License Service & Issuance Tests', async (t) => {
  await t.test('generates valid cryptographic license key format', () => {
    const key = generateLicenseKey();
    assert.match(key, /^WFK-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    // Disallowed confusing characters (0, O, 1, I, L)
    assert.doesNotMatch(key, /[01OIL]/);
  });

  await t.test('issues free license and sets both license_type and legacy type columns', async () => {
    const mockDb = { licenses: [], downloadsCount: {} };
    const res = await issueLicenseMock({
      mockDb,
      userId: 'user_1',
      productId: 'prod_free_1',
      orderId: null,
      licenseType: 'single',
    });

    assert.equal(res.success, true);
    assert.equal(res.isExisting, false);
    assert.equal(mockDb.licenses.length, 1);
    const saved = mockDb.licenses[0];
    assert.equal(saved.license_type, 'single');
    assert.equal(saved.type, 'single');
    assert.equal(saved.max_activations, 1);
    assert.equal(saved.order_id, null);
    assert.equal(mockDb.downloadsCount['prod_free_1'], 1);
  });

  await t.test('idempotently returns existing license on repeated free claim without duplicating row', async () => {
    const mockDb = { licenses: [], downloadsCount: {} };
    const first = await issueLicenseMock({
      mockDb,
      userId: 'user_1',
      productId: 'prod_free_1',
      orderId: null,
      licenseType: 'single',
    });

    const second = await issueLicenseMock({
      mockDb,
      userId: 'user_1',
      productId: 'prod_free_1',
      orderId: null,
      licenseType: 'single',
    });

    assert.equal(second.isExisting, true);
    assert.equal(second.licenseKey, first.licenseKey);
    assert.equal(mockDb.licenses.length, 1);
  });

  await t.test('different users claim separate licenses for same product', async () => {
    const mockDb = { licenses: [], downloadsCount: {} };
    const user1 = await issueLicenseMock({
      mockDb,
      userId: 'user_1',
      productId: 'prod_free_1',
    });
    const user2 = await issueLicenseMock({
      mockDb,
      userId: 'user_2',
      productId: 'prod_free_1',
    });

    assert.equal(mockDb.licenses.length, 2);
    assert.notEqual(user1.licenseKey, user2.licenseKey);
  });

  await t.test('paid order license issuance handles unlimited license', async () => {
    const mockDb = { licenses: [], downloadsCount: {} };
    const res = await issueLicenseMock({
      mockDb,
      userId: 'user_paid',
      productId: 'prod_paid_1',
      orderId: 'order_123',
      licenseType: 'unlimited',
    });

    assert.equal(res.success, true);
    assert.equal(res.isExisting, false);
    const saved = mockDb.licenses[0];
    assert.equal(saved.license_type, 'unlimited');
    assert.equal(saved.type, 'unlimited');
    assert.equal(saved.max_activations, 9999);
    assert.equal(saved.order_id, 'order_123');
  });

  await t.test('database insert failure throws safe sanitized error with tracking refId', async () => {
    const mockDb = {
      licenses: [],
      downloadsCount: {},
      failInsert: true,
      insertErrorMsg: 'null value in column "type" of relation "licenses" violates not-null constraint',
    };

    await assert.rejects(
      async () => {
        await issueLicenseMock({
          mockDb,
          userId: 'user_fail',
          productId: 'prod_1',
        });
      },
      (err: any) => {
        assert.equal(err.name, 'SafeLicenseError');
        assert.match(err.message, /Unable to issue license at this time/);
        assert.doesNotMatch(err.message, /violates not-null constraint/);
        assert.ok(err.refId.startsWith('REF-'));
        return true;
      }
    );
  });

  await t.test('sanitizeUserFacingError catches database error leak patterns', () => {
    const leak1 = 'ERROR: 23502: null value in column "type" of relation "licenses" violates not-null constraint';
    const sanitized1 = sanitizeUserFacingError(leak1);
    assert.equal(sanitized1, 'We were unable to complete your request. Please try again shortly or contact support.');

    const normalErr = 'Product not found or unavailable';
    const sanitizedNormal = sanitizeUserFacingError(normalErr);
    assert.equal(sanitizedNormal, normalErr);
  });
});
