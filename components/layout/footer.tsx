import { ArrowUp, ArrowUpRight } from "lucide-react"

import { footerData, profile } from "@/lib/data/profile"
import { cn } from "@/lib/utils"

import "./footer.css"

export function Footer({ className }: { className?: string }) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className={cn("ftr-root", className)}>
      <div className="ftr-wrap">
        <div className="ftr-top">
          <div className="ftr-brand-col">
            <a href="#about" className="ftr-wordmark">
              <span>{profile.name.first}</span>{" "}
              <span className="ftr-wordmark-last">{profile.name.last}</span>
              <span className="ftr-dot" aria-hidden="true">
                .
              </span>
            </a>
            <p className="ftr-tagline">
              {profile.role} · {profile.location}
            </p>
          </div>

          <nav className="ftr-nav" aria-label="Footer navigation">
            <p className="ftr-col-label">Sections</p>
            <ul className="ftr-link-list">
              {footerData.nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="ftr-link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ftr-connect-col">
            <p className="ftr-col-label">Connect</p>
            <ul className="ftr-link-list">
              {footerData.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target={social.external ? "_blank" : undefined}
                    rel={social.external ? "noopener noreferrer" : undefined}
                    className="ftr-link ftr-link-inline"
                  >
                    <span>{social.label}</span>
                    {social.external && (
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="ftr-top-action">
            <a href={footerData.backToTop.href} className="ftr-back-top">
              <span>{footerData.backToTop.label}</span>
              <ArrowUp className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="ftr-bottom">
          <p className="ftr-copyright">
            © {currentYear} {profile.fullName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
