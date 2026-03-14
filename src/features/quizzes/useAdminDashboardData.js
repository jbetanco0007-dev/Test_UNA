import { useCallback, useEffect, useRef, useState } from 'react'
import {
  getAllEncounterTests,
  updateEncounterTest,
} from './quizzes.admin.service'
import { getQuizAttemptsReport } from './quizzes.results.service'
import { getQuizAnalyticsDashboard } from './quizzes.analytics.service'

function getErrorMessage(error, fallbackMessage) {
  if (error instanceof Error && error.message?.trim()) {
    return error.message
  }

  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message
  }

  return fallbackMessage
}

function useAdminDashboardData() {
  const [tests, setTests] = useState([])
  const [attempts, setAttempts] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')

  const isMountedRef = useRef(true)

  const loadTests = useCallback(async () => {
    const testsData = await getAllEncounterTests()

    if (!isMountedRef.current) return []

    const safeTests = Array.isArray(testsData) ? testsData : []
    setTests(safeTests)
    return safeTests
  }, [])

  const loadAttempts = useCallback(async () => {
    const attemptsData = await getQuizAttemptsReport()

    if (!isMountedRef.current) return []

    const safeAttempts = Array.isArray(attemptsData) ? attemptsData : []
    setAttempts(safeAttempts)
    return safeAttempts
  }, [])

  const loadAnalytics = useCallback(async () => {
    const analyticsData = await getQuizAnalyticsDashboard()

    if (!isMountedRef.current) return null

    const safeAnalytics = analyticsData || null
    setAnalytics(safeAnalytics)
    return safeAnalytics
  }, [])

  const loadPageData = useCallback(async () => {
    if (isMountedRef.current) {
      setLoading(true)
      setPageError('')
    }

    try {
      await Promise.all([loadTests(), loadAttempts(), loadAnalytics()])
    } catch (error) {
      if (!isMountedRef.current) return

      setPageError(
        getErrorMessage(error, 'No se pudieron cargar los datos del panel')
      )
    } finally {
      if (isMountedRef.current) {
        setLoading(false)
      }
    }
  }, [loadTests, loadAttempts, loadAnalytics])

  useEffect(() => {
    isMountedRef.current = true
    loadPageData()

    return () => {
      isMountedRef.current = false
    }
  }, [loadPageData])

  const reloadTests = useCallback(async () => {
    if (isMountedRef.current) {
      setPageError('')
    }

    try {
      return await loadTests()
    } catch (error) {
      if (!isMountedRef.current) return []

      setPageError(getErrorMessage(error, 'No se pudieron cargar los tests'))
      return []
    }
  }, [loadTests])

  const reloadAttempts = useCallback(async () => {
    if (isMountedRef.current) {
      setPageError('')
    }

    try {
      return await loadAttempts()
    } catch (error) {
      if (!isMountedRef.current) return []

      setPageError(getErrorMessage(error, 'No se pudieron cargar los intentos'))
      return []
    }
  }, [loadAttempts])

  const reloadAnalytics = useCallback(async () => {
    if (isMountedRef.current) {
      setPageError('')
    }

    try {
      return await loadAnalytics()
    } catch (error) {
      if (!isMountedRef.current) return null

      setPageError(getErrorMessage(error, 'No se pudo cargar la analítica'))
      return null
    }
  }, [loadAnalytics])

  const handleSave = useCallback(
    async (testId, form) => {
      if (isMountedRef.current) {
        setPageError('')
      }

      try {
        const updatedTest = await updateEncounterTest(testId, form)

        if (isMountedRef.current && updatedTest) {
          setTests((current) =>
            current.map((item) => {
              const currentId = item?.test_id ?? item?.id
              const updatedId = updatedTest?.test_id ?? updatedTest?.id

              return currentId === updatedId ? updatedTest : item
            })
          )
        }

        await reloadAnalytics()

        return updatedTest
      } catch (error) {
        if (!isMountedRef.current) return null

        setPageError(
          getErrorMessage(
            error,
            'No se pudo guardar la configuración del test'
          )
        )

        throw error
      }
    },
    [reloadAnalytics]
  )

  return {
    tests,
    attempts,
    analytics,
    loading,
    pageError,
    handleSave,
    reload: loadPageData,
    reloadTests,
    reloadAttempts,
    reloadAnalytics,
  }
}

export default useAdminDashboardData