export const PHONE_REGEX = /^[0-9+() \-]{8,15}$/

export const ensurePrefix = (str: string, prefix: string) => (str.startsWith(prefix) ? str : `${prefix}${str}`)
export const withoutSuffix = (str: string, suffix: string) =>
  str.endsWith(suffix) ? str.slice(0, -suffix.length) : str
export const withoutPrefix = (str: string, prefix: string) => (str.startsWith(prefix) ? str.slice(prefix.length) : str)

export const stripHtmlTags = (html: string): string => {
  if (typeof window === 'undefined') {
    // Handle SSR case - simple regex to remove tags
    return html.replace(/<[^>]*>/g, '')
  }

  // Client-side: create temporary element to parse HTML
  const div = document.createElement('div')

  div.innerHTML = html

  return div.textContent || div.innerText || ''
}
