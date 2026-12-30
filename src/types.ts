export type Locale = 'ar' | 'fr' | 'en';
export type Currency = 'DZD' | 'EUR' | 'USD';
export type SearchTab = 'flights' | 'hotels' | 'packages' | 'visa' | 'umrah';
export type TripType = 'roundtrip' | 'oneway' | 'multicity';
export type CabinClass = 'economy' | 'business';
export type RoomOccupancy = 'quad' | 'triple' | 'double' | 'single';

export interface City {
  code: string;
  nameAr: string;
  nameFr: string;
  nameEn: string;
  countryAr: string;
  countryFr: string;
  countryEn: string;
  airportAr: string;
}

export interface MultiCitySegment {
  id: string;
  from: string;
  to: string;
  date: string;
}

export interface FlightSearchParams {
  tripType: TripType;
  from: string;
  to: string;
  departDate: string;
  returnDate: string;
  segments: MultiCitySegment[];
  adults: number;
  children: number;
  infants: number;
  cabin: CabinClass;
}

export interface FlightOffer {
  id: string;
  airlineAr: string;
  airlineCode: string;
  flightNumber: string;
  fromCode: string;
  fromCityAr: string;
  toCode: string;
  toCityAr: string;
  departTime: string;
  arriveTime: string;
  durationMinutes: number;
  durationLabelAr: string;
  stops: number;
  stopCityAr?: string;
  priceDzd: number;
  businessPriceDzd: number;
  baggageAr: string;
  refundable: boolean;
  seatsLeft: number;
}

export interface HotelRoomOption {
  id: string;
  nameAr: string;
  bedsAr: string;
  sizeSqm: number;
  pricePerNightDzd: number;
  mealPlanAr: string;
}

export interface HotelItem {
  id: string;
  nameAr: string;
  cityAr: string;
  districtAr: string;
  countryAr: string;
  stars: number;
  rating: number;
  reviewsCount: number;
  pricePerNightDzd: number;
  freeCancellation: boolean;
  breakfastIncluded: boolean;
  amenitiesAr: string[];
  image: string;
  descriptionAr: string;
  rooms: HotelRoomOption[];
}

export interface ItineraryDay {
  day: number;
  titleAr: string;
  descriptionAr: string;
}

export interface TourPackage {
  id: string;
  titleAr: string;
  destinationAr: string;
  countryAr: string;
  durationAr: string;
  departureDate: string;
  returnDate: string;
  priceDzd: number;
  originalPriceDzd?: number;
  remainingSeats: number;
  totalSeats: number;
  includedAr: string[];
  image: string;
  hotelSummaryAr: string;
  airlineAr: string;
  itinerary: ItineraryDay[];
}

export interface VisaDestination {
  id: string;
  countryAr: string;
  processingDaysAr: string;
  feeDzd: number;
  successRateLabelAr: string;
  typesAr: { id: string; labelAr: string; feeMultiplier: number }[];
  documentsByType: Record<string, string[]>;
}

export interface VisaApplicationRecord {
  referenceCode: string;
  applicantName: string;
  passportNumber: string;
  phone: string;
  email: string;
  countryAr: string;
  visaTypeAr: string;
  travelDate: string;
  returnDate: string;
  submittedAt: string;
  status: 'received' | 'reviewing' | 'embassy' | 'approved';
  statusStepIndex: number;
  documents: string[];
  notesAr: string;
  feeDzd: number;
}

export interface UmrahPackage {
  id: string;
  tier: 'economy' | 'comfort' | 'vip';
  nameAr: string;
  subtitleAr: string;
  durationAr: string;
  departureDate: string;
  airlineAr: string;
  makkahHotelAr: string;
  madinahHotelAr: string;
  distanceToHaramAr: string;
  distanceMadinahAr: string;
  guideAr: string;
  mealsAr: string;
  featuresAr: string[];
  pricesDzd: Record<RoomOccupancy, number>;
  remainingSeats: number;
  image: string;
}

export interface SeasonalOffer {
  id: string;
  titleAr: string;
  subtitleAr: string;
  discountLabelAr: string;
  validUntilAr: string;
  targetTab: SearchTab;
  targetCity?: string;
  priceFromDzd: number;
  image: string;
}

export interface Testimonial {
  id: string;
  nameAr: string;
  cityAr: string;
  serviceAr: string;
  rating: number;
  quoteAr: string;
  dateAr: string;
}

export interface BookingRecord {
  id: string;
  referenceCode: string;
  type: 'flight' | 'hotel' | 'package' | 'umrah';
  titleAr: string;
  subtitleAr: string;
  travelDate: string;
  travelersCount: number;
  totalDzd: number;
  status: 'confirmed' | 'pending_payment' | 'cancelled';
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  paymentMethodAr: string;
  createdAt: string;
  details: string[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
