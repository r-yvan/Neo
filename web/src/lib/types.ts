/**
 * Shapes of the JSON the RentIt API (NestJS + Prisma) returns.
 * Prisma `Decimal` columns arrive as strings, so money fields are typed
 * `Money` and always read through `num()` from `format.ts`.
 */

export type Money = string | number;
export type Role = 'RENTER' | 'OWNER' | 'ADMIN';

export type CategoryCode =
  | 'CHAIRS'
  | 'TABLES'
  | 'TENTS'
  | 'SPEAKERS'
  | 'LIGHTS'
  | 'COOLERS'
  | 'GENERATORS'
  | 'DECORATIONS'
  | 'OTHER';

export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'ONGOING'
  | 'COMPLETED'
  | 'DISPUTED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED' | 'FAILED';
export type TransactionType = 'COMMISSION' | 'PAYOUT' | 'BOOST' | 'RENTAL' | 'WITHDRAWAL' | 'REFUND';
export type NotificationType = 'BOOKING' | 'PAYMENT' | 'CHAT' | 'REVIEW' | 'SYSTEM' | 'DISPUTE';
export type ReportStatus = 'OPEN' | 'RESOLVED' | 'DISMISSED';
export type DisputeStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'CLOSED';
export type WithdrawalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
export type Provider = 'MOMO' | 'AIRTEL';

export interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

