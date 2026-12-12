export interface StoreTokenRequest {
  token: string;
}

export type Category = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  category: {
    id: number;
    name: string;
    icon: string | null;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
  };
};

export interface BlogsData {
  id: number;
  title: string;
  description: string;
  previewImage: string;
  content: string;
  isPublished: boolean;
  type: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  categories: Category[];
}

export interface BlogsResponse {
  data: BlogsData[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BlogDetailsData {
  id: number;
  title: string;
  description: string;
  previewImage: string;
  content: string;
  isPublished: boolean;
  type: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  categories: Category[];
  nextId: number;
  previousId: number;
}

type InstructorProfile = {
  id: number;
  linkedInUrl: string;
  about: string;
  description: string;
  profilePictureUrl: string;
  expertise: string;
  title: string;
};

export interface Instructor {
  id: number;
  fname: string;
  lname: string;
  email: string;
  isActive: boolean;
  instructorProfile: InstructorProfile;
}

type Tag = {
  id: number;
  name: string;
};

export interface CourseData {
  id: number;
  thumbnail: string;
  title: string;
  description: string;
  instructor: Omit<Instructor, 'email' | 'isActive' | 'instructorProfile'>;
  categories: Category[];
  tags: Tag[];
  isBookmark: boolean;
  /** Landscape card image: the first lesson's thumbnail, else the course image. */
  coverUrl?: string;
  preview: {
    lessonCount: number;
    durationInMinutes: number;
    /** Exact total length of all lessons. */
    durationInSeconds?: number;
  };
  percentageCompletion: number;
  totalVideos: number;
  createdAt?: string;
}
export type SalePrice = {
  currency: 'NGN' | 'USD';
  amount: number;
  regularAmount: number;
  earlyBird: boolean;
  earlyBirdEndsAt: string | null;
};
export type CourseSale = { prices: SalePrice[]; defaultCurrency: 'NGN' | 'USD' | null; owned: boolean };

export interface CourseDetailsData extends Omit<CourseData, 'categories'> {
  videos: {
    id: number;
    title: string;
    position: number;
    durationInSeconds: number;
    isTrailer: boolean;
    isPublic: boolean;
    bunnyVideoId?: string;
    thumbnailUrl: string;
    description?: string | null;
    /** Signed Bunny player link; only sent when this person may watch the lesson. */
    embedUrl?: string;
    percentageCompleted?: number;
  }[];
  percentageCompleted?: number;
  myReview?: { id: number; rating: number; comment: string } | null;
  reviewCount?: number;
  canReview?: boolean;
  avgRatings?: number | null;
  /** Whether this person may watch every lesson. */
  canWatch?: boolean;
  /** Set for courses sold on their own. */
  sale?: CourseSale | null;
  /** Marketplace courses (create.upbreedlearn.com): who made it. */
  creator?: { displayName: string; slug: string; avatarUrl: string | null; bio: string | null } | null;
  channel?: 'CURATED' | 'MARKET';
  categories: Omit<
    Category['category'][],
    'createdAt' | 'updatedAt' | 'deletedAt'
  >;
}

type Role = {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  role: {
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
  };
};

export interface UserProfileType {
  id: string;
  fname: string;
  lname: string;
  phone: string;
  email: string;
  isActive: boolean;
  googleId: string | null;
  avatarUrl: string | null;
  authProvider: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  userProfile: {
    country: string | null;
    state: string | null;
    websiteLink: string | null;
    instagramLink: string | null;
    tiktokLink: string | null;
    xLink: string | null;
    linkedinLink: string | null;
  } | null;
  instructorProfile: InstructorProfile;
  role: Role[];
}

export interface PlanPrice {
  id: number;
  /** 2-letter country code, or DEFAULT */
  region: string;
  currency: string;
  amount: number;
  provider: 'PAYSTACK' | 'STRIPE';
}

export interface Subscription {
  id: number;
  /** Price for the visitor's country (or the default price). */
  price?: PlanPrice | null;
  /** Prices the visitor may choose from: their country's and the default. */
  prices?: PlanPrice[];
  /** The visitor's price for each billing cycle (full amount charged for that period). */
  /** Premium: watch offline. */
  offline?: boolean;
  periods?: Partial<Record<'monthly' | 'biannually' | 'annually', (PlanPrice & { months: number; perMonth: number }) | null>>;
  name: string;
  period: string;
  paystackPlanCode: string | null;
  stripeProductId: string | null;
  stripePriceId: string | null;
  noDevices: number;
  amountUsd: string;
  amountNaira: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CurrentSubscription {
  id: number;
  status: string;
  expiresAt: string;
  createdAt: string;
  amountUsd: string;
  amountNaira: string;
  plan: {
    id: number;
    name: string;
    period: string;
    noDevices: number;
    amountUsd: string;
    amountNaira: string;
  };
}
