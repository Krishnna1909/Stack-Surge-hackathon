export const isValidEmail = (value) => /^\S+@\S+\.\S+$/.test(value.trim())

export const isValidPhone = (value) => /^[6-9]\d{9}$/.test(value.trim())
