
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Auth from './pages/auth/Auth'
import Dashboard from './pages/dashboard/Dashboard'
import Usuarios from './pages/usuarios/Usuarios'
import Pacientes from './pages/pacientes/Pacientes'
import Consultas from './pages/consultas/Consultas'
import { AuthProvider, useAuth } from './contexts/AuthSession'

function AppRoutes() {
  const { user, logout } = useAuth()
  const isAdmin = user?.perfil === 'Administrador'

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Auth />}
      />

      <Route
        path="/cadastro"
        element={user ? <Navigate to="/dashboard" replace /> : <Auth mode="register" />}
      />

      <Route
        element={
          user
            ? <Layout user={user} onLogout={logout} isAdmin={isAdmin} />
            : <Navigate to="/login" replace />
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="pacientes" element={<Pacientes />} />
        <Route path="consultas" element={<Consultas />} />
        <Route
          path="usuarios"
          element={isAdmin ? <Usuarios /> : <Navigate to="/dashboard" replace />}
        />
        <Route
          path="*"
          element={
            <section>
              <h1>Página não encontrada</h1>
              <p>Escolha uma opção no menu para continuar.</p>
            </section>
          }
        />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
