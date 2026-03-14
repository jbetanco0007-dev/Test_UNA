function isValidArray(value) {
  return Array.isArray(value)
}

function isSubmittedAttempt(item) {
  return item && item.status === 'submitted'
}

function safeNumber(value) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function getSubmittedAttempts(attempts = []) {
  if (!isValidArray(attempts)) return []

  return attempts.filter(isSubmittedAttempt)
}

export function getAverageSubmittedScore(attempts = []) {
  const submittedAttempts = getSubmittedAttempts(attempts)

  if (submittedAttempts.length === 0) {
    return '0.00'
  }

  const totalScore = submittedAttempts.reduce((accumulator, item) => {
    return accumulator + safeNumber(item?.score_points)
  }, 0)

  const average = totalScore / submittedAttempts.length

  return average.toFixed(2)
}