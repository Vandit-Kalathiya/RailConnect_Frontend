export function completedRefundTotal(refunds = []) {
  return refunds.reduce((total, refund) => {
    if (!['REFUND_COMPLETED', 'PROCESSED'].includes(refund.status)) return total;
    const amount = Number(refund.amount);
    return Number.isFinite(amount) && amount >= 0 ? total + amount : total;
  }, 0);
}
