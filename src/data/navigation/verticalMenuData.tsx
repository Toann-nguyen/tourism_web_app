// Type Imports
import type { useTranslations } from 'next-intl'

import type { VerticalMenuDataType } from '@/types/menuTypes'
import { ROUTES } from '@/constants/routes'

const getNavigationTranslations = (t: ReturnType<typeof useTranslations>) => {
  return {
    quan_ly_danh_muc: t('quan_ly_danh_muc'),
    dia_diem_du_lich: t('dia_diem_du_lich'),
    dia_diem_luu_tru: t('dia_diem_luu_tru'),
    nha_hang_quan_an: t('nha_hang_quan_an'),
    san_pham_ocop: t('san_pham_ocop'),

    quan_ly_tin_tuc: t('quan_ly_tin_tuc'),
    su_kien: t('su_kien'),
    le_hoi_hoat_dong: t('le_hoi_hoat_dong'),
    tin_tuc: t('tin_tuc'),
    quan_ly_nguoi_dung: t('quan_ly_nguoi_dung'),
    quan_ly_tai_khoan_quan_tri: t('quan_ly_tai_khoan_quan_tri'),
    quan_ly_phan_hoi: t('quan_ly_phan_hoi'),
    gop_y_va_phan_anh: t('gop_y_va_phan_anh'),
    faq: t('faq'),
    bao_cao: t('bao_cao'),
    cai_dat: t('cai_dat'),
    thong_ke: t('thong_ke')
  }
}

const verticalMenuData = (t: ReturnType<typeof useTranslations>): VerticalMenuDataType[] => {
  const translations = getNavigationTranslations(t)

  return [
    {
      label: translations.thong_ke,
      href: ROUTES.DASHBOARD,
      icon: 'tabler-layout-grid'
    },

    {
      label: translations.quan_ly_danh_muc,
      icon: 'tabler-list',
      children: [
        {
          label: translations.dia_diem_du_lich,
          href: ROUTES.CATEGORY.TOURISM.LIST
        },
        {
          label: translations.dia_diem_luu_tru,
          href: ROUTES.CATEGORY.ACCOMMODATION.LIST
        },
        {
          label: translations.nha_hang_quan_an,
          href: ROUTES.CATEGORY.RESTAURANT.LIST
        },
        {
          label: translations.san_pham_ocop,
          href: ROUTES.CATEGORY.OCOP.LIST
        }
      ]
    },

    {
      label: translations.quan_ly_tin_tuc,
      icon: 'tabler-news',
      children: [
        {
          label: translations.su_kien,
          href: ROUTES.NEWS.EVENTS.LIST
        },
        {
          label: translations.le_hoi_hoat_dong,
          href: ROUTES.NEWS.FESTIVALS_ACTIVITIES.LIST
        },
        {
          label: translations.tin_tuc,
          href: ROUTES.NEWS.GENERAL
        }
      ]
    },

    {
      label: translations.quan_ly_nguoi_dung,
      href: ROUTES.USER_MANAGEMENT.LIST,
      icon: 'tabler-users'
    },

    {
      label: translations.quan_ly_tai_khoan_quan_tri,
      href: ROUTES.ADMIN_ACCOUNTS.LIST,
      icon: 'tabler-user-shield'
    },

    {
      label: translations.quan_ly_phan_hoi,
      icon: 'tabler-message-circle',
      children: [
        {
          label: translations.gop_y_va_phan_anh,
          href: ROUTES.FEEDBACKS.LIST
        },
        {
          label: translations.faq,
          href: ROUTES.FAQ.LIST
        }
      ]
    },

    {
      label: translations.bao_cao,
      icon: 'tabler-chart-pie',
      children: [
        {
          label: translations.dia_diem_du_lich,
          href: ROUTES.REPORTS.DESTINATION.LIST
        },
        {
          label: translations.nha_hang_quan_an,
          href: ROUTES.REPORTS.RESTAURANT.LIST
        },
        {
          label: translations.dia_diem_luu_tru,
          href: ROUTES.REPORTS.ACCOMMODATION.LIST
        },
        {
          label: translations.san_pham_ocop,
          href: ROUTES.REPORTS.OCOP.LIST
        }
      ]
    },

    {
      label: translations.cai_dat,
      href: ROUTES.SETTINGS,
      icon: 'tabler-settings'
    }
  ]
}

export default verticalMenuData
