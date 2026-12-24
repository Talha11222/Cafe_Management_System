
import { ArrowUpRight, Coffee } from "lucide-react";
import { Link } from "react-router-dom";
import "./Footer.css";

const footerLinks = [
  { label: "Home", href: "/#home" },
  { label: "Our Story", href: "/#story" },
  { label: "Our Menu", href: "/menu" },
  { label: "Contact", href: "/#contact" },
];

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-column">
          <Link to="/" className="footer-brand" aria-label="Cafe House home">
            <span className="footer-brand-mark">C.</span>
            <span className="footer-brand-name">
              CAFE <span>HOUSE</span>
              <small>COFFEE · CULTURE · COMMUNITY</small>
            </span>
          </Link>

          <p className="footer-description">
            More than just coffee. A place for meaningful moments,
            beautiful flavours, and the simple pleasure of slowing down.
          </p>

          
        </div>

        <div className="footer-links-column">
          <h3>EXPLORE</h3>
          <ul>
            {footerLinks.map((link) => (
              <li key={link.label}>
                {link.href === "/menu" ? (
                  <Link to={link.href}>
                    {link.label}
                    <ArrowUpRight size={13} />
                  </Link>
                ) : (
                  <a href={link.href}>
                    {link.label}
                    <ArrowUpRight size={13} />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-visit-column">
          <h3>THE CAFE HOUSE EXPERIENCE</h3>
          <p>
            Thoughtfully prepared coffee, welcoming spaces, and
            memorable moments — made to be enjoyed one cup at a time.
          </p>
          <Link to="/menu" className="footer-menu-link">
            DISCOVER OUR MENU
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="footer-note-column">
          <div className="footer-coffee-icon">
            <Coffee size={25} strokeWidth={1.3} />
          </div>
          <span>YOUR DAILY RITUAL</span>
          <p>Good coffee. Good company. Good days.</p>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Cafe House. All rights reserved.</span>
        <span className="footer-bottom-tagline">
          MADE FOR THE LOVE OF COFFEE
        </span>
        <a href="#home" className="footer-back-top">
          BACK TO TOP ↑
        </a>
      </div>
    </footer>
  );
}

export default Footer;
