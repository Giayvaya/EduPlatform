import { FOOTER_COLUMNS } from '../data/homepageData'
import { LogoMark } from './Icons'
import './Footer.css'

export default function Footer({ onNavigate }) {
  const currentYear = new Date().getFullYear()

  const handleFooterLinkClick = (event, href) => {
    if (!onNavigate) return

    if (href === '#courses') {
      event.preventDefault()
      onNavigate('courses')
    } else if (href === '#top') {
      event.preventDefault()
      onNavigate('home')
    } else if (href === '#categories' || href === '#why-choose') {
      event.preventDefault()
      onNavigate('home', href.slice(1))
    }
  }

  return (
    <footer id="footer" className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand-col">
            <a
              href="#/"
              className="footer__brand"
              onClick={(event) => handleFooterLinkClick(event, '#top')}
            >
              <LogoMark size={28} inverted />
              <span className="footer__brand-name">EduPlatform</span>
            </a>
            <p className="footer__tagline">
              A modern academic learning platform connecting students with
              structured, university-grade courses and empowering educators with
              thoughtful teaching tools.
            </p>
          </div>

          <div className="footer__columns">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.heading} className="footer__col">
                <h3 className="footer__col-heading">{column.heading}</h3>
                <ul className="footer__links">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="footer__link"
                        onClick={(event) =>
                          handleFooterLinkClick(event, link.href)
                        }
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">
            &copy; {currentYear} EduPlatform. All rights reserved.
          </p>
          <div className="footer__legal">
            <a href="#footer" className="footer__legal-link">
              Privacy Policy
            </a>
            <a href="#footer" className="footer__legal-link">
              Terms of Service
            </a>
            <a href="#footer" className="footer__legal-link">
              Academic Integrity
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
