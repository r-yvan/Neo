import type { Tone } from '@/components/ui/display';
import type { BookingStatus, DisputeStatus, PaymentStatus, ReportStatus, TransactionType, WithdrawalStatus } from './types';

export const BOOKING_STATUS: Record<BookingStatus, { label: string; tone: Tone; hint: string }> = {
  PENDING: { label: 'Pending', tone: 'warning', hint: 'Waiting for the owner to accept or decline.' },
  ACCEPTED: { label: 'Accepted', tone: 'accent', hint: 'Accepted. Payment unlocks the handover.' },
  ONGOING: { label: 'In progress', tone: 'accent', hint: 'The equipment is out with the renter.' },
  COMPLETED: { label: 'Completed', tone: 'success', hint: 'Returned and wrapped up.' },
  REJECTED: { label: 'Declined', tone: 'neutral', hint: 'The owner declined this request.' },
  CANCELLED: { label: 'Cancelled', tone: 'neutral', hint: 'This booking was cancelled.' },
  DISPUTED: { label: 'In dispute', tone: 'danger', hint: 'A dispute is open and RentIt is reviewing it.' },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: Tone }> = {
  PENDING: { label: 'Unpaid', tone: 'warning' },
  PAID: { label: 'Paid', tone: 'success' },
  REFUNDED: { label: 'Refunded', tone: 'neutral' },
  FAILED: { label: 'Failed', tone: 'danger' },
};

export const TX_TYPE: Record<TransactionType, { label: string; incoming: boolean }> = {
  RENTAL: { label: 'Rental payment', incoming: false },
  PAYOUT: { label: 'Payout', incoming: true },
  COMMISSION: { label: 'RentIt commission', incoming: false },
  BOOST: { label: 'Listing boost', incoming: false },
  WITHDRAWAL: { label: 'Withdrawal', incoming: false },
  REFUND: { label: 'Refund', incoming: true },
};

export const DISPUTE_STATUS: Record<DisputeStatus, { label: string; tone: Tone }> = {
  OPEN: { label: 'Open', tone: 'danger' },
  IN_REVIEW: { label: 'In review', tone: 'warning' },
  RESOLVED: { label: 'Resolved', tone: 'success' },
  CLOSED: { label: 'Closed', tone: 'neutral' },
};

export const REPORT_STATUS: Record<ReportStatus, { label: string; tone: Tone }> = {
  OPEN: { label: 'Open', tone: 'warning' },
  RESOLVED: { label: 'Resolved', tone: 'success' },
  DISMISSED: { label: 'Dismissed', tone: 'neutral' },
};

export const WITHDRAWAL_STATUS: Record<WithdrawalStatus, { label: string; tone: Tone }> = {
  PENDING: { label: 'Pending', tone: 'warning' },
  APPROVED: { label: 'Approved', tone: 'accent' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  COMPLETED: { label: 'Paid out', tone: 'success' },
};
