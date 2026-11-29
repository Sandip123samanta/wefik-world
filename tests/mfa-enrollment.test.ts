import test from 'node:test';
import assert from 'node:assert/strict';

interface MockFactor {
  id: string;
  factor_type: string;
  status: 'verified' | 'unverified';
  friendly_name?: string;
}

class MockSupabaseAuthMfa {
  public factors: MockFactor[] = [];
  public unenrollCalls: string[] = [];
  public enrollCalls: any[] = [];
  public failFirstEnroll = false;

  async listFactors() {
    return {
      data: {
        totp: [...this.factors.filter((f) => f.factor_type === 'totp')],
        all: [...this.factors],
      },
      error: null,
    };
  }

  async enroll({ factorType, friendlyName }: { factorType: string; friendlyName: string }) {
    this.enrollCalls.push({ factorType, friendlyName });

    // Check if an unverified factor already exists with same or conflicting state
    const existingUnverified = this.factors.find(
      (f) => f.factor_type === factorType && f.status === 'unverified'
    );
    if (existingUnverified || this.failFirstEnroll) {
      if (this.failFirstEnroll) {
        this.failFirstEnroll = false;
      }
      return {
        data: null,
        error: new Error('Factor already exists or unverified conflict'),
      };
    }

    const newFactor: MockFactor = {
      id: `factor_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      factor_type: factorType,
      status: 'unverified',
      friendly_name: friendlyName,
    };
    this.factors.push(newFactor);

    return {
      data: {
        id: newFactor.id,
        totp: {
          qr_code: '<svg>mock-qr</svg>',
          secret: 'JBSWY3DPEHPK3PXP',
        },
      },
      error: null,
    };
  }

  async unenroll({ factorId }: { factorId: string }) {
    this.unenrollCalls.push(factorId);
    this.factors = this.factors.filter((f) => f.id !== factorId);
    return { data: { id: factorId }, error: null };
  }

  async challenge({ factorId }: { factorId: string }) {
    return { data: { id: `challenge_${factorId}` }, error: null };
  }

  async verify({ factorId, code }: { factorId: string; code: string }) {
    if (code === '123456') {
      const factor = this.factors.find((f) => f.id === factorId);
      if (factor) factor.status = 'verified';
      return { data: { user: { id: 'user_1' } }, error: null };
    }
    return { data: null, error: new Error('Invalid code') };
  }
}

// MFA Flow Helper mirroring settings-view.tsx
async function startEnrollmentFlow(mfaClient: MockSupabaseAuthMfa) {
  // Step 1: Clean up any stale unverified TOTP factors
  const { data: factorList } = await mfaClient.listFactors();
  const unverified = factorList?.totp?.filter((f) => f.status === 'unverified') || [];
  for (const f of unverified) {
    await mfaClient.unenroll({ factorId: f.id });
  }

  // Step 2: Enroll
  const suffix = Date.now().toString(36).slice(-4).toUpperCase();
  let res = await mfaClient.enroll({
    factorType: 'totp',
    friendlyName: `Wefik Authenticator (${suffix})`,
  });

  // Step 3: Retry if collision
  if (res.error) {
    const { data: retryList } = await mfaClient.listFactors();
    for (const f of retryList?.totp || []) {
      if (f.status === 'unverified') {
        await mfaClient.unenroll({ factorId: f.id });
      }
    }
    res = await mfaClient.enroll({
      factorType: 'totp',
      friendlyName: `Wefik Authenticator ${Date.now()}`,
    });
  }

  if (res.error || !res.data) throw res.error;
  return res.data;
}

async function cancelEnrollmentFlow(
  mfaClient: MockSupabaseAuthMfa,
  pendingFactorId: string | null,
  hasVerifiedMfa: boolean
) {
  if (pendingFactorId && !hasVerifiedMfa) {
    await mfaClient.unenroll({ factorId: pendingFactorId });
  }
}

test('MFA Stale Factor Cleanup & Enrollment Tests', async (t) => {
  await t.test('detects verified vs unverified factors correctly', async () => {
    const client = new MockSupabaseAuthMfa();
    client.factors.push({
      id: 'stale_1',
      factor_type: 'totp',
      status: 'unverified',
      friendly_name: 'Stale Factor',
    });

    const { data } = await client.listFactors();
    const hasVerified = Boolean(data?.totp?.some((f) => f.status === 'verified'));
    assert.equal(hasVerified, false, 'Unverified factor must NOT mark MFA as enabled');

    client.factors.push({
      id: 'verified_1',
      factor_type: 'totp',
      status: 'verified',
      friendly_name: 'Verified Factor',
    });

    const { data: updatedData } = await client.listFactors();
    const hasVerifiedAfter = Boolean(updatedData?.totp?.some((f) => f.status === 'verified'));
    assert.equal(hasVerifiedAfter, true, 'Verified factor marks MFA as enabled');
  });

  await t.test('automatically cleans up stale unverified factor before enrollment', async () => {
    const client = new MockSupabaseAuthMfa();
    // Simulate leftover factor from abandoned previous setup
    client.factors.push({
      id: 'stale_abandoned',
      factor_type: 'totp',
      status: 'unverified',
      friendly_name: 'Wefik World Authenticator',
    });

    // Starting enrollment should succeed without "Factor already exists"
    const enrolled = await startEnrollmentFlow(client);
    assert.ok(enrolled.id);
    assert.ok(client.unenrollCalls.includes('stale_abandoned'), 'Must have unenrolled stale factor');
    assert.equal(client.factors.length, 1);
    assert.equal(client.factors[0].id, enrolled.id);
  });

  await t.test('cancel flow cleanly removes unverified pending factor', async () => {
    const client = new MockSupabaseAuthMfa();
    const enrolled = await startEnrollmentFlow(client);
    assert.equal(client.factors.length, 1);

    // User clicks Cancel Setup
    await cancelEnrollmentFlow(client, enrolled.id, false);
    assert.equal(client.factors.length, 0, 'Cancelled setup must remove factor so no stale state remains');
    assert.ok(client.unenrollCalls.includes(enrolled.id));
  });

  await t.test('verification activates unverified factor to verified', async () => {
    const client = new MockSupabaseAuthMfa();
    const enrolled = await startEnrollmentFlow(client);

    // Verify with valid code
    const res = await client.verify({ factorId: enrolled.id, code: '123456' });
    assert.equal(res.error, null);
    assert.equal(client.factors[0].status, 'verified');
  });

  await t.test('retry defense recovers if first enroll attempt fails', async () => {
    const client = new MockSupabaseAuthMfa();
    client.failFirstEnroll = true;

    const enrolled = await startEnrollmentFlow(client);
    assert.ok(enrolled.id);
    assert.equal(client.enrollCalls.length, 2, 'Should have retried with alternate unique name');
  });
});
