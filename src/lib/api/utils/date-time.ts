import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(customParseFormat)

class DateTime {
  static format(date: Date | string | null | undefined, format: string = 'DD/MM/YYYY') {
    return date ? dayjs(date).format(format) : '-'
  }

  static parseTime(timeString: string | null | undefined, format: string = 'hh:mm A'): Date | undefined {
    if (!timeString) return undefined
    const date = dayjs(timeString, format)

    return date.isValid() ? date.toDate() : undefined
  }
}

export default DateTime
