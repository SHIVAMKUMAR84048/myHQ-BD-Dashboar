declare module 'papaparse' {
  interface ParseResult<T> {
    data: T[]
    errors: any[]
    meta: {
      delimiter: string
      linebreak: string
      aborted: boolean
      truncated: boolean
      cursor: number
      fields?: string[]
    }
  }

  interface ParseConfig {
    header?: boolean
    skipEmptyLines?: boolean
    trimHeaders?: boolean
    transformHeader?: (header: string | null) => string | null
    dynamicTyping?: boolean
  }

  const Papa: {
    parse: <T = any>(csv: string, config?: ParseConfig) => ParseResult<T>
  }

  export default Papa
}
