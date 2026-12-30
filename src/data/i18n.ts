import { Locale } from '../types';

export interface Translations {
  dir: 'rtl' | 'ltr';
  brand: string;
  nav: {
    flights: string;
    hotels: string;
    packages: string;
    visa: string;
    umrah: string;
    myBookings: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    searchBtn: string;
    tabs: {
      flights: string;
      hotels: string;
      packages: string;
      visa: string;
      umrah: string;
    };
  };
  currencyNames: {
    DZD: string;
    EUR: string;
    USD: string;
  };
  sections: {
    offersTitle: string;
    offersSubtitle: string;
    whyTitle: string;
    whySubtitle: string;
    reviewsTitle: string;
    reviewsSubtitle: string;
    umrahTitle: string;
    umrahSubtitle: string;
    packagesTitle: string;
    packagesSubtitle: string;
    visaTitle: string;
    visaSubtitle: string;
    hotelsTitle: string;
    hotelsSubtitle: string;
    flightsTitle: string;
    flightsSubtitle: string;
  };
  whatsappTooltip: string;
  footerCopyright: string;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  ar: {
    dir: 'rtl',
    brand: 'Nazim Tour',
    nav: {
      flights: 'تذاكر الطيران',
      hotels: 'الفنادق',
      packages: 'الرحلات المنظمة',
      visa: 'التأشيرة',
      umrah: 'العمرة',
      myBookings: 'حجوزاتي',
    },
    hero: {
      eyebrow: 'وكالة سياحة وأسفار معتمدة في الجزائر',
      headline: 'سافر بثقة مع Nazim Tour — وجهتك الأولى لكل رحلة',
      subtitle:
        'احجز تذاكر الطيران، الفنادق المختارة، الرحلات المنظمة، طلبات التأشيرة، وبرامج العمرة بخدمة شخصية ومتابعة مستمرة على مدار الساعة.',
      searchBtn: 'ابحث الآن',
      tabs: {
        flights: 'تذاكر الطيران',
        hotels: 'الفنادق',
        packages: 'الرحلات المنظمة',
        visa: 'طلب التأشيرة',
        umrah: 'العمرة',
      },
    },
    currencyNames: {
      DZD: 'د.ج',
      EUR: 'EUR',
      USD: 'USD',
    },
    sections: {
      offersTitle: 'عروض وتخفيضات موسمية',
      offersSubtitle: 'أسعار تفضيلية مختارة لأبرز الوجهات الدولية وبرامج العمرة لهذا الموسم',
      whyTitle: 'لماذا تختار Nazim Tour؟',
      whySubtitle: 'نلتزم بالوضوح في الأسعار، سرعة الإنجاز، والمرافقة الموثوقة في كل خطوة من سفرك',
      reviewsTitle: 'آراء عملائنا',
      reviewsSubtitle: 'تجارب حقيقية من مسافرين ومعتمرين رافقناهم إلى وجهاتهم حول العالم',
      umrahTitle: 'برامج العمرة المباركة',
      umrahSubtitle: 'باقات متكاملة تشمل التأشيرة، الطيران، السكن القريب من الحرمين، والإرشاد الديني',
      packagesTitle: 'الرحلات المنظمة',
      packagesSubtitle: 'برامج سياحية مدروسة تشمل الطيران، الإقامة، الجولات اليومية، ومرافقة فريقنا',
      visaTitle: 'خدمات طلب التأشيرة وتتبع الملف',
      visaSubtitle: 'تجهيز احترافي للملفات مع متابعة فورية لحالة طلبك باستخدام رقم المرجع',
      hotelsTitle: 'الفنادق والمنتجعات المختارة',
      hotelsSubtitle: 'إقامات مريحة ومراجَعة بعناية مع خيارات الإلغاء المجاني والإفطار الشامل',
      flightsTitle: 'نتائج تذاكر الطيران المتاحة',
      flightsSubtitle: 'قارن الأسعار ومدة الرحلة والتوقفات واختر العرض الأنسب لجدولك',
    },
    whatsappTooltip: 'حجز سريع عبر واتساب',
    footerCopyright: '© 2026 Nazim Tour للسياحة والأسفار. جميع الحقوق محفوظة.',
  },
  fr: {
    dir: 'ltr',
    brand: 'Nazim Tour',
    nav: {
      flights: 'Vols',
      hotels: 'Hôtels',
      packages: 'Voyages',
      visa: 'Visa',
      umrah: 'Omra',
      myBookings: 'Mes réservations',
    },
    hero: {
      eyebrow: 'Agence de voyages agréée en Algérie',
      headline: 'Voyagez en confiance avec Nazim Tour — votre première destination',
      subtitle:
        'Réservez vos billets d’avion, hôtels sélectionnés, voyages organisés, dossiers de visa et séjours Omra avec un accompagnement 24h/24.',
      searchBtn: 'Rechercher',
      tabs: {
        flights: 'Billets d’avion',
        hotels: 'Hôtels',
        packages: 'Voyages organisés',
        visa: 'Demande de visa',
        umrah: 'Omra',
      },
    },
    currencyNames: {
      DZD: 'DZD',
      EUR: 'EUR',
      USD: 'USD',
    },
    sections: {
      offersTitle: 'Offres et promotions saisonnières',
      offersSubtitle: 'Tarifs préférentiels sur nos destinations phares et programmes Omra',
      whyTitle: 'Pourquoi choisir Nazim Tour ?',
      whySubtitle: 'Transparence tarifaire, traitement rapide et assistance dédiée à chaque étape',
      reviewsTitle: 'Avis de nos clients',
      reviewsSubtitle: 'Retours d’expérience de voyageurs et pèlerins accompagnés par notre agence',
      umrahTitle: 'Programmes Omra',
      umrahSubtitle: 'Forfaits complets incluant visa, vol, hébergement proche des Haramain et guide',
      packagesTitle: 'Voyages organisés',
      packagesSubtitle: 'Circuits complets avec vol, hôtel, excursions et accompagnateur francophone et arabophone',
      visaTitle: 'Demande de visa et suivi',
      visaSubtitle: 'Préparation rigoureuse de votre dossier avec suivi instantané par référence',
      hotelsTitle: 'Hôtels sélectionnés',
      hotelsSubtitle: 'Établissements vérifiés avec options d’annulation gratuite et petit-déjeuner',
      flightsTitle: 'Vols disponibles',
      flightsSubtitle: 'Comparez les horaires, escales et tarifs en toute simplicité',
    },
    whatsappTooltip: 'Réservation WhatsApp',
    footerCopyright: '© 2026 Nazim Tour Voyages. Tous droits réservés.',
  },
  en: {
    dir: 'ltr',
    brand: 'Nazim Tour',
    nav: {
      flights: 'Flights',
      hotels: 'Hotels',
      packages: 'Tours',
      visa: 'Visa',
      umrah: 'Umrah',
      myBookings: 'My Bookings',
    },
    hero: {
      eyebrow: 'Licensed Travel Agency in Algeria',
      headline: 'Travel with confidence with Nazim Tour — your first stop for every journey',
      subtitle:
        'Book flights, curated hotels, organized group tours, visa applications, and Umrah packages with dedicated 24/7 support.',
      searchBtn: 'Search Now',
      tabs: {
        flights: 'Flights',
        hotels: 'Hotels',
        packages: 'Organized Tours',
        visa: 'Visa Application',
        umrah: 'Umrah',
      },
    },
    currencyNames: {
      DZD: 'DZD',
      EUR: 'EUR',
      USD: 'USD',
    },
    sections: {
      offersTitle: 'Seasonal Offers & Deals',
      offersSubtitle: 'Curated seasonal rates across top international routes and Umrah tiers',
      whyTitle: 'Why Choose Nazim Tour?',
      whySubtitle: 'Transparent pricing, rapid visa handling, and trusted guidance throughout your trip',
      reviewsTitle: 'Customer Testimonials',
      reviewsSubtitle: 'Stories from travelers and pilgrims who journeyed with our agency',
      umrahTitle: 'Umrah Packages',
      umrahSubtitle: 'Complete pilgrimage tiers with visa, flights, hotels near the Haramain, and guide',
      packagesTitle: 'Organized Group Tours',
      packagesSubtitle: 'Thoughtfully planned itineraries covering flights, hotels, and guided sightseeing',
      visaTitle: 'Visa Application & Tracking',
      visaSubtitle: 'Guided document preparation with instant tracking via your reference code',
      hotelsTitle: 'Curated Hotels',
      hotelsSubtitle: 'Handpicked stays featuring free cancellation and breakfast options',
      flightsTitle: 'Available Flights',
      flightsSubtitle: 'Compare fares, travel duration, and stops effortlessly',
    },
    whatsappTooltip: 'Quick WhatsApp Booking',
    footerCopyright: '© 2026 Nazim Tour Travel Agency. All rights reserved.',
  },
};
