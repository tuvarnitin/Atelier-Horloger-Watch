/**
 * Shared types for the watch experience.
 *
 * Editorial copy (data/components.ts), animation layout (lib/watch/animationConfig.ts)
 * and runtime resolution (lib/watch/componentRegistry.ts) are deliberately separate:
 * you can rewrite copy without touching animation values and vice versa.
 */

export type Vec3 = [number, number, number];

/**
 * Where a piece of content comes from.
 *  - "verified":    a product fact you have confirmed (put these in data/watch.ts)
 *  - "model":       measured from, or printed on, the supplied 3D model
 *  - "general":     general horology explanation, NOT a claim about this specific watch
 *  - "placeholder": awaiting confirmation; shown with a visible marker
 */
export type ContentStatus = "verified" | "model" | "general" | "placeholder";

export interface SpecRow {
  label: string;
  value: string;
  status: ContentStatus;
}

export interface ChapterContent {
  /** Stable ID. Must match an entry in animationConfig CHAPTER_LAYOUT. */
  id: string;
  name: string;
  /** Short editorial headline for the panel. */
  headline: string;
  overview: string;
  /** How it works / how it interacts with neighbouring parts. */
  how: string;
  /** Why the component matters. */
  importance: string;
  /** Only filled when the material or finishing is actually known. */
  material?: string;
  specs: SpecRow[];
  /** Status of the narrative text (overview / how / importance). */
  textStatus: ContentStatus;
}

/**
 * Animation layout for one chapter. All values are in MODEL units
 * (the supplied GLB appears to be authored in millimetres; this is not verified).
 */
export interface ChapterLayout {
  id: string;
  /**
   * Node names to move. Resolved as direct children of the model root first,
   * then as any descendant (for example "hour_hand" lives inside "hands").
   */
  nodes: string[];
  /** Exploded displacement per node name, relative to its original position. */
  offsets: Record<string, Vec3>;
  /** Exploded centre of the chapter in model space; the camera looks here. */
  focus: Vec3;
  /** Model-space anchor for the SVG annotation (exploded state). */
  anchor: Vec3;
  /** Horizontal field of view the camera should fit, in model units. */
  frameWidth: number;
}

export interface CameraKeyframe {
  focus: Vec3;
  frameWidth: number;
  /** Horizontal screen offset of the focus point, in half-widths (-1..1). */
  nx: number;
}
