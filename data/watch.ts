import type { SpecRow } from "@/types/watch";

/**
 * Product-level facts.
 *
 * Status legend (shown in the UI next to each row):
 *   verified    a fact you have confirmed
 *   model       measured from, or printed on, the supplied 3D model
 *   placeholder awaiting confirmation (nothing here is invented as fact)
 *
 * The 3D model is the only source used so far. Replace "placeholder" rows with
 * your confirmed values and change their status to "verified".
 */
export const watchData = {
  brand: "Atelier Horloger",
  reference: "Reference 0001",
  tagline: "A mechanical watch, taken apart one piece at a time.",
  /** Dial inscription as printed on the supplied model's dial texture. */
  dialInscription: ["Atelier Horloger", "Automatic", "Swiss Made", "Self-winding"],
  /** Caseback inscription as engraved on the supplied model's caseback texture. */
  casebackInscription: ["Stainless steel", "Swiss made", "Automatic", "Atelier Horloger", "Ref. 0001", "No. 000 000"],
  /** The GLB is authored in unspecified units; millimetres is an assumption. */
  unitsNote: "Dimensions are measured on the 3D model in model units, which appear to be millimetres.",
} as const;

export const specifications: { group: string; rows: SpecRow[] }[] = [
  {
    group: "Identity",
    rows: [
      { label: "Brand", value: "Atelier Horloger", status: "model" },
      { label: "Reference", value: "0001 (engraved on caseback)", status: "model" },
      { label: "Serial number", value: "000 000 (engraved; reads as a placeholder)", status: "placeholder" },
    ],
  },
  {
    group: "Case",
    rows: [
      { label: "Material", value: "Stainless steel (engraved on caseback)", status: "model" },
      { label: "Bezel diameter", value: "40.9 (model units)", status: "model" },
      { label: "Lug to lug", value: "52.4 (model units)", status: "model" },
      { label: "Case thickness", value: "7.9 (model units)", status: "model" },
      { label: "Caseback diameter", value: "35.4 (model units)", status: "model" },
      { label: "Water resistance", value: "Not specified", status: "placeholder" },
    ],
  },
  {
    group: "Dial and display",
    rows: [
      { label: "Dial diameter", value: "34.0 (model units)", status: "model" },
      { label: "Dial inscription", value: "Atelier Horloger, Automatic, Swiss Made, Self-winding", status: "model" },
      { label: "Hands", value: "Hour, minute and centre seconds", status: "model" },
      { label: "Date", value: "Window at 3 o'clock (printed numeral in the model)", status: "model" },
      { label: "Crystal material", value: "Not specified", status: "placeholder" },
    ],
  },
  {
    group: "Movement",
    rows: [
      { label: "Type", value: "Automatic, self-winding (printed on dial and caseback)", status: "model" },
      { label: "Movement body diameter", value: "29.1 (model units)", status: "model" },
      { label: "Jewel count", value: "Not specified (the model contains 10 jewel parts)", status: "placeholder" },
      { label: "Calibre name", value: "Not specified", status: "placeholder" },
      { label: "Power reserve", value: "Not specified", status: "placeholder" },
      { label: "Frequency", value: "Not specified", status: "placeholder" },
    ],
  },
  {
    group: "Bracelet",
    rows: [
      { label: "Construction", value: "30 articulated link groups plus a clasp (as modelled)", status: "model" },
      { label: "Material", value: "Not specified", status: "placeholder" },
      { label: "Clasp type", value: "Not specified", status: "placeholder" },
    ],
  },
];

export const collection = {
  name: "Reference 0001",
  summary:
    "The only reference in this presentation: a stainless steel automatic with a three-hand dial, a date window and a bracelet.",
  facts: ["Automatic", "Date at 3 o'clock", "Stainless steel", "Bracelet"],
} as const;
