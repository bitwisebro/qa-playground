import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './app/Layout'
import { ResetProvider } from './app/ResetProvider'
import { ThemeProvider } from './app/theme'
import { About } from './pages/About'
import { Challenges } from './pages/Challenges'
import { Hub } from './pages/Hub'
import { NotFound } from './pages/NotFound'
import { FormsLab } from './modules/forms/FormsLab'
import { AuthLab } from './modules/auth/AuthLab'
import { AccountPage } from './modules/auth/AccountPage'
import { TablesLab } from './modules/tables/TablesLab'
import { LocatorsLab } from './modules/locators/LocatorsLab'
import { AsyncLab } from './modules/async/AsyncLab'
import { ElementsLab } from './modules/elements/ElementsLab'
import { FramesLab } from './modules/frames/FramesLab'
import { CrudLab } from './modules/crud/CrudLab'
import { DragDropLab } from './modules/drag-drop/DragDropLab'
import { FilesLab } from './modules/files/FilesLab'
import { ApiLab } from './modules/api/ApiLab'
import { A11yLab } from './modules/a11y/A11yLab'
import { ResponsiveLab } from './modules/responsive/ResponsiveLab'
import { NetworkLab } from './modules/network/NetworkLab'
import { BugZoneLab } from './modules/bug-zone/BugZoneLab'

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
              <Route path="challenges" element={<Challenges />} />
              <Route path="modules/forms" element={<FormsLab />} />
              <Route path="modules/auth" element={<AuthLab />} />
              <Route path="modules/auth/account" element={<AccountPage />} />
              <Route path="modules/tables" element={<TablesLab />} />
              <Route path="modules/locators" element={<LocatorsLab />} />
              <Route path="modules/async" element={<AsyncLab />} />
              <Route path="modules/elements" element={<ElementsLab />} />
              <Route path="modules/frames" element={<FramesLab />} />
              <Route path="modules/crud" element={<CrudLab />} />
              <Route path="modules/drag-drop" element={<DragDropLab />} />
              <Route path="modules/files" element={<FilesLab />} />
              <Route path="modules/api" element={<ApiLab />} />
              <Route path="modules/a11y" element={<A11yLab />} />
              <Route path="modules/responsive" element={<ResponsiveLab />} />
              <Route path="modules/network" element={<NetworkLab />} />
              <Route path="modules/bug-zone" element={<BugZoneLab />} />
              <Route path="about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ResetProvider>
    </ThemeProvider>
  )
}
