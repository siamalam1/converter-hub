const limitedInputs: Record<
  string,
  readonly string[]
> = {
  cad: ["dwf", "dwg"],
  vector: [
    "sk",
    "sk1",
  ],
};

export function isCatalogOnlyInput(
  category: string,
  inputFormat: string,
): boolean {
  return Boolean(
    limitedInputs[category]?.includes(
      inputFormat,
    ),
  );
}

export const catalogOnlyInputCount =
  Object.values(limitedInputs).reduce(
    (total, formats) =>
      total + formats.length,
    0,
  );

export const catalogOnlyInputLabels = [
  "DWF",
  "DWG",
  "SK",
  "SK1",
] as const;
