import Catalog from '@/pages/Catalog'
import { Routes, Route, Navigate } from 'react-router'
import Home from '@/pages/Home'
import Settings from '@/pages/Settings'
import { NewSession, Players } from '@/pages/Session'
import Draw from '@/pages/Draw'
import Result, { PlayerSummary } from '@/pages/Result'
import { History, Ranking } from '@/pages/History'

export default function Router() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/player/:playerId" element={<PlayerSummary />} />
      <Route path="/new" element={<NewSession />} />
      <Route path="/players" element={<Players />} />
      <Route path="/draw" element={<Draw />} />
      <Route path="/result" element={<Result />} />
      <Route path="/result/theme" element={<Result theme />} />
      <Route path="/ranking/:id" element={<Ranking />} />
      <Route path="/ranking/:id/round/:index" element={<Result />} />
      <Route
        path="/ranking/:id/round/:index/theme"
        element={<Result theme />}
      />
      <Route path="/catalog" element={<Catalog />} />
      <Route path="/history" element={<History />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
