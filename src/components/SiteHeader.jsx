import { Link } from "react-router-dom";
import { List } from "@phosphor-icons/react";
import Logo from "./Logo";

function SiteHeader({ onMenuClick }) {
  return (
    <header className="site-header">
      <button
        type="button"
        className="icon-button menu-trigger"
        onClick={onMenuClick}
        aria-label="開啟選單"
      >
        <List size={22} weight="bold" />
      </button>

      <Link to="/" className="brand">
        <Logo />
        <span className="brand-text">
          <strong>JapanHolic</strong>
          <em>日本行程規劃網站</em>
        </span>
      </Link>
    </header>
  );
}

export default SiteHeader;
