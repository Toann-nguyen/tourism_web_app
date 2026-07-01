import dayjs from 'dayjs';

class PackageUtil {
  static isExpired(packageExpiredAt: string | null | undefined) {
    return packageExpiredAt && dayjs().isAfter(packageExpiredAt);
  }

  static isExpireSoon(packageExpiredAt: string | null | undefined) {
    return (
      packageExpiredAt &&
      dayjs().isAfter(dayjs(packageExpiredAt).subtract(30, 'day')) &&
      dayjs().isBefore(packageExpiredAt)
    );
  }
}

export default PackageUtil;
