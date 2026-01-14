// Blood type compatibility matrix and matching algorithms
export interface BloodCompatibility {
  canReceiveFrom: string[]
  canDonateTo: string[]
}

export const BLOOD_COMPATIBILITY: Record<string, BloodCompatibility> = {
  "A+": {
    canReceiveFrom: ["A+", "A-", "O+", "O-"],
    canDonateTo: ["A+", "AB+"],
  },
  "A-": {
    canReceiveFrom: ["A-", "O-"],
    canDonateTo: ["A+", "A-", "AB+", "AB-"],
  },
  "B+": {
    canReceiveFrom: ["B+", "B-", "O+", "O-"],
    canDonateTo: ["B+", "AB+"],
  },
  "B-": {
    canReceiveFrom: ["B-", "O-"],
    canDonateTo: ["B+", "B-", "AB+", "AB-"],
  },
  "AB+": {
    canReceiveFrom: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    canDonateTo: ["AB+"],
  },
  "AB-": {
    canReceiveFrom: ["A-", "B-", "AB-", "O-"],
    canDonateTo: ["AB+", "AB-"],
  },
  "O+": {
    canReceiveFrom: ["O+", "O-"],
    canDonateTo: ["A+", "B+", "AB+", "O+"],
  },
  "O-": {
    canReceiveFrom: ["O-"],
    canDonateTo: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
  },
}

export function getCompatibleBloodTypes(patientBloodType: string): string[] {
  return BLOOD_COMPATIBILITY[patientBloodType]?.canReceiveFrom || []
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export interface BloodSearchCriteria {
  bloodType: string
  quantity: number
  urgency: "low" | "medium" | "high" | "critical"
  hospitalLat: number
  hospitalLon: number
  maxDistance?: number
}

export interface BloodSearchResult {
  bloodBankId: string
  bloodBankName: string
  availableUnits: number
  distance: number
  estimatedDeliveryTime: number
  priority: number
}

export function calculateSearchPriority(
  distance: number,
  availableUnits: number,
  urgency: string,
  expirationDays: number,
): number {
  let priority = 100

  // Distance factor (closer is better)
  priority -= distance * 0.5

  // Availability factor
  priority += Math.min(availableUnits * 2, 20)

  // Urgency factor
  const urgencyMultiplier = {
    critical: 50,
    high: 30,
    medium: 15,
    low: 5,
  }
  priority += urgencyMultiplier[urgency as keyof typeof urgencyMultiplier] || 0

  // Expiration factor (units expiring soon get lower priority unless critical)
  if (expirationDays < 7 && urgency !== "critical") {
    priority -= (7 - expirationDays) * 3
  }

  return Math.max(priority, 0)
}
