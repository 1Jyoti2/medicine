/**
 * Localization helpers for dynamic backend/mock result data.
 * Keeps canonical English names intact for routes, API lookups, and JSON export.
 */

import localizedPlants from '../data/localizedPlants.js'
import localizedMedicines, { localizedHistoryNames } from '../data/localizedMedicines.js'

function findPlantTranslation(plant, language) {
  if (!plant || !language || language === 'en') return null
  const candidates = [plant.scientificName, plant.name]
    .filter(Boolean)
    .map((s) => String(s).trim().toLowerCase())

  for (const key of candidates) {
    if (localizedPlants[key]?.[language]) {
      return localizedPlants[key][language]
    }
  }
  for (const [entryKey, langs] of Object.entries(localizedPlants)) {
    if (langs[language] && candidates.some((c) => c.includes(entryKey) || entryKey.includes(c))) {
      return langs[language]
    }
  }
  return null
}

function findMedicineTranslation(medicine, language) {
  if (!medicine || !language || language === 'en') return null
  const candidates = [medicine.name, medicine.genericName]
    .filter(Boolean)
    .map((s) => String(s).trim().toLowerCase())

  for (const key of candidates) {
    if (localizedMedicines[key]?.[language]) {
      return localizedMedicines[key][language]
    }
  }
  for (const [entryKey, langs] of Object.entries(localizedMedicines)) {
    if (langs[language] && candidates.some((c) => c.includes(entryKey) || entryKey.includes(c))) {
      return langs[language]
    }
  }
  return null
}

export function localizePlant(plant, language) {
  if (!plant) return plant
  const tr = findPlantTranslation(plant, language)
  if (!tr) return plant

  return {
    ...plant,
    name: tr.name ?? plant.name,
    family: tr.family ?? plant.family,
    nativeRegion: tr.nativeRegion ?? plant.nativeRegion,
    partsUsed: tr.partsUsed ?? plant.partsUsed,
    description: tr.description ?? plant.description,
    uses: tr.uses ?? plant.uses,
    activeCompounds: tr.activeCompounds ?? plant.activeCompounds,
    precautions: tr.precautions ?? plant.precautions,
    sideEffects: tr.sideEffects ?? plant.sideEffects,
    storage: tr.storage ?? plant.storage,
    remedies: tr.remedies ?? plant.remedies,
  }
}

export function localizeRemedies(plant, remedies, language) {
  if (!Array.isArray(remedies)) return []
  const tr = findPlantTranslation(plant, language)
  if (tr?.remedies?.length) return tr.remedies
  return remedies
}

export function localizeMedicine(medicine, language) {
  if (!medicine) return medicine
  const tr = findMedicineTranslation(medicine, language)
  if (!tr) return medicine

  return {
    ...medicine,
    name: tr.name ?? medicine.name,
    genericName: tr.genericName ?? medicine.genericName,
    category: tr.category ?? medicine.category,
    storage: tr.storage ?? medicine.storage,
    description: tr.description ?? medicine.description,
    uses: tr.uses ?? medicine.uses,
    sideEffects: tr.sideEffects ?? medicine.sideEffects,
    precautions: tr.precautions ?? medicine.precautions,
  }
}

export function localizeHistoryName(entry, language) {
  if (!entry?.name || !language || language === 'en') return entry?.name ?? ''
  const key = String(entry.name).trim().toLowerCase()

  if (entry.type === 'Leaf') {
    return localizedPlants[key]?.[language]?.name ?? entry.name
  }
  if (entry.type === 'Tablet') {
    return (
      localizedMedicines[key]?.[language]?.name ??
      localizedHistoryNames[key]?.[language] ??
      entry.name
    )
  }
  return entry.name
}

export function formatLocalizedDate(value, locale = 'en-IN', options) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return options ? date.toLocaleString(locale, options) : date.toLocaleString(locale)
}

