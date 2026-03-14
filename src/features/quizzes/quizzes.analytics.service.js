import { getQuizAttemptsReport } from './quizzes.results.service'

function safeNumber(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function normalizeText(value, fallback = '—') {
  const normalized = String(value ?? '').trim()
  return normalized || fallback
}

function normalizeAttempt(attempt) {
  const safeAttempt =
    attempt && typeof attempt === 'object' && !Array.isArray(attempt)
      ? attempt
      : {}

  return {
    ...safeAttempt,
    id: safeAttempt.id ?? null,
    test_id: safeAttempt.test_id ?? null,
    student_id: safeAttempt.student_id ?? null,
    status: normalizeText(safeAttempt.status, ''),
    student_nombre: normalizeText(safeAttempt.student_nombre),
    student_name: normalizeText(safeAttempt.student_name),
    student_email: normalizeText(safeAttempt.student_email),
    student_carrera: normalizeText(safeAttempt.student_carrera),
    student_grupo: normalizeText(safeAttempt.student_grupo),
    student_turno: normalizeText(safeAttempt.student_turno),
    test_title: normalizeText(safeAttempt.test_title),
    encounter_title: normalizeText(safeAttempt.encounter_title),
    max_score: safeNumber(safeAttempt.max_score, 5),
    score_points: safeNumber(safeAttempt.score_points, 0),
    score_percent: safeNumber(safeAttempt.score_percent, 0),
    correct_count: safeNumber(safeAttempt.correct_count, 0),
    incorrect_count: safeNumber(safeAttempt.incorrect_count, 0),
    unanswered_count: safeNumber(safeAttempt.unanswered_count, 0),
    started_at: safeAttempt.started_at ?? null,
  }
}

function buildStudentKey(attempt) {
  return (
    attempt.student_id ||
    `${normalizeText(attempt.student_email)}-${normalizeText(
      attempt.student_nombre !== '—' ? attempt.student_nombre : attempt.student_name
    )}`
  )
}

function buildGroupKey(attempt) {
  const carrera = normalizeText(attempt.student_carrera)
  const grupo = normalizeText(attempt.student_grupo)
  const turno = normalizeText(attempt.student_turno)
  return `${carrera} · ${grupo} · ${turno}`
}

function pickBestAttempt(current, next) {
  if (!current) return next

  if (next.score_points > current.score_points) return next
  if (next.score_points < current.score_points) return current

  if (next.score_percent > current.score_percent) return next
  if (next.score_percent < current.score_percent) return current

  if (next.correct_count > current.correct_count) return next
  if (next.correct_count < current.correct_count) return current

  const currentDate = new Date(current.started_at || 0).getTime()
  const nextDate = new Date(next.started_at || 0).getTime()

  return nextDate > currentDate ? next : current
}

function finalizeAverage(total, count) {
  if (!Number.isFinite(total) || !Number.isFinite(count) || count <= 0) {
    return 0
  }

  return Number((total / count).toFixed(2))
}

function finalizePercentage(part, total) {
  if (!Number.isFinite(part) || !Number.isFinite(total) || total <= 0) {
    return 0
  }

  return Number(((part / total) * 100).toFixed(2))
}

export async function getQuizAnalyticsDashboard() {
  const rawAttempts = await getQuizAttemptsReport()
  const attempts = Array.isArray(rawAttempts)
    ? rawAttempts.map(normalizeAttempt)
    : []

  const submittedAttempts = attempts.filter((item) =>
    ['submitted', 'expired'].includes(item.status)
  )

  const totals = {
    totalAttempts: attempts.length,
    totalCompletedAttempts: submittedAttempts.length,
    totalStudents: 0,
    totalGroups: 0,
    averageScorePoints: 0,
    averageScorePercent: 0,
    approvalRate: 0,
    topScore: 0,
  }

  const bestAttemptByStudent = new Map()
  const groupMap = new Map()
  const testMap = new Map()
  const questionPlaceholder = []

  let totalScorePoints = 0
  let totalScorePercent = 0
  let approvedCount = 0

  for (const attempt of submittedAttempts) {
    const studentKey = buildStudentKey(attempt)
    const bestAttempt = bestAttemptByStudent.get(studentKey)
    bestAttemptByStudent.set(studentKey, pickBestAttempt(bestAttempt, attempt))

    const groupKey = buildGroupKey(attempt)
    const currentGroup = groupMap.get(groupKey) || {
      key: groupKey,
      carrera: normalizeText(attempt.student_carrera),
      grupo: normalizeText(attempt.student_grupo),
      turno: normalizeText(attempt.student_turno),
      attempts: 0,
      totalScorePoints: 0,
      totalScorePercent: 0,
      approved: 0,
      students: new Set(),
    }

    currentGroup.attempts += 1
    currentGroup.totalScorePoints += attempt.score_points
    currentGroup.totalScorePercent += attempt.score_percent
    currentGroup.students.add(studentKey)

    if (attempt.score_points >= 3) {
      currentGroup.approved += 1
    }

    groupMap.set(groupKey, currentGroup)

    const testKey = attempt.test_id || normalizeText(attempt.test_title)
    const currentTest = testMap.get(testKey) || {
      test_id: attempt.test_id,
      test_title: normalizeText(attempt.test_title),
      encounter_title: normalizeText(attempt.encounter_title),
      max_score: attempt.max_score,
      attempts: 0,
      totalScorePoints: 0,
      totalScorePercent: 0,
      approved: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      totalUnanswered: 0,
    }

    currentTest.attempts += 1
    currentTest.totalScorePoints += attempt.score_points
    currentTest.totalScorePercent += attempt.score_percent
    currentTest.totalCorrect += attempt.correct_count
    currentTest.totalIncorrect += attempt.incorrect_count
    currentTest.totalUnanswered += attempt.unanswered_count

    if (attempt.score_points >= 3) {
      currentTest.approved += 1
    }

    testMap.set(testKey, currentTest)

    totalScorePoints += attempt.score_points
    totalScorePercent += attempt.score_percent

    if (attempt.score_points >= 3) {
      approvedCount += 1
    }
  }

  const studentRanking = Array.from(bestAttemptByStudent.values())
    .map((attempt) => ({
      student_id: attempt.student_id,
      student_nombre:
        attempt.student_nombre !== '—' ? attempt.student_nombre : attempt.student_name,
      student_email: normalizeText(attempt.student_email),
      student_carrera: normalizeText(attempt.student_carrera),
      student_grupo: normalizeText(attempt.student_grupo),
      student_turno: normalizeText(attempt.student_turno),
      score_points: attempt.score_points,
      score_percent: attempt.score_percent,
      correct_count: attempt.correct_count,
      incorrect_count: attempt.incorrect_count,
      unanswered_count: attempt.unanswered_count,
      test_title: normalizeText(attempt.test_title),
      encounter_title: normalizeText(attempt.encounter_title),
    }))
    .sort((a, b) => {
      if (b.score_points !== a.score_points) return b.score_points - a.score_points
      if (b.score_percent !== a.score_percent) return b.score_percent - a.score_percent
      return b.correct_count - a.correct_count
    })

  const groupPerformance = Array.from(groupMap.values())
    .map((group) => ({
      key: group.key,
      carrera: group.carrera,
      grupo: group.grupo,
      turno: group.turno,
      students: group.students.size,
      attempts: group.attempts,
      average_score_points: finalizeAverage(group.totalScorePoints, group.attempts),
      average_score_percent: finalizeAverage(group.totalScorePercent, group.attempts),
      approval_rate: finalizePercentage(group.approved, group.attempts),
    }))
    .sort((a, b) => {
      if (b.average_score_points !== a.average_score_points) {
        return b.average_score_points - a.average_score_points
      }
      return b.average_score_percent - a.average_score_percent
    })

  const testPerformance = Array.from(testMap.values())
    .map((test) => ({
      test_id: test.test_id,
      test_title: test.test_title,
      encounter_title: test.encounter_title,
      max_score: test.max_score,
      attempts: test.attempts,
      average_score_points: finalizeAverage(test.totalScorePoints, test.attempts),
      average_score_percent: finalizeAverage(test.totalScorePercent, test.attempts),
      approval_rate: finalizePercentage(test.approved, test.attempts),
      average_correct: finalizeAverage(test.totalCorrect, test.attempts),
      average_incorrect: finalizeAverage(test.totalIncorrect, test.attempts),
      average_unanswered: finalizeAverage(test.totalUnanswered, test.attempts),
    }))
    .sort((a, b) => {
      if (b.average_score_points !== a.average_score_points) {
        return b.average_score_points - a.average_score_points
      }
      return b.average_score_percent - a.average_score_percent
    })

  totals.totalStudents = studentRanking.length
  totals.totalGroups = groupPerformance.length
  totals.averageScorePoints = finalizeAverage(
    totalScorePoints,
    submittedAttempts.length
  )
  totals.averageScorePercent = finalizeAverage(
    totalScorePercent,
    submittedAttempts.length
  )
  totals.approvalRate = finalizePercentage(
    approvedCount,
    submittedAttempts.length
  )
  totals.topScore = studentRanking.length > 0 ? studentRanking[0].score_points : 0

  return {
    totals,
    studentRanking,
    groupPerformance,
    testPerformance,
    questionInsights: questionPlaceholder,
    attempts,
  }
}