interface ImportMetaEnv {
  readonly VITE_SHEET_URL?: string
}

interface ImportMetaWithEnv {
  readonly env: ImportMetaEnv
}

export const SHEETS_CONFIG = {
  SHEET_URL:
    ((import.meta as unknown) as ImportMetaWithEnv).env.VITE_SHEET_URL ||
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vTgprkQA58rPQz-18kou_2U982m1GqIarhxI_OoO0XWObjQROg4w25LBpWcp-KWpMT9WpUrtZp53ZFQ/pub?gid=0&single=true&output=csv',
  POLL_INTERVAL: 15000,
  RETRY_DELAY: 5000,
  MAX_RETRIES: 2,
}
