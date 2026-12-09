/**
 * Roteamento da SPA (BrowserRouter).
 *
 * - `/` — landing completa (Hero … Footer) via <Home />
 * - `/projects` — só a grade de projetos
 * - `*` — página 404 controlada
 *
 * <Layout> mantém o Header; <Outlet> renderiza Home ou Project.
 *
 */   
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import Home from '../components/Home/Home';
import Project from '../components/Project/Project';
import ProjectDetails from '../components/ProjectDetails/ProjectDetails';
import NotFound from '../components/NotFound/NotFound';
import { AboutPage, ContactPage, TermsPage } from '../pages/TrustPages';
// import JavaScriptExample from '../components/JavaScriptExample/JavaScriptExample.jsx';

export default function Rotas() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route
            path="/projects"
            element={
              <main id="main-content" aria-label="Conteúdo principal">
                <Project />
              </main>
            }
          />
          <Route path="/projects/:slug" element={<ProjectDetails />} />
          {/*
            <Route
              path="/javascript-demo"
              element={
                <JavaScriptExample />
              }
            />
          */}
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
