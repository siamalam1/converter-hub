import type { UnitCategory } from "@/components/unit-converter/CategorySelector";

export type UnitDefinition = {
  value: string;
  label: string;
  symbol: string;
  factor?: number;
};

export type UnitCategoryConfig = {
  label: string;
  units: UnitDefinition[];
  defaultFromUnit: string;
  defaultToUnit: string;
};

export type UnitConversionResult = {
  value: number;
  formattedValue: string;
  fromUnit: UnitDefinition;
  toUnit: UnitDefinition;
};

const UNIT_CATEGORY_CONFIGS: Record<
  UnitCategory,
  UnitCategoryConfig
> = {
  length: {
    label: "Length",
    defaultFromUnit: "meter",
    defaultToUnit: "foot",
    units: [
      {
        value: "millimeter",
        label: "Millimeter",
        symbol: "mm",
        factor: 0.001,
      },
      {
        value: "centimeter",
        label: "Centimeter",
        symbol: "cm",
        factor: 0.01,
      },
      {
        value: "meter",
        label: "Meter",
        symbol: "m",
        factor: 1,
      },
      {
        value: "kilometer",
        label: "Kilometer",
        symbol: "km",
        factor: 1000,
      },
      {
        value: "inch",
        label: "Inch",
        symbol: "in",
        factor: 0.0254,
      },
      {
        value: "foot",
        label: "Foot",
        symbol: "ft",
        factor: 0.3048,
      },
      {
        value: "yard",
        label: "Yard",
        symbol: "yd",
        factor: 0.9144,
      },
      {
        value: "mile",
        label: "Mile",
        symbol: "mi",
        factor: 1609.344,
      },
      {
        value: "nautical-mile",
        label: "Nautical Mile",
        symbol: "nmi",
        factor: 1852,
      },
    ],
  },

  weight: {
    label: "Weight",
    defaultFromUnit: "kilogram",
    defaultToUnit: "pound",
    units: [
      {
        value: "milligram",
        label: "Milligram",
        symbol: "mg",
        factor: 0.000001,
      },
      {
        value: "gram",
        label: "Gram",
        symbol: "g",
        factor: 0.001,
      },
      {
        value: "kilogram",
        label: "Kilogram",
        symbol: "kg",
        factor: 1,
      },
      {
        value: "metric-tonne",
        label: "Metric Tonne",
        symbol: "t",
        factor: 1000,
      },
      {
        value: "ounce",
        label: "Ounce",
        symbol: "oz",
        factor: 0.028349523125,
      },
      {
        value: "pound",
        label: "Pound",
        symbol: "lb",
        factor: 0.45359237,
      },
      {
        value: "stone",
        label: "Stone",
        symbol: "st",
        factor: 6.35029318,
      },
      {
        value: "us-short-ton",
        label: "US Short Ton",
        symbol: "US ton",
        factor: 907.18474,
      },
    ],
  },

  temperature: {
    label: "Temperature",
    defaultFromUnit: "celsius",
    defaultToUnit: "fahrenheit",
    units: [
      {
        value: "celsius",
        label: "Celsius",
        symbol: "°C",
      },
      {
        value: "fahrenheit",
        label: "Fahrenheit",
        symbol: "°F",
      },
      {
        value: "kelvin",
        label: "Kelvin",
        symbol: "K",
      },
    ],
  },

  area: {
    label: "Area",
    defaultFromUnit: "square-meter",
    defaultToUnit: "square-foot",
    units: [
      {
        value: "square-millimeter",
        label: "Square Millimeter",
        symbol: "mm²",
        factor: 0.000001,
      },
      {
        value: "square-centimeter",
        label: "Square Centimeter",
        symbol: "cm²",
        factor: 0.0001,
      },
      {
        value: "square-meter",
        label: "Square Meter",
        symbol: "m²",
        factor: 1,
      },
      {
        value: "square-kilometer",
        label: "Square Kilometer",
        symbol: "km²",
        factor: 1_000_000,
      },
      {
        value: "square-inch",
        label: "Square Inch",
        symbol: "in²",
        factor: 0.00064516,
      },
      {
        value: "square-foot",
        label: "Square Foot",
        symbol: "ft²",
        factor: 0.09290304,
      },
      {
        value: "square-yard",
        label: "Square Yard",
        symbol: "yd²",
        factor: 0.83612736,
      },
      {
        value: "acre",
        label: "Acre",
        symbol: "ac",
        factor: 4046.8564224,
      },
      {
        value: "hectare",
        label: "Hectare",
        symbol: "ha",
        factor: 10_000,
      },
    ],
  },

  volume: {
    label: "Volume",
    defaultFromUnit: "liter",
    defaultToUnit: "us-gallon",
    units: [
      {
        value: "milliliter",
        label: "Milliliter",
        symbol: "mL",
        factor: 0.001,
      },
      {
        value: "liter",
        label: "Liter",
        symbol: "L",
        factor: 1,
      },
      {
        value: "cubic-meter",
        label: "Cubic Meter",
        symbol: "m³",
        factor: 1000,
      },
      {
        value: "teaspoon",
        label: "US Teaspoon",
        symbol: "tsp",
        factor: 0.00492892159375,
      },
      {
        value: "tablespoon",
        label: "US Tablespoon",
        symbol: "tbsp",
        factor: 0.01478676478125,
      },
      {
        value: "fluid-ounce",
        label: "US Fluid Ounce",
        symbol: "fl oz",
        factor: 0.0295735295625,
      },
      {
        value: "cup",
        label: "US Cup",
        symbol: "cup",
        factor: 0.2365882365,
      },
      {
        value: "us-pint",
        label: "US Pint",
        symbol: "pt",
        factor: 0.473176473,
      },
      {
        value: "us-quart",
        label: "US Quart",
        symbol: "qt",
        factor: 0.946352946,
      },
      {
        value: "us-gallon",
        label: "US Gallon",
        symbol: "gal",
        factor: 3.785411784,
      },
      {
        value: "imperial-gallon",
        label: "Imperial Gallon",
        symbol: "imp gal",
        factor: 4.54609,
      },
    ],
  },

  speed: {
    label: "Speed",
    defaultFromUnit: "kilometer-per-hour",
    defaultToUnit: "mile-per-hour",
    units: [
      {
        value: "meter-per-second",
        label: "Meter per Second",
        symbol: "m/s",
        factor: 1,
      },
      {
        value: "kilometer-per-hour",
        label: "Kilometer per Hour",
        symbol: "km/h",
        factor: 0.2777777777777778,
      },
      {
        value: "mile-per-hour",
        label: "Mile per Hour",
        symbol: "mph",
        factor: 0.44704,
      },
      {
        value: "foot-per-second",
        label: "Foot per Second",
        symbol: "ft/s",
        factor: 0.3048,
      },
      {
        value: "knot",
        label: "Knot",
        symbol: "kn",
        factor: 0.5144444444444445,
      },
    ],
  },

  time: {
    label: "Time",
    defaultFromUnit: "hour",
    defaultToUnit: "minute",
    units: [
      {
        value: "millisecond",
        label: "Millisecond",
        symbol: "ms",
        factor: 0.001,
      },
      {
        value: "second",
        label: "Second",
        symbol: "s",
        factor: 1,
      },
      {
        value: "minute",
        label: "Minute",
        symbol: "min",
        factor: 60,
      },
      {
        value: "hour",
        label: "Hour",
        symbol: "hr",
        factor: 3600,
      },
      {
        value: "day",
        label: "Day",
        symbol: "day",
        factor: 86_400,
      },
      {
        value: "week",
        label: "Week",
        symbol: "week",
        factor: 604_800,
      },
      {
        value: "month-average",
        label: "Month (Average)",
        symbol: "month",
        factor: 2_629_746,
      },
      {
        value: "year-average",
        label: "Year (Average)",
        symbol: "year",
        factor: 31_556_952,
      },
    ],
  },

  "data-storage": {
    label: "Data Storage",
    defaultFromUnit: "megabyte",
    defaultToUnit: "gigabyte",
    units: [
      {
        value: "bit",
        label: "Bit",
        symbol: "bit",
        factor: 0.125,
      },
      {
        value: "byte",
        label: "Byte",
        symbol: "B",
        factor: 1,
      },
      {
        value: "kilobyte",
        label: "Kilobyte",
        symbol: "KB",
        factor: 1000,
      },
      {
        value: "megabyte",
        label: "Megabyte",
        symbol: "MB",
        factor: 1_000_000,
      },
      {
        value: "gigabyte",
        label: "Gigabyte",
        symbol: "GB",
        factor: 1_000_000_000,
      },
      {
        value: "terabyte",
        label: "Terabyte",
        symbol: "TB",
        factor: 1_000_000_000_000,
      },
      {
        value: "kibibyte",
        label: "Kibibyte",
        symbol: "KiB",
        factor: 1024,
      },
      {
        value: "mebibyte",
        label: "Mebibyte",
        symbol: "MiB",
        factor: 1_048_576,
      },
      {
        value: "gibibyte",
        label: "Gibibyte",
        symbol: "GiB",
        factor: 1_073_741_824,
      },
      {
        value: "tebibyte",
        label: "Tebibyte",
        symbol: "TiB",
        factor: 1_099_511_627_776,
      },
    ],
  },
};

