// Mirrors crates/ekko-core/src/modes.rs.

export type PanelSize = 'compact' | 'normal' | 'large'
export type DockIdle = 'tab' | 'minimal'
export type VoicePosition = 'top' | 'bottom'

export interface DockSettings {
  /** Tab center along the edge, as a fraction of the height (0.5 = middle). */
  offset: number
  size: PanelSize
  openOn: 'hover' | 'click'
  hoverDelayMs: number
  /** Slide animation, 0..1000 ms. */
  openMs: number
  idle: DockIdle
  /** Tab size multiplier (0.8..1.5). */
  tabScale: number
}

export interface OrbSettings {
  /** Bubble size multiplier (0.7..1.5); the window grows with it. */
  scale: number
  /** Opacity while nothing happens and the mouse is away (0.3..1). */
  idleOpacity: number
}

export interface TaskbarSettings {
  /** Widget width, px (180..420). */
  width: number
  showMusic: boolean
  showControls: boolean
}

export interface HubSettings {
  showFace: boolean
  alwaysOnTop: boolean
}

export interface VoiceSettings {
  position: VoicePosition
  /** How long the capsule stays after Ekko goes quiet, 2..15 s. */
  hideAfterSeconds: number
}

export interface ModesSettings {
  dock: DockSettings
  orb: OrbSettings
  taskbar: TaskbarSettings
  hub: HubSettings
  voice: VoiceSettings
  /** Popover opened from the tray icon, the orb and the taskbar widget. */
  panelSize: PanelSize
}

export const MODES_LIMITS = {
  dockTabScale: [0.8, 1.5],
  orbScale: [0.7, 1.5],
  orbIdleOpacity: [0.3, 1],
  taskbarWidth: [180, 420],
  voiceHideAfterSeconds: [2, 15],
} as const

export const DEFAULT_MODES: ModesSettings = {
  dock: {
    offset: 0.5,
    size: 'normal',
    openOn: 'hover',
    hoverDelayMs: 120,
    openMs: 300,
    idle: 'tab',
    tabScale: 1,
  },
  orb: { scale: 1, idleOpacity: 1 },
  taskbar: { width: 280, showMusic: true, showControls: true },
  hub: { showFace: true, alwaysOnTop: false },
  voice: { position: 'bottom', hideAfterSeconds: 4 },
  panelSize: 'normal',
}

/** Popover size, px (same table as `PanelSize::popover`). */
export const POPOVER_SIZE: Record<PanelSize, { w: number; h: number }> = {
  compact: { w: 360, h: 520 },
  normal: { w: 400, h: 580 },
  large: { w: 460, h: 660 },
}

/** Dock strip width, px (same table as `PanelSize::dock_width`). */
export const DOCK_WIDTH: Record<PanelSize, number> = { compact: 340, normal: 400, large: 480 }

/** Orb window side at scale 1, px. */
export const ORB_WINDOW = 96
