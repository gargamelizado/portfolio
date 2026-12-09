/**
 * Rodapé simples com ano atual (portfólio costuma aparecer só na rota / com Home).
 */
import './Footer.css';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer>
      <nav className="footer-nav" aria-label="Informações do site">
        <Link to="/about">Sobre</Link>
        <Link to="/contact">Contato</Link>
        <Link to="/terms">Termos de uso</Link>
      </nav>
      <p>© {new Date().getFullYear()} Marcelo Henrique • Desenvolvedor Full Stack Júnior</p>
    </footer>
  );
}
