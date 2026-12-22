export interface CountryOption {
  code: string
  name: string
}

const FALLBACK_CODES = [
  "US",
  "GB",
  "CA",
  "AU",
  "DE",
  "FR",
  "IN",
  "JP",
  "SG",
  "NL",
  "AE",
  "BR",
]

function buildCountryOptions(): CountryOption[] {
  try {
    const displayNames = new Intl.DisplayNames(["en"], { type: "region" })
    const supportedValuesOf = (
      Intl as unknown as { supportedValuesOf?: (key: string) => string[] }
    ).supportedValuesOf
    const rawCodes =
      typeof supportedValuesOf === "function"
        ? supportedValuesOf("region")
        : FALLBACK_CODES

    const iso2 = rawCodes.filter((code) => /^[A-Z]{2}$/.test(code))
    return iso2
      .map((code) => ({
        code,
        name: displayNames.of(code) ?? code,
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
  } catch {
    return FALLBACK_CODES.map((code) => ({ code, name: code }))
  }
}

export const COUNTRY_OPTIONS: CountryOption[] = buildCountryOptions()
