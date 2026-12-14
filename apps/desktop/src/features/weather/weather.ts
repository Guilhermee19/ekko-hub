import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  type LucideIcon,
} from 'lucide-react'
import type { Forecast, Place, RainAlert, WeatherAlertEvent } from '@/lib/ipc'

export interface Sky {
  label: string
  icon: LucideIcon
}

/** WMO weather code → pt-BR label and icon. */
export function sky(code: number, isDay = true): Sky {
  if (code === 0) return { label: 'Céu limpo', icon: isDay ? Sun : Moon }
  if (code <= 2) return { label: 'Poucas nuvens', icon: isDay ? CloudSun : CloudMoon }
  if (code === 3) return { label: 'Nublado', icon: Cloud }
  if (code === 45 || code === 48) return { label: 'Neblina', icon: CloudFog }
  if (code >= 51 && code <= 57) return { label: 'Garoa', icon: CloudDrizzle }
  if (code === 65 || code === 67) return { label: 'Chuva forte', icon: CloudRain }
  if (code >= 61 && code <= 67) return { label: 'Chuva', icon: CloudRain }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return { label: 'Neve', icon: CloudSnow }
  if (code === 82) return { label: 'Pancadas fortes', icon: CloudRain }
  if (code >= 80 && code <= 81) return { label: 'Pancadas de chuva', icon: CloudRain }
  if (code === 96 || code === 99) return { label: 'Tempestade com granizo', icon: CloudLightning }
  if (code === 95) return { label: 'Tempestade', icon: CloudLightning }
  return { label: 'Nublado', icon: Cloud }
}

export const degrees = (t: number) => `${Math.round(t)}°`

export const hhmm = (ms: number) =>
  new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

/** "São Paulo, SP"-like line for a search result. */
export function placeLabel(p: Place): string {
  return [p.name, p.region, p.country].filter(Boolean).join(', ')
}

/** "Tempestade às 16:00", "Chuva forte agora", "Chuva forte em 40 min". */
export function rainLine(a: RainAlert, now: number): string {
  const what = a.severity === 'storm' ? 'Tempestade' : 'Chuva forte'
  if (a.startMs <= now) return `${what} agora`
  const min = Math.round((a.startMs - now) / 60_000)
  if (min < 60) return `${what} em ${min} min`
  return `${what} às ${hhmm(a.startMs)}`
}

/** "14 mm · 85% · rajadas de 62 km/h · até 18:00" */
export function rainDetail(a: RainAlert): string {
  return [
    `${Math.round(a.precipMm)} mm`,
    a.probability !== null && `${a.probability}% de chance`,
    a.gustKmh >= 40 && `rajadas de ${Math.round(a.gustKmh)} km/h`,
    `até ${hhmm(a.endMs)}`,
  ]
    .filter(Boolean)
    .join(' · ')
}

/** The notch card for a heavy-rain warning. */
export function rainAlertText(e: WeatherAlertEvent, now: number) {
  return {
    label: `Clima · ${e.place}`,
    title: rainLine(e.alert, now),
    detail: rainDetail(e.alert),
  }
}

/** Hours (local, [from, to)) when the pill shows the weather even without rain. */
export const MORNING = [6, 11] as const
const HOUR_MS = 3_600_000

export interface PillWeather {
  temp: number
  code: number
  isDay: boolean
  /** "Poucas nuvens", "chuva forte às 16:00". */
  label: string
  /** A storm within the warning lead time. */
  warn: boolean
}

/**
 * The pill's weather: in the morning always (the day's heavy rain, else the sky), and
 * at any hour while heavy rain is within `leadHours`. Null = nothing to show.
 */
export function pillWeather(
  forecast: Forecast | null,
  now: number,
  leadHours: number,
): PillWeather | null {
  if (!forecast) return null
  const rain = forecast.nextRain && forecast.nextRain.endMs > now ? forecast.nextRain : null
  const soon = rain && rain.startMs - now <= leadHours * HOUR_MS ? rain : null
  const hour = new Date(now).getHours()
  const morning = hour >= MORNING[0] && hour < MORNING[1]
  if (!soon && !morning) return null
  const shown = soon ?? rain
  const label = shown ? lower(rainLine(shown, now)) : sky(forecast.code, forecast.isDay).label
  return {
    temp: forecast.temp,
    code: forecast.code,
    isDay: forecast.isDay,
    label,
    warn: soon?.severity === 'storm',
  }
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
