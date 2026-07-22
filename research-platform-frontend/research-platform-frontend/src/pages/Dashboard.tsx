/**
 * Smart dashboard router — shows Researcher or Scientist dashboard based on role
 */
import { useAuth } from '@/context/AuthContext'
import ResearcherDashboard from './ResearcherDashboard'
import ScientistDashboard from './ScientistDashboard'

export default function Dashboard() {
  const { user } = useAuth()
  return user?.role === 'scientist' ? <ScientistDashboard /> : <ResearcherDashboard />
}
