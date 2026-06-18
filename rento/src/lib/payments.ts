import "server-only";

// Payment provider interface — wraps mobile money (D-Money / Wave). Until those
// publish a public API for Djibouti, payouts are recorded manually in the admin
// dashboard. When an integration is signed, replace ManualPaymentProvider with
// a real DMoneyProvider/WaveProvider — same interface.

export type PayoutRequest = {
  amountDjf: number;
  recipientPhone: string;     // E.164: +253...
  recipientName: string;
  reference: string;          // deal id
  channel?: "d-money" | "wave";
};

export type PayoutStatus = "pending" | "sent" | "delivered" | "failed";

export type PayoutRecord = {
  id: string;
  status: PayoutStatus;
  initiatedAt: string;
  completedAt?: string;
  providerRef?: string;
  errorMessage?: string;
};

export interface PaymentProvider {
  initiatePayout(req: PayoutRequest): Promise<PayoutRecord>;
  getStatus(payoutId: string): Promise<PayoutRecord>;
}

// MVP implementation: every payout starts as "pending" and is moved to "sent"
// manually by an admin once the off-platform transfer is confirmed.
class ManualPaymentProvider implements PaymentProvider {
  async initiatePayout(req: PayoutRequest): Promise<PayoutRecord> {
    const id = crypto.randomUUID();
    console.log(
      `[payments:manual] queued payout id=${id} amount=${req.amountDjf} DJF to=${req.recipientName} (${req.recipientPhone}) ref=${req.reference}`,
    );
    // Phase 1 will persist this to a `payouts` table; admin marks as paid.
    return {
      id,
      status: "pending",
      initiatedAt: new Date().toISOString(),
    };
  }

  async getStatus(payoutId: string): Promise<PayoutRecord> {
    return { id: payoutId, status: "pending", initiatedAt: new Date().toISOString() };
  }
}

let _provider: PaymentProvider | null = null;

export function getPaymentProvider(): PaymentProvider {
  if (_provider) return _provider;
  _provider = new ManualPaymentProvider();
  return _provider;
}

// Commission helpers — the only place a payout amount should ever be computed
// from a deal. Single source of truth.
export type CommissionInput = {
  finalRent: number;             // DJF (first month for Homes, per booking for Stays)
  service: "homes" | "stays";
  brokerId?: string | null;      // null = sourced directly from owner; no broker share
};

const COMMISSION_PCT: Record<CommissionInput["service"], number> = {
  homes: 0.15,                   // 10–20% range; 15% is the default
  stays: 0.175,                  // 15–20% range; 17.5% is the default
};

const DEFAULT_BROKER_SHARE_PCT = 0.55;  // 50–60%; 55% is the default

export function computeCommission(input: CommissionInput) {
  const pct = COMMISSION_PCT[input.service];
  const total = Math.round(input.finalRent * pct);
  const brokerShare = input.brokerId ? Math.round(total * DEFAULT_BROKER_SHARE_PCT) : 0;
  const rentoShare = total - brokerShare;
  return { totalCommission: total, brokerShare, rentoShare, commissionPct: pct, brokerSharePct: input.brokerId ? DEFAULT_BROKER_SHARE_PCT : 0 };
}
