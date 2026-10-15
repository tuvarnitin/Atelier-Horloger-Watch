import type { ChapterContent } from "@/types/watch";

/**
 * Editorial content for each disassembly chapter, in disassembly order.
 * IDs must match CHAPTER_LAYOUT in lib/watch/animationConfig.ts.
 *
 * - `textStatus: "general"` means the explanation describes mechanical watches in
 *   general. It is NOT a claim about how this specific watch is built.
 * - `specs` rows with status "model" were measured on, or read off, the supplied
 *   3D model (units appear to be millimetres but that is not verified).
 * - No materials, finishes or manufacturing methods are claimed unless the model
 *   itself shows them (the only such fact: "stainless steel" is engraved on the caseback).
 */
export const chapters: ChapterContent[] = [
  {
    id: "crystal",
    name: "Crystal",
    headline: "The clear cover over the dial.",
    overview: "A transparent disc that protects the dial and hands while letting the time be read.",
    how: "It sits above the hands and presses against a gasket, forming the front seal of the case.",
    importance: "Clarity and scratch resistance decide how legible the dial is and how the watch ages.",
    textStatus: "general",
    specs: [
      { label: "Diameter", value: "34.0", status: "model" },
      { label: "Thickness", value: "1.2", status: "model" },
    ],
  },
  {
    id: "crystal-gasket",
    name: "Crystal gasket",
    headline: "The seal beneath the glass.",
    overview: "A thin ring that sits between the crystal and the case.",
    how: "When the crystal is fitted the ring is compressed, closing the path dust and moisture would otherwise take.",
    importance: "Seal quality depends on it, which is why gaskets are routinely replaced at service.",
    textStatus: "general",
    specs: [
      { label: "Diameter", value: "33.3", status: "model" },
      { label: "Thickness", value: "0.4", status: "model" },
    ],
  },
  {
    id: "bezel",
    name: "Bezel",
    headline: "The ring that frames the face.",
    overview: "The outer ring around the crystal, visible from every angle the watch is seen.",
    how: "It frames the crystal and helps hold it against the case. On this model its edge carries a run of 120 repeated ridges.",
    importance: "It sets the watch's visual character and shields the crystal's edge from knocks.",
    textStatus: "general",
    specs: [
      { label: "Diameter", value: "40.9", status: "model" },
      { label: "Thickness", value: "1.6", status: "model" },
      { label: "Edge ridges", value: "120 repeated elements", status: "model" },
    ],
  },
  {
    id: "hands",
    name: "Hands",
    headline: "Three hands, one axis.",
    overview: "The hour, minute and seconds hands that show the time.",
    how: "They turn on a shared centre above the dial. The hour hand turns once per twelve hours, the minute hand once per hour and the seconds hand once per minute.",
    importance: "Their shape and contrast against the dial decide how quickly the time can be read.",
    textStatus: "general",
    specs: [
      { label: "Hands", value: "Hour, minute, seconds", status: "model" },
      { label: "Pieces", value: "8 meshes in total", status: "model" },
    ],
  },
  {
    id: "indices",
    name: "Hour markers",
    headline: "Eleven markers around the dial.",
    overview: "Raised batons that mark the hours, with the 3 o'clock position left for the date.",
    how: "They sit just above the dial surface. In the model each position is built from two meshes.",
    importance: "Markers give the eye fixed reference points, so the time reads at a glance.",
    textStatus: "general",
    specs: [
      { label: "Positions", value: "11", status: "model" },
      { label: "Pieces", value: "22 meshes", status: "model" },
    ],
  },
  {
    id: "date-frame",
    name: "Date frame",
    headline: "A small window at 3 o'clock.",
    overview: "The frame around the date aperture.",
    how: "It trims the opening where the date shows. In this model the date numeral is printed on the dial texture, so there is no separate date disc.",
    importance: "A clean frame keeps the aperture crisp and separates it from the dial.",
    textStatus: "general",
    specs: [
      { label: "Size", value: "4.9 x 4.0", status: "model" },
      { label: "Pieces", value: "4 meshes", status: "model" },
    ],
  },
  {
    id: "dial",
    name: "Dial",
    headline: "The face of the watch.",
    overview: "The disc that carries the markers, the brand and the printed inscriptions.",
    how: "The hands and markers sit above it; the movement sits beneath it. On this model the dial reads Atelier Horloger, Automatic, Swiss Made and Self-winding.",
    importance: "It is most of what you see when you look at the watch, so its legibility and finish matter.",
    textStatus: "general",
    specs: [
      { label: "Diameter", value: "34.0", status: "model" },
      { label: "Thickness", value: "0.6", status: "model" },
      { label: "Inscription", value: "Atelier Horloger / Automatic / Swiss Made / Self-winding", status: "model" },
    ],
  },
  {
    id: "crown-stem",
    name: "Crown and stem",
    headline: "The way in from outside.",
    overview: "The crown is the control on the side of the case; the stem links it to the movement.",
    how: "On a mechanical watch the crown typically winds the mainspring and sets the time. This model has a crown with 28 grip elements and a separate stem; no winding or setting mechanism was found in it.",
    importance: "It is the one part you touch every day.",
    textStatus: "general",
    specs: [
      { label: "Crown", value: "5.9 across, 3.6 long", status: "model" },
      { label: "Stem", value: "3.2 long, 1.8 across", status: "model" },
      { label: "Grip elements", value: "28", status: "model" },
    ],
  },
  {
    id: "caseback",
    name: "Caseback",
    headline: "The sealed back.",
    overview: "The disc that closes the case from behind and protects the movement.",
    how: "It fits against a gasket and is removed for service. On this model it is engraved: stainless steel, Swiss made, automatic, Atelier Horloger, ref. 0001, no. 000 000.",
    importance: "It keeps the movement sealed and carries the watch's identity on the underside.",
    textStatus: "general",
    specs: [
      { label: "Diameter", value: "35.4", status: "model" },
      { label: "Thickness", value: "1.8", status: "model" },
      { label: "Edge ridges", value: "120 repeated elements", status: "model" },
      { label: "Serial number", value: "000 000 (reads as a placeholder)", status: "placeholder" },
    ],
  },
  {
    id: "case-gasket",
    name: "Caseback gasket",
    headline: "The seal at the back.",
    overview: "A ring seal between the case and the caseback.",
    how: "It is compressed when the back is fitted, mirroring the crystal gasket at the front.",
    importance: "Together the two gaskets decide how well the case keeps water and dust out.",
    textStatus: "general",
    specs: [
      { label: "Diameter", value: "34.7", status: "model" },
      { label: "Thickness", value: "0.9", status: "model" },
    ],
  },
  {
    id: "rotor",
    name: "Rotor",
    headline: "The weight that winds the watch.",
    overview: "A half-disc weight that swings freely as the wrist moves.",
    how: "In an automatic watch the rotor's swing is geared down to wind the mainspring. In this model the rotor is present, but the winding gears and mainspring are not modelled as separate parts.",
    importance: "It is why an automatic watch keeps running without manual winding.",
    textStatus: "general",
    specs: [
      { label: "Extent", value: "21.9 x 18.8", status: "model" },
      { label: "Thickness", value: "0.9", status: "model" },
      { label: "Pieces", value: "2 meshes", status: "model" },
    ],
  },
  {
    id: "balance-wheel",
    name: "Balance wheel",
    headline: "The part that keeps the beat.",
    overview: "A small wheel that swings back and forth to divide time into equal steps.",
    how: "In a mechanical watch the balance, with its spring, sets the rate, and an escapement releases the gear train once per swing. No separate escapement was found in this model.",
    importance: "Its steadiness is what accuracy ultimately rests on.",
    textStatus: "general",
    specs: [
      { label: "Diameter", value: "7.1", status: "model" },
      { label: "Pieces", value: "4 meshes", status: "model" },
    ],
  },
  {
    id: "gear-train",
    name: "Gear train",
    headline: "Four gears in a row.",
    overview: "Toothed wheels that pass motion through the movement.",
    how: "A gear train carries the movement's power onward and sets the speed relationships between the hands. The model names the parts gear 1 to gear 4 without saying what each does, so no ratios are stated here.",
    importance: "The ratios between wheels are what turn one steady beat into a minute, an hour and twelve hours.",
    textStatus: "general",
    specs: [
      { label: "Gear 1", value: "10.4 across", status: "model" },
      { label: "Gear 2", value: "7.2 across", status: "model" },
      { label: "Gear 3", value: "8.8 across", status: "model" },
      { label: "Gear 4", value: "5.2 across", status: "model" },
    ],
  },
  {
    id: "jewels",
    name: "Jewels",
    headline: "Ten small bearings.",
    overview: "Hard stones set in the movement where pivots turn.",
    how: "Jewel bearings reduce friction and wear at pivot points. The model contains 10 jewel parts with gold-coloured settings; that is a count of modelled parts, not a stated specification of the watch.",
    importance: "Low friction at the pivots keeps the movement running smoothly for longer.",
    textStatus: "general",
    specs: [
      { label: "Parts in model", value: "10", status: "model" },
      { label: "Spread", value: "17.0 x 15.0", status: "model" },
    ],
  },
  {
    id: "main-plate",
    name: "Main plate",
    headline: "The foundation plate.",
    overview: "A thin disc that holds the movement's parts in position.",
    how: "In many movements a main plate is the base that wheels and bridges are fixed to. Here it is a thin disc built from 7 meshes.",
    importance: "Accurate positioning of every pivot depends on it.",
    textStatus: "general",
    specs: [
      { label: "Diameter", value: "28.0", status: "model" },
      { label: "Thickness", value: "0.2", status: "model" },
      { label: "Pieces", value: "7 meshes", status: "model" },
    ],
  },
  {
    id: "movement-body",
    name: "Movement body",
    headline: "The core that sits in the case.",
    overview: "The main body of the movement, which carries the other movement parts.",
    how: "It sits inside the case, between the dial and the caseback. The dial and caseback both name the movement type: automatic, self-winding.",
    importance: "It is the engine of the watch: everything visible on the dial is driven from here.",
    textStatus: "general",
    specs: [
      { label: "Diameter", value: "29.1", status: "model" },
      { label: "Thickness", value: "3.7", status: "model" },
      { label: "Type", value: "Automatic (printed on dial)", status: "model" },
    ],
  },
  {
    id: "case",
    name: "Case",
    headline: "What remains.",
    overview: "The case is the one part that never moves: the datum every other piece is measured from.",
    how: "It houses and protects the movement and carries the lugs and the bars that hold the bracelet. Its engraving, stainless steel, is the only material the model states.",
    importance: "Everything else is built into it, and the case is what the wrist feels.",
    textStatus: "general",
    specs: [
      { label: "Lug to lug", value: "52.4", status: "model" },
      { label: "Thickness", value: "7.9", status: "model" },
      { label: "Pieces", value: "20 meshes", status: "model" },
    ],
  },
];

export const overviewContent = {
  name: "Exploded view",
  headline: "Seventeen pieces, laid out in order.",
  body: "Face side to the left, movement and caseback to the right, with the crown lifted out above. Scroll on to see how the movement works, or keep going to put everything back together.",
};

export const introContent = {
  name: "Assembled",
  headline: "The watch, whole.",
  body: "Every component below is a separate part in the supplied 3D model. Scroll to take it apart from the crystal outward.",
};