function findUnit(
  category: UnitCategory,
  unitValue: string,
): UnitDefinition {
  const unit = UNIT_CATEGORY_CONFIGS[category].units.find(
    (item) => item.value === unitValue,
  );

  if (!unit) {
    throw new Error(
      `"${unitValue}" is not a supported ${UNIT_CATEGORY_CONFIGS[category].label.toLowerCase()} unit.`,
    );
  }

  return unit;
}

function convertTemperatureToCelsius(
  value: number,
  fromUnit: string,
): number {
  switch (fromUnit) {
    case "celsius":
      return value;

    case "fahrenheit":
      return ((value - 32) * 5) / 9;

    case "kelvin":
      return value - 273.15;

    default:
      throw new Error(
        `"${fromUnit}" is not a supported temperature unit.`,
      );
  }
}

function convertCelsiusToTemperature(
  celsiusValue: number,
  toUnit: string,
): number {
  switch (toUnit) {
    case "celsius":
      return celsiusValue;

    case "fahrenheit":
      return (celsiusValue * 9) / 5 + 32;

    case "kelvin":
      return celsiusValue + 273.15;

    default:
      throw new Error(
        `"${toUnit}" is not a supported temperature unit.`,
      );
  }
}

function validateTemperature(
  value: number,
  unit: string,
): void {
  const absoluteZeroValues: Record<string, number> = {
    celsius: -273.15,
    fahrenheit: -459.67,
    kelvin: 0,
  };

  const absoluteZero = absoluteZeroValues[unit];

  if (
    typeof absoluteZero === "number" &&
    value < absoluteZero
  ) {
    const unitDefinition = findUnit("temperature", unit);

    throw new Error(
      `Temperature cannot be below absolute zero (${absoluteZero} ${unitDefinition.symbol}).`,
    );
  }
}

