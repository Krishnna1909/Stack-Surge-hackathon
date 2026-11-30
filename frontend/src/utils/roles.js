export function homePathFor(user) {
  if (!user) return '/login'
  return user.role === 'EMPLOYEE' ? '/employee' : '/dashboard'
}
