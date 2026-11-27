export interface LeaveBalanceInput {
  allocated: number;
  carryForward: number;
  used: number;
  pending: number;
  adjusted: number;
}

export function calculateLeaveBalance(
  balance: LeaveBalanceInput,
) {
  const total =
    balance.allocated +
    balance.carryForward +
    balance.adjusted;

  const available =
    total - balance.used - balance.pending;

  return {
    total,
    used: balance.used,
    pending: balance.pending,
    available: Math.max(0, available),
  };
}