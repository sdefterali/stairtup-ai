import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Backward compatibility: redirect /projects/new → /onboarding
 */
export default function ProjectCreatePage() {
  const navigate = useNavigate()

  useEffect(() => {
    navigate('/onboarding', { replace: true })
  }, [navigate])

  return null
}
