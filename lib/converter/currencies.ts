import type {
  CurrencyAsset,
  CurrencyAssetType,
  CurrencyFilterType,
} from "@/lib/converter/currency-types";

export const FIAT_CURRENCIES: CurrencyAsset[] = [
  {
    id: "USD",
    code: "USD",
    name: "US Dollar",
    symbol: "$",
    type: "fiat",
    flag: "🇺🇸",
    countryCode: "US",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "BDT",
    code: "BDT",
    name: "Bangladeshi Taka",
    symbol: "৳",
    type: "fiat",
    flag: "🇧🇩",
    countryCode: "BD",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "EUR",
    code: "EUR",
    name: "Euro",
    symbol: "€",
    type: "fiat",
    flag: "🇪🇺",
    countryCode: "EU",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "GBP",
    code: "GBP",
    name: "British Pound Sterling",
    symbol: "£",
    type: "fiat",
    flag: "🇬🇧",
    countryCode: "GB",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "INR",
    code: "INR",
    name: "Indian Rupee",
    symbol: "₹",
    type: "fiat",
    flag: "🇮🇳",
    countryCode: "IN",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "JPY",
    code: "JPY",
    name: "Japanese Yen",
    symbol: "¥",
    type: "fiat",
    flag: "🇯🇵",
    countryCode: "JP",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "CNY",
    code: "CNY",
    name: "Chinese Yuan",
    symbol: "¥",
    type: "fiat",
    flag: "🇨🇳",
    countryCode: "CN",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "CAD",
    code: "CAD",
    name: "Canadian Dollar",
    symbol: "C$",
    type: "fiat",
    flag: "🇨🇦",
    countryCode: "CA",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "AUD",
    code: "AUD",
    name: "Australian Dollar",
    symbol: "A$",
    type: "fiat",
    flag: "🇦🇺",
    countryCode: "AU",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "CHF",
    code: "CHF",
    name: "Swiss Franc",
    symbol: "CHF",
    type: "fiat",
    flag: "🇨🇭",
    countryCode: "CH",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "AED",
    code: "AED",
    name: "United Arab Emirates Dirham",
    symbol: "د.إ",
    type: "fiat",
    flag: "🇦🇪",
    countryCode: "AE",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "SAR",
    code: "SAR",
    name: "Saudi Riyal",
    symbol: "﷼",
    type: "fiat",
    flag: "🇸🇦",
    countryCode: "SA",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "SGD",
    code: "SGD",
    name: "Singapore Dollar",
    symbol: "S$",
    type: "fiat",
    flag: "🇸🇬",
    countryCode: "SG",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "PKR",
    code: "PKR",
    name: "Pakistani Rupee",
    symbol: "₨",
    type: "fiat",
    flag: "🇵🇰",
    countryCode: "PK",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "NPR",
    code: "NPR",
    name: "Nepalese Rupee",
    symbol: "रू",
    type: "fiat",
    flag: "🇳🇵",
    countryCode: "NP",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "LKR",
    code: "LKR",
    name: "Sri Lankan Rupee",
    symbol: "Rs",
    type: "fiat",
    flag: "🇱🇰",
    countryCode: "LK",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "MYR",
    code: "MYR",
    name: "Malaysian Ringgit",
    symbol: "RM",
    type: "fiat",
    flag: "🇲🇾",
    countryCode: "MY",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "KRW",
    code: "KRW",
    name: "South Korean Won",
    symbol: "₩",
    type: "fiat",
    flag: "🇰🇷",
    countryCode: "KR",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "HKD",
    code: "HKD",
    name: "Hong Kong Dollar",
    symbol: "HK$",
    type: "fiat",
    flag: "🇭🇰",
    countryCode: "HK",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "NZD",
    code: "NZD",
    name: "New Zealand Dollar",
    symbol: "NZ$",
    type: "fiat",
    flag: "🇳🇿",
    countryCode: "NZ",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "THB",
    code: "THB",
    name: "Thai Baht",
    symbol: "฿",
    type: "fiat",
    flag: "🇹🇭",
    countryCode: "TH",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "IDR",
    code: "IDR",
    name: "Indonesian Rupiah",
    symbol: "Rp",
    type: "fiat",
    flag: "🇮🇩",
    countryCode: "ID",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "PHP",
    code: "PHP",
    name: "Philippine Peso",
    symbol: "₱",
    type: "fiat",
    flag: "🇵🇭",
    countryCode: "PH",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "VND",
    code: "VND",
    name: "Vietnamese Dong",
    symbol: "₫",
    type: "fiat",
    flag: "🇻🇳",
    countryCode: "VN",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "TWD",
    code: "TWD",
    name: "New Taiwan Dollar",
    symbol: "NT$",
    type: "fiat",
    flag: "🇹🇼",
    countryCode: "TW",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "TRY",
    code: "TRY",
    name: "Turkish Lira",
    symbol: "₺",
    type: "fiat",
    flag: "🇹🇷",
    countryCode: "TR",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "RUB",
    code: "RUB",
    name: "Russian Ruble",
    symbol: "₽",
    type: "fiat",
    flag: "🇷🇺",
    countryCode: "RU",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "BRL",
    code: "BRL",
    name: "Brazilian Real",
    symbol: "R$",
    type: "fiat",
    flag: "🇧🇷",
    countryCode: "BR",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "MXN",
    code: "MXN",
    name: "Mexican Peso",
    symbol: "MX$",
    type: "fiat",
    flag: "🇲🇽",
    countryCode: "MX",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "ARS",
    code: "ARS",
    name: "Argentine Peso",
    symbol: "AR$",
    type: "fiat",
    flag: "🇦🇷",
    countryCode: "AR",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "CLP",
    code: "CLP",
    name: "Chilean Peso",
    symbol: "CL$",
    type: "fiat",
    flag: "🇨🇱",
    countryCode: "CL",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "COP",
    code: "COP",
    name: "Colombian Peso",
    symbol: "CO$",
    type: "fiat",
    flag: "🇨🇴",
    countryCode: "CO",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "PEN",
    code: "PEN",
    name: "Peruvian Sol",
    symbol: "S/",
    type: "fiat",
    flag: "🇵🇪",
    countryCode: "PE",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "ZAR",
    code: "ZAR",
    name: "South African Rand",
    symbol: "R",
    type: "fiat",
    flag: "🇿🇦",
    countryCode: "ZA",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "NGN",
    code: "NGN",
    name: "Nigerian Naira",
    symbol: "₦",
    type: "fiat",
    flag: "🇳🇬",
    countryCode: "NG",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "EGP",
    code: "EGP",
    name: "Egyptian Pound",
    symbol: "E£",
    type: "fiat",
    flag: "🇪🇬",
    countryCode: "EG",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "KES",
    code: "KES",
    name: "Kenyan Shilling",
    symbol: "KSh",
    type: "fiat",
    flag: "🇰🇪",
    countryCode: "KE",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "GHS",
    code: "GHS",
    name: "Ghanaian Cedi",
    symbol: "GH₵",
    type: "fiat",
    flag: "🇬🇭",
    countryCode: "GH",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "MAD",
    code: "MAD",
    name: "Moroccan Dirham",
    symbol: "د.م.",
    type: "fiat",
    flag: "🇲🇦",
    countryCode: "MA",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "QAR",
    code: "QAR",
    name: "Qatari Riyal",
    symbol: "﷼",
    type: "fiat",
    flag: "🇶🇦",
    countryCode: "QA",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "KWD",
    code: "KWD",
    name: "Kuwaiti Dinar",
    symbol: "د.ك",
    type: "fiat",
    flag: "🇰🇼",
    countryCode: "KW",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "BHD",
    code: "BHD",
    name: "Bahraini Dinar",
    symbol: "د.ب",
    type: "fiat",
    flag: "🇧🇭",
    countryCode: "BH",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "OMR",
    code: "OMR",
    name: "Omani Rial",
    symbol: "﷼",
    type: "fiat",
    flag: "🇴🇲",
    countryCode: "OM",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "JOD",
    code: "JOD",
    name: "Jordanian Dinar",
    symbol: "د.ا",
    type: "fiat",
    flag: "🇯🇴",
    countryCode: "JO",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "ILS",
    code: "ILS",
    name: "Israeli New Shekel",
    symbol: "₪",
    type: "fiat",
    flag: "🇮🇱",
    countryCode: "IL",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "SEK",
    code: "SEK",
    name: "Swedish Krona",
    symbol: "kr",
    type: "fiat",
    flag: "🇸🇪",
    countryCode: "SE",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "NOK",
    code: "NOK",
    name: "Norwegian Krone",
    symbol: "kr",
    type: "fiat",
    flag: "🇳🇴",
    countryCode: "NO",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "DKK",
    code: "DKK",
    name: "Danish Krone",
    symbol: "kr",
    type: "fiat",
    flag: "🇩🇰",
    countryCode: "DK",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "PLN",
    code: "PLN",
    name: "Polish Zloty",
    symbol: "zł",
    type: "fiat",
    flag: "🇵🇱",
    countryCode: "PL",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "CZK",
    code: "CZK",
    name: "Czech Koruna",
    symbol: "Kč",
    type: "fiat",
    flag: "🇨🇿",
    countryCode: "CZ",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "HUF",
    code: "HUF",
    name: "Hungarian Forint",
    symbol: "Ft",
    type: "fiat",
    flag: "🇭🇺",
    countryCode: "HU",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "RON",
    code: "RON",
    name: "Romanian Leu",
    symbol: "lei",
    type: "fiat",
    flag: "🇷🇴",
    countryCode: "RO",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "BGN",
    code: "BGN",
    name: "Bulgarian Lev",
    symbol: "лв",
    type: "fiat",
    flag: "🇧🇬",
    countryCode: "BG",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "ISK",
    code: "ISK",
    name: "Icelandic Krona",
    symbol: "kr",
    type: "fiat",
    flag: "🇮🇸",
    countryCode: "IS",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "UAH",
    code: "UAH",
    name: "Ukrainian Hryvnia",
    symbol: "₴",
    type: "fiat",
    flag: "🇺🇦",
    countryCode: "UA",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "GEL",
    code: "GEL",
    name: "Georgian Lari",
    symbol: "₾",
    type: "fiat",
    flag: "🇬🇪",
    countryCode: "GE",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "KZT",
    code: "KZT",
    name: "Kazakhstani Tenge",
    symbol: "₸",
    type: "fiat",
    flag: "🇰🇿",
    countryCode: "KZ",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "UZS",
    code: "UZS",
    name: "Uzbekistani Som",
    symbol: "soʻm",
    type: "fiat",
    flag: "🇺🇿",
    countryCode: "UZ",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "AFN",
    code: "AFN",
    name: "Afghan Afghani",
    symbol: "؋",
    type: "fiat",
    flag: "🇦🇫",
    countryCode: "AF",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "MMK",
    code: "MMK",
    name: "Myanmar Kyat",
    symbol: "K",
    type: "fiat",
    flag: "🇲🇲",
    countryCode: "MM",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "KHR",
    code: "KHR",
    name: "Cambodian Riel",
    symbol: "៛",
    type: "fiat",
    flag: "🇰🇭",
    countryCode: "KH",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "LAK",
    code: "LAK",
    name: "Lao Kip",
    symbol: "₭",
    type: "fiat",
    flag: "🇱🇦",
    countryCode: "LA",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "MVR",
    code: "MVR",
    name: "Maldivian Rufiyaa",
    symbol: "Rf",
    type: "fiat",
    flag: "🇲🇻",
    countryCode: "MV",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "BND",
    code: "BND",
    name: "Brunei Dollar",
    symbol: "B$",
    type: "fiat",
    flag: "🇧🇳",
    countryCode: "BN",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "MOP",
    code: "MOP",
    name: "Macanese Pataca",
    symbol: "MOP$",
    type: "fiat",
    flag: "🇲🇴",
    countryCode: "MO",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "XOF",
    code: "XOF",
    name: "West African CFA Franc",
    symbol: "CFA",
    type: "fiat",
    flag: "🌍",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "XAF",
    code: "XAF",
    name: "Central African CFA Franc",
    symbol: "FCFA",
    type: "fiat",
    flag: "🌍",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "ETB",
    code: "ETB",
    name: "Ethiopian Birr",
    symbol: "Br",
    type: "fiat",
    flag: "🇪🇹",
    countryCode: "ET",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "TZS",
    code: "TZS",
    name: "Tanzanian Shilling",
    symbol: "TSh",
    type: "fiat",
    flag: "🇹🇿",
    countryCode: "TZ",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "UGX",
    code: "UGX",
    name: "Ugandan Shilling",
    symbol: "USh",
    type: "fiat",
    flag: "🇺🇬",
    countryCode: "UG",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "BWP",
    code: "BWP",
    name: "Botswana Pula",
    symbol: "P",
    type: "fiat",
    flag: "🇧🇼",
    countryCode: "BW",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "MUR",
    code: "MUR",
    name: "Mauritian Rupee",
    symbol: "₨",
    type: "fiat",
    flag: "🇲🇺",
    countryCode: "MU",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "JMD",
    code: "JMD",
    name: "Jamaican Dollar",
    symbol: "J$",
    type: "fiat",
    flag: "🇯🇲",
    countryCode: "JM",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "TTD",
    code: "TTD",
    name: "Trinidad and Tobago Dollar",
    symbol: "TT$",
    type: "fiat",
    flag: "🇹🇹",
    countryCode: "TT",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "DOP",
    code: "DOP",
    name: "Dominican Peso",
    symbol: "RD$",
    type: "fiat",
    flag: "🇩🇴",
    countryCode: "DO",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "CRC",
    code: "CRC",
    name: "Costa Rican Colon",
    symbol: "₡",
    type: "fiat",
    flag: "🇨🇷",
    countryCode: "CR",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "UYU",
    code: "UYU",
    name: "Uruguayan Peso",
    symbol: "$U",
    type: "fiat",
    flag: "🇺🇾",
    countryCode: "UY",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
];

export const POPULAR_CRYPTOCURRENCIES: CurrencyAsset[] = [
  {
    id: "bitcoin",
    code: "BTC",
    name: "Bitcoin",
    symbol: "₿",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/1/large/bitcoin.png",
    marketCapRank: 1,
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "ethereum",
    code: "ETH",
    name: "Ethereum",
    symbol: "Ξ",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/279/large/ethereum.png",
    marketCapRank: 2,
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "tether",
    code: "USDT",
    name: "Tether",
    symbol: "₮",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/325/large/Tether.png",
    isStablecoin: true,
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "binancecoin",
    code: "BNB",
    name: "BNB",
    symbol: "BNB",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "solana",
    code: "SOL",
    name: "Solana",
    symbol: "SOL",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/4128/large/solana.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "ripple",
    code: "XRP",
    name: "XRP",
    symbol: "XRP",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "usd-coin",
    code: "USDC",
    name: "USDC",
    symbol: "USDC",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/6319/large/usdc.png",
    isStablecoin: true,
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "dogecoin",
    code: "DOGE",
    name: "Dogecoin",
    symbol: "Ð",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/5/large/dogecoin.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "cardano",
    code: "ADA",
    name: "Cardano",
    symbol: "₳",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/975/large/cardano.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "tron",
    code: "TRX",
    name: "TRON",
    symbol: "TRX",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/1094/large/tron-logo.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "avalanche-2",
    code: "AVAX",
    name: "Avalanche",
    symbol: "AVAX",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "chainlink",
    code: "LINK",
    name: "Chainlink",
    symbol: "LINK",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/877/large/chainlink-new-logo.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "polkadot",
    code: "DOT",
    name: "Polkadot",
    symbol: "DOT",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/12171/large/polkadot.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "matic-network",
    code: "POL",
    name: "POL",
    symbol: "POL",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/32440/large/polygon.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "litecoin",
    code: "LTC",
    name: "Litecoin",
    symbol: "Ł",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/2/large/litecoin.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "bitcoin-cash",
    code: "BCH",
    name: "Bitcoin Cash",
    symbol: "BCH",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/780/large/bitcoin-cash-circle.png",
    isPopular: false,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "shiba-inu",
    code: "SHIB",
    name: "Shiba Inu",
    symbol: "SHIB",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/11939/large/shiba.png",
    isPopular: true,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "dai",
    code: "DAI",
    name: "Dai",
    symbol: "DAI",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/9956/large/Badge_Dai.png",
    isStablecoin: true,
    isPopular: false,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "uniswap",
    code: "UNI",
    name: "Uniswap",
    symbol: "UNI",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/12504/large/uniswap-logo.png",
    isPopular: false,
    isActive: true,
    provider: "fallback",
  },
  {
    id: "stellar",
    code: "XLM",
    name: "Stellar",
    symbol: "XLM",
    type: "crypto",
    iconUrl:
      "https://assets.coingecko.com/coins/images/100/large/Stellar_symbol_black_RGB.png",
    isPopular: false,
    isActive: true,
    provider: "fallback",
  },
];

export const PRECIOUS_METALS: CurrencyAsset[] = [
  {
    id: "XAU",
    code: "XAU",
    name: "Gold",
    symbol: "Au",
    type: "metal",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "XAG",
    code: "XAG",
    name: "Silver",
    symbol: "Ag",
    type: "metal",
    isPopular: true,
    isActive: true,
    provider: "local",
  },
  {
    id: "XPT",
    code: "XPT",
    name: "Platinum",
    symbol: "Pt",
    type: "metal",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
  {
    id: "XPD",
    code: "XPD",
    name: "Palladium",
    symbol: "Pd",
    type: "metal",
    isPopular: false,
    isActive: true,
    provider: "local",
  },
];

export const DEFAULT_FROM_ASSET: CurrencyAsset =
  FIAT_CURRENCIES.find(
    (currency) => currency.code === "USD",
  ) ?? FIAT_CURRENCIES[0];

export const DEFAULT_TO_ASSET: CurrencyAsset =
  FIAT_CURRENCIES.find(
    (currency) => currency.code === "BDT",
  ) ?? FIAT_CURRENCIES[1];

function createAssetKey(asset: CurrencyAsset): string {
  return `${asset.type}:${asset.id}`.toLowerCase();
}

export function removeDuplicateCurrencyAssets(
  assets: CurrencyAsset[],
): CurrencyAsset[] {
  const uniqueAssets = new Map<string, CurrencyAsset>();

  for (const asset of assets) {
    const key = createAssetKey(asset);
    const existingAsset = uniqueAssets.get(key);

    if (!existingAsset) {
      uniqueAssets.set(key, asset);
      continue;
    }

    const shouldReplaceExisting =
      existingAsset.provider === "fallback" &&
      asset.provider !== "fallback";

    if (shouldReplaceExisting) {
      uniqueAssets.set(key, asset);
    }
  }

  return Array.from(uniqueAssets.values());
}

export function sortCurrencyAssets(
  assets: CurrencyAsset[],
): CurrencyAsset[] {
  return [...assets].sort((firstAsset, secondAsset) => {
    const popularityDifference =
      Number(Boolean(secondAsset.isPopular)) -
      Number(Boolean(firstAsset.isPopular));

    if (popularityDifference !== 0) {
      return popularityDifference;
    }

    if (
      firstAsset.type === "crypto" &&
      secondAsset.type === "crypto"
    ) {
      const firstRank =
        firstAsset.marketCapRank ??
        Number.MAX_SAFE_INTEGER;

      const secondRank =
        secondAsset.marketCapRank ??
        Number.MAX_SAFE_INTEGER;

      if (firstRank !== secondRank) {
        return firstRank - secondRank;
      }
    }

    return firstAsset.name.localeCompare(secondAsset.name);
  });
}

export function getLocalCurrencyAssets(
  filter: CurrencyFilterType = "all",
): CurrencyAsset[] {
  const allAssets = [
    ...FIAT_CURRENCIES,
    ...POPULAR_CRYPTOCURRENCIES,
    ...PRECIOUS_METALS,
  ];

  const filteredAssets =
    filter === "all"
      ? allAssets
      : allAssets.filter(
          (asset) => asset.type === filter,
        );

  return sortCurrencyAssets(
    removeDuplicateCurrencyAssets(filteredAssets),
  );
}

export function getAssetsByType(
  assets: CurrencyAsset[],
  type: CurrencyAssetType,
): CurrencyAsset[] {
  return assets.filter((asset) => asset.type === type);
}

export function searchCurrencyAssets(
  assets: CurrencyAsset[],
  query: string,
): CurrencyAsset[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return sortCurrencyAssets(assets);
  }

  const matchingAssets = assets.filter((asset) => {
    const searchableValues = [
      asset.id,
      asset.code,
      asset.name,
      asset.symbol,
      asset.countryCode,
      asset.type,
    ];

    return searchableValues.some((value) =>
      value
        ?.toLowerCase()
        .includes(normalizedQuery),
    );
  });

  return sortCurrencyAssets(matchingAssets);
}

export function findCurrencyAsset(
  assets: CurrencyAsset[],
  assetId: string,
  assetType?: CurrencyAssetType,
): CurrencyAsset | undefined {
  const normalizedAssetId = assetId.trim().toLowerCase();

  return assets.find((asset) => {
    const matchesId =
      asset.id.toLowerCase() === normalizedAssetId;

    const matchesCode =
      asset.code.toLowerCase() === normalizedAssetId;

    const matchesType =
      !assetType || asset.type === assetType;

    return matchesType && (matchesId || matchesCode);
  });
}

export function getCurrencyAssetById(
  assetId: string,
  assetType?: CurrencyAssetType,
): CurrencyAsset | undefined {
  return findCurrencyAsset(
    getLocalCurrencyAssets("all"),
    assetId,
    assetType,
  );
}

export function mergeProviderAssets(
  providerAssets: CurrencyAsset[],
): CurrencyAsset[] {
  return sortCurrencyAssets(
    removeDuplicateCurrencyAssets([
      ...providerAssets,
      ...getLocalCurrencyAssets("all"),
    ]),
  );
}

export function isSameCurrencyAsset(
  firstAsset: CurrencyAsset,
  secondAsset: CurrencyAsset,
): boolean {
  return (
    firstAsset.type === secondAsset.type &&
    firstAsset.id.toLowerCase() ===
      secondAsset.id.toLowerCase()
  );
}

export function isFiatCurrency(
  asset: CurrencyAsset,
): boolean {
  return asset.type === "fiat";
}

export function isCryptocurrency(
  asset: CurrencyAsset,
): boolean {
  return asset.type === "crypto";
}

export function isPreciousMetal(
  asset: CurrencyAsset,
): boolean {
  return asset.type === "metal";
}