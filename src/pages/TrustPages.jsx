import About from '../components/About/About';
import Contact from '../components/Contact/Contact';
import Footer from '../components/Footer/Footer';
import './TrustPages.css';

function TrustPage({ title, children }) {
  return (
    <>
      <main id="main-content" className="trust-page">
        <h1>{title}</h1>
        {children}
      </main>
      <Footer />
    </>
  );
}

export function AboutPage() {
  return (
    <TrustPage title="Sobre Marcelo Henrique">
      <About showHeading={false} />
    </TrustPage>
  );
}

export function ContactPage() {
  return (
    <TrustPage title="Contato">
      <Contact />
    </TrustPage>
  );
}

export function TermsPage() {
  return (
    <TrustPage title="Termos de uso">
      <section className="terms-content">
        <p>
          Este portfólio reúne projetos e estudos de desenvolvimento web de Marcelo Henrique.
        </p>
        <p>
          O código e o conteúdo deste repositório são de uso pessoal e acadêmico. Para reutilizar
          qualquer parte em ambiente comercial, entre em contato antes.
        </p>
      </section>
    </TrustPage>
  );
}
