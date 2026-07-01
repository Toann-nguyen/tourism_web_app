import dayjs from 'dayjs';

class DateTime {
  static format(date: Date | string | null | undefined, format: string = 'DD/MM/YYYY') {
    return date ? dayjs(date).format(format) : '-';
  }
}

export default DateTime;