export interface User {
  id: string;
  phone: string;
  fullName: string;
  email?: string | null;
  nationalId?: string | null;
  roles: Role[];
  isVerified: boolean;
  isBanned?: boolean;
  profileImage?: string | null;
  averageRating: number;
  totalReviews: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface UserRef {
  id: string;
  fullName: string;
  profileImage?: string | null;
  phone?: string | null;
  averageRating?: number;
  totalReviews?: number;
  isVerified?: boolean;
}

export interface PublicProfile {
  id: string;
  fullName: string;
  profileImage?: string | null;
  averageRating: number;
  totalReviews: number;
  roles: Role[];
  createdAt?: string;
}

export interface AvailabilityDay {
  id: string;
  date: string;
  isAvailable: boolean;
}

export interface Equipment {
  id: string;
  ownerId: string;
  title: string;
  description?: string | null;
  category: CategoryCode;
  quantity: number;
  pricePerDay: Money;
  depositAmount?: Money | null;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  images: string[];
  isAvailable: boolean;
  isApproved: boolean;
  isBoosted: boolean;
  boostedUntil?: string | null;
  averageRating: number;
  totalReviews: number;
  owner?: UserRef & { phone?: string | null };
  availability?: AvailabilityDay[];
  createdAt?: string;
}

export interface BookingEquipment {
  id: string;
  title: string;
  category: CategoryCode;
  images: string[];
  location: string;
  pricePerDay: Money;
}

export interface Booking {
  id: string;
  equipmentId: string;
  renterId: string;
  ownerId: string;
  startDate: string;
  endDate: string;
  quantity: number;
  totalPrice: Money;
  commissionAmount: Money;
  depositAmount: Money;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt?: string;
  equipment?: BookingEquipment;
  renter?: UserRef;
  owner?: UserRef;
  dispute?: { id: string; status: DisputeStatus; openedById: string; createdAt: string } | null;
}

export interface TimelineEntry {
  id: string;
  status: BookingStatus;
  note?: string | null;
  createdAt: string;
  actor?: UserRef | null;
}

export interface PaymentIntent {
  paymentRef: string;
  transactionId: string;
  amount: number;
  provider: Provider;
  message: string;
}

export interface Transaction {
  id: string;
  bookingId?: string | null;
  userId: string;
  amount: Money;
  type: TransactionType;
  provider?: string | null;
  providerRef?: string | null;
  status: PaymentStatus;
  metadata?: { equipmentTitle?: string } & Record<string, unknown>;
  createdAt: string;
  user?: UserRef;
  booking?: {
    id: string;
    status?: BookingStatus;
    equipment?: { id: string; title: string };
    startDate?: string;
    endDate?: string;
  } | null;
}

export interface EarningsBreakdown {
  totalEarnings: number;
  byMonth: Record<string, number>;
  payouts: Array<{
    id: string;
    amount: Money;
    createdAt: string;
    booking?: { id: string; equipment?: { id: string; title: string } } | null;
  }>;
}

export interface Withdrawal {
  id: string;
  amount: Money;
  phone: string;
  provider: string;
  status: WithdrawalStatus;
  note?: string | null;
  createdAt: string;
}

export interface Review {
  id: string;
  bookingId?: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  fromUser?: UserRef;
  toUser?: UserRef;
  equipmentId?: string | null;
  equipment?: { id: string; title: string; images?: string[] } | null;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  bookingId?: string | null;
  createdAt: string;
  sender?: UserRef;
  receiver?: UserRef;
}

export interface Conversation {
  user: UserRef;
  lastMessage: {
    id: string;
    content: string;
    createdAt: string;
    senderId: string;
    isRead: boolean;
    bookingId?: string | null;
  };
  unreadCount: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: NotificationType;
  isRead: boolean;
  data?: Record<string, unknown> | null;
  createdAt: string;
}

export interface NotificationSettings {
  bookingAlerts: boolean;
  paymentAlerts: boolean;
  chatAlerts: boolean;
  marketingAlerts: boolean;
}

export interface Favorite {
  id: string;
  equipment: Equipment;
  createdAt: string;
}

export interface Report {
  id: string;
  targetType: 'USER' | 'EQUIPMENT' | 'REVIEW' | 'MESSAGE';
  targetId: string;
  reason: string;
  details?: string | null;
  status: ReportStatus;
  createdAt: string;
  reporter?: UserRef;
}

export interface Dispute {
  id: string;
  bookingId: string;
  openedById: string;
  reason: string;
  response?: string | null;
  status: DisputeStatus;
  resolution?: string | null;
  createdAt: string;
  updatedAt?: string;
  openedBy?: UserRef;
  booking?: {
    id: string;
    renter?: UserRef;
    owner?: UserRef;
    equipment?: { id: string; title: string };
  };
}

export interface AdminStats {
  totalUsers: number;
  totalEquipment: number;
  totalBookings: number;
  pendingBookings: number;
  completedBookings: number;
  totalRevenue: number;
  openReports: number;
  openDisputes: number;
}

export interface AdminAnalytics {
  period: string;
  newUsers: number;
  newBookings: number;
  revenueLastMonth: number;
  topEquipment: Array<{
    id: string;
    title: string;
    category: CategoryCode;
    totalReviews: number;
    averageRating: number;
  }>;
}

export interface MapListing {
  id: string;
  title: string;
  image?: string | null;
  category: CategoryCode;
  pricePerDay: Money;
}

export interface MapLender {
  id: string;
  pinId?: string;
  fullName: string;
  profileImage?: string | null;
  averageRating: number;
  totalReviews: number;
  isVerified: boolean;
  latitude: number;
  longitude: number;
  distanceKm: number;
  locationLabel?: string | null;
  listingCount: number;
  categories: CategoryCode[];
  minPricePerDay: Money;
  listings: MapListing[];
}

export interface MapBorrower {
  id: string;
  fullName: string;
  profileImage?: string | null;
  averageRating: number;
  totalReviews: number;
  isVerified: boolean;
  latitude: number;
  longitude: number;
  distanceKm: number;
  locationLabel?: string | null;
  note?: string | null;
  activeAt?: string | null;
}

export interface MapNearby {
  center: { latitude: number; longitude: number };
  radiusKm: number;
  lenders: MapLender[];
  borrowers: MapBorrower[];
}

export interface MapPresence {
  latitude?: number | null;
  longitude?: number | null;
  locationLabel?: string | null;
  showOnMap: boolean;
  mapNote?: string | null;
  locationUpdatedAt?: string | null;
}

export interface PlatformConfig {
  appName: string;
  currency: string;
  commissionRate: number;
  boostPricingTiers: Array<{ durationDays: number; price: number; label: string }>;
  paymentMethods: Array<{ id: string; name: string; icon: string }>;
  support: { phone?: string; whatsapp?: string; email?: string };
}

export interface RwandaLocation {
  province: string;
  districts: string[];
}

export interface OtpDispatch {
  message: string;
  expiresInMinutes: number;
  devOtp?: string;
}

export interface AuthSession {
  user: User;
  accessToken: string;
  refreshToken: string;
  message?: string;
}
