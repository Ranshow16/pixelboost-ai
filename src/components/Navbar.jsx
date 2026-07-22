import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import Brand from "./Brand";
import AccountMenu from "./AccountMenu";
import CreditStatus from "./CreditStatus";

const toolLinks = [
  ["Enhance", "/ai-image-enhancer"],
  ["Upscale", "/image-upscaler"],
  ["Compress", "/image-compressor"],
  ["Convert", "/image-converter"],
  ["Resize", "/resize-image"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Brand />
        <nav className={`main-nav${open ? " is-open" : ""}`} aria-label="Main navigation">
          {toolLinks.map(([label, path]) => (
            <NavLink key={path} to={path} className={({ isActive }) => (isActive ? "active" : undefined)}>
              {label}
            </NavLink>
          ))}
          <NavLink to="/about" className={({ isActive }) => (isActive ? "active" : undefined)}>
            About
          </NavLink>
        </nav>
        <AccountMenu />
        <CreditStatus />
        <NavLink className="button button--small nav-cta" to="/ai-image-enhancer">
          Enhance image
        </NavLink>
        <button
          className="menu-button"
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
