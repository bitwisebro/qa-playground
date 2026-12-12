import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './app/Layout'
import { ResetProvider } from './app/ResetProvider'
import { ThemeProvider } from './app/theme'
import { About } from './pages/About'
import { Hub } from './pages/Hub'
import { NotFound } from './pages/NotFound'
import { FormsLab } from './modules/forms/FormsLab'

/** '/qa-playground/' in production, '/qa-playground/' in dev too. Never a bare '/'. */
const BASENAME = import.meta.env.BASE_URL.replace(/\/+$/, '')

export function App() {
  return (
    <ThemeProvider>
      <ResetProvider>
        <BrowserRouter basename={BASENAME}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Hub />} />
              <Route path="modules/forms" element={<FormsLab />} />
              <Route path="about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ResetProvider>
    </ThemeProvider>
  )
}
