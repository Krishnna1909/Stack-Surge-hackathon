export const isValidEmail = (value) => /^\S+@\S+\.\S+$/.test(value.trim())

export const isValidPhone = (value) => /^[6-9]\d{9}$/.test(value.trim())

export const isValidPincode = (value) => /^[1-9]\d{5}$/.test(value.trim())

export function ageOn(dateString, today = new Date()) {
  const dob = new Date(dateString)
  if (!dateString || Number.isNaN(dob.getTime())) return -1
  let age = today.getFullYear() - dob.getFullYear()
  const monthDiff = today.getMonth() - dob.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) age -= 1
  return age
}

export function validateDetails(details) {
  const errors = {}
  if (details.fullName.trim().length < 3) errors.fullName = 'Enter your full name as it appears on your PAN card.'
  const age = ageOn(details.dateOfBirth)
  if (age < 0) errors.dateOfBirth = 'Enter your date of birth.'
  else if (age < 18) errors.dateOfBirth = 'You must be 18 or older to open an account.'
  else if (age > 120) errors.dateOfBirth = 'Check the year of birth.'
  if (!details.occupation) errors.occupation = 'Choose your occupation.'
  if (details.addressLine.trim().length < 5) errors.addressLine = 'Enter your house number and street.'
  if (!details.city.trim()) errors.city = 'Enter your city.'
  if (!details.state) errors.state = 'Choose your state.'
  if (!isValidPincode(details.pincode)) errors.pincode = 'Enter a 6-digit PIN code.'
  return errors
}
