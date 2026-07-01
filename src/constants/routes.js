export const ROUTES = {
  DASHBOARD: '/dashboard',

  PROFILE: {
    LIST: '/users/profile',
    SETTINGS: '/users/settings'
  },
  CATEGORY: {
    TOURISM: {
      LIST: '/category/tourism',
      CREATE: '/category/tourism/created',
      EDIT: id => `/category/tourism/${id}/edit`,
      VIEW: id => `/category/tourism/${id}`
    },
    ACCOMMODATION: {
      LIST: '/category/accommodation',
      CREATE: '/category/accommodation/created',
      EDIT: id => `/category/accommodation/${id}/edit`,
      VIEW: id => `/category/accommodation/${id}`
    },
    RESTAURANT: {
      LIST: '/category/restaurant',
      CREATE: '/category/restaurant/created',
      EDIT: id => `/category/restaurant/${id}/edit`,
      VIEW: id => `/category/restaurant/${id}`
    },
    OCOP: {
      LIST: '/ocop',
      CREATE: '/ocop/created',
      EDIT: id => `/ocop/${id}/edit`,
      DETAIL: id => `/ocop/${id}`
    },
    EVENTS: {
      LIST: '/category/events',
      CREATE: '/category/events/created',
      EDIT: id => `/category/events/${id}/edit`
    }
  },

  NEWS: {
    SHARED: {
      LIST: '/news/shared-posts',
      CREATE: '/news/shared-posts/created',
      EDIT: id => `/news/shared-posts/${id}/edit`
    },
    EVENTS: {
      LIST: '/news/event',
      CREATE: '/news/event/created',
      EDIT: id => `/news/event/${id}/edit`,
      DETAIL: id => `/news/event/${id}`
    },
    GENERAL: '/news/general',
    FESTIVALS_ACTIVITIES: {
      LIST: '/news/festivals-activities',
      CREATE: '/news/festivals-activities/created',
      EDIT: id => `/news/festivals-activities/${id}/edit`
    }
  },

  USER_MANAGEMENT: {
    LIST: '/users',
    CREATE: '/users/create',
    DETAIL: id => `/users/${id}`
  },
  ADMIN_ACCOUNTS: {
    LIST: '/admin-account',
    CREATE: '/admin-account/created',
    EDIT: id => `/admin-account/${id}/edit`,
    DETAIL: id => `/admin-account/${id}`
  },
  FEEDBACKS: {
    LIST: '/feedbacks',
    CREATE: '/feedbacks/created',
    EDIT: id => `/feedbacks/${id}/edit`,
    DETAIL: id => `/feedbacks/${id}`
  },
  FAQ: {
    LIST: '/faq',
    CREATE: '/faq/created',
    DETAIL: id => `/faq/${id}`,
    EDIT: id => `/faq/${id}`
  },
  REPORTS: {
    DESTINATION: {
      LIST: '/reports/destinations',
      CREATE: '/reports/destinations/created',
      EDIT: id => `/reports/destinations/${id}/edit`
    },
    RESTAURANT: {
      LIST: '/reports/restaurants',
      CREATE: '/reports/restaurants/created',
      EDIT: id => `/reports/restaurants/${id}/edit`
    },
    ACCOMMODATION: {
      LIST: '/reports/accommodations',
      CREATE: '/reports/accommodations/created',
      EDIT: id => `/reports/accommodations/${id}/edit`
    },
    OCOP: {
      LIST: '/reports/ocop',
      CREATE: '/reports/ocop/created',
      EDIT: id => `/reports/ocop/${id}/edit`
    }
  },
  ORGANIZATION: {
    LIST: '/organization',
    DETAIL: id => `/organization/${id}`
  },
  SETTINGS: '/settings',
  LOGIN: '/login',
  REGISTER: '/register',

  SUPERADMIN: {
    ROOT: '/superadmin',
    LOGIN: '/superadmin/login',
    DASHBOARD: '/superadmin/dashboard',

    ORGANIZATION: {
      LIST: '/superadmin/organizations',
      CREATE: '/superadmin/organizations/create',
      DETAIL: id => `/superadmin/organizations/${id}`,
      EDIT: id => `/superadmin/organizations/${id}/edit`
    },

    PACKAGE: {
      LIST: '/superadmin/packages',
      CREATE: '/superadmin/packages/create',
      DETAIL: id => `/superadmin/packages/${id}/edit`,
      EDIT: id => `/superadmin/packages/${id}/edit`
    }
  }
}

export const getRouteWithLocale = (route, locale) => {
  // Đảm bảo route bắt đầu bằng /
  const cleanRoute = route.startsWith('/') ? route : `/${route}`

  return `/${locale}${cleanRoute}`
}