function convertFactorBasedValue(
  value: number,
  fromUnit: UnitDefinition,
  toUnit: UnitDefinition,
): number {
  if (
    typeof fromUnit.factor !== "number" ||
    typeof toUnit.factor !== "number"
  ) {
    throw new Error(
      "The selected units do not contain valid conversion factors.",
    );
  }

  const baseValue = value * fromUnit.factor;

  return baseValue / toUnit.factor;
}

export function formatConversionResult(value: number): string {
  if (!Number.isFinite(value)) {
    return "";
  }

  if (Object.is(value, -0) || value === 0) {
    return "0";
  }

  const absoluteValue = Math.abs(value);

  if (absoluteValue >= 1_000_000_000_000) {
    return value.toExponential(8).replace(/\.?0+e/, "e");
  }

  if (absoluteValue < 0.000001) {
    return value.toExponential(8).replace(/\.?0+e/, "e");
  }

  return new Intl.NumberFormat("en-US", {
    maximumSignificantDigits: 12,
    useGrouping: true,
  }).format(value);
}

export function getUnitCategoryConfig(
  category: UnitCategory,
): UnitCategoryConfig {
  return UNIT_CATEGORY_CONFIGS[category];
}

export function getUnitsForCategory(
  category: UnitCategory,
): UnitDefinition[] {
  return UNIT_CATEGORY_CONFIGS[category].units;
}

export function getCategoryLabel(
  category: UnitCategory,
): string {
  return UNIT_CATEGORY_CONFIGS[category].label;
}

export function getDefaultUnitsForCategory(
  category: UnitCategory,
): {
  fromUnit: string;
  toUnit: string;
} {
  const config = UNIT_CATEGORY_CONFIGS[category];

  return {
    fromUnit: config.defaultFromUnit,
    toUnit: config.defaultToUnit,
  };
}

export function convertUnit(
  value: number,
  category: UnitCategory,
  fromUnitValue: string,
  toUnitValue: string,
): UnitConversionResult {
  if (!Number.isFinite(value)) {
    throw new Error(
      "Please enter a valid numeric value to convert.",
    );
  }

  const fromUnit = findUnit(category, fromUnitValue);
  const toUnit = findUnit(category, toUnitValue);

  let convertedValue: number;

  if (category === "temperature") {
    validateTemperature(value, fromUnitValue);

    const celsiusValue = convertTemperatureToCelsius(
      value,
      fromUnitValue,
    );

    convertedValue = convertCelsiusToTemperature(
      celsiusValue,
      toUnitValue,
    );
  } else {
    convertedValue = convertFactorBasedValue(
      value,
      fromUnit,
      toUnit,
    );
  }

  if (!Number.isFinite(convertedValue)) {
    throw new Error(
      "The conversion produced a value that is too large to display.",
    );
  }

  return {
    value: convertedValue,
    formattedValue: formatConversionResult(convertedValue),
    fromUnit,
    toUnit,
  };
}