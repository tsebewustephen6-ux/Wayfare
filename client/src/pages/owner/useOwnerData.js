import { useCallback, useEffect, useState } from 'react'
import { useAppContext } from '../../context/AppContext'

export function useOwnerData(path, key) {
  const { api } = useAppContext()
  const [result, setResult] = useState({})
  const refresh = useCallback(async (signal) => {
    try {
      const { data } = await api.get(path, { signal })
      if (!signal?.aborted) setResult({ value: data[key] })
    } catch (error) {
      if (!signal?.aborted) setResult({ error: error.response?.data?.message || error.message })
    }
  }, [api, path, key])
  useEffect(() => {
    const controller = new AbortController()
    refresh(controller.signal)
    return () => controller.abort()
  }, [refresh])
  return { ...result, refresh }
}
