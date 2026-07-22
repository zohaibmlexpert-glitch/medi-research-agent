import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import SearchPage from '@/pages/SearchPage'
import Copilot from '@/pages/Copilot'
import KnowledgeGraph from '@/pages/KnowledgeGraph'
import LiteratureReview from '@/pages/LiteratureReview'
import Contradictions from '@/pages/Contradictions'
import Hypotheses from '@/pages/Hypotheses'
import Analytics from '@/pages/Analytics'
import Timeline from '@/pages/Timeline'
import ResearchAgent from '@/pages/ResearchAgent'
import UploadPage from '@/pages/UploadPage'

function PrivateRoutes() {
  return (
    <ProtectedRoute>
      <Routes>
        <Route path="/"                  element={<Dashboard />} />
        <Route path="/search"            element={<SearchPage />} />
        <Route path="/copilot"           element={<Copilot />} />
        <Route path="/knowledge-graph"   element={<KnowledgeGraph />} />
        <Route path="/literature-review" element={<LiteratureReview />} />
        <Route path="/contradictions"    element={<Contradictions />} />
        <Route path="/hypotheses"        element={<Hypotheses />} />
        <Route path="/analytics"         element={<Analytics />} />
        <Route path="/timeline"          element={<Timeline />} />
        <Route path="/agent"             element={<ResearchAgent />} />
        <Route path="/upload"            element={<UploadPage />} />
        <Route path="*"                  element={<Navigate to="/" replace />} />
      </Routes>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*"     element={<PrivateRoutes />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
