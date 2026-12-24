import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { X, House, CalendarBlank, MapPin, ForkKnife, Bed } from "@phosphor-icons/react";
import Logo from "./Logo";

const NAV_ITEMS = [
  { to: "/", label: "首頁", icon: House, end: true },
  { to: "/trips", label: "行程規劃", icon: CalendarBlank },
  { to: "/places", label: "景點探索", icon: MapPin },
  { to: "/restaurants", label: "餐廳探索", icon: ForkKnife },
  { to: "/hotels", label: "住宿探索", icon: Bed },
];

function SideDrawer({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <>
      <div
        className={`drawer-backdrop${open ? " is-open" : ""}`}
        onClick={onClose}
        aria-hidden={!open}
      />
      <nav
        className={`side-drawer${open ? " is-open" : ""}`}
        aria-label="主選單"
        aria-hidden={!open}
      >
        <div className="drawer-head">
          <span className="brand">
            <Logo size={24} />
            <strong>JapanHolic</strong>
          </span>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="關閉選單"
          >
            <X size={20} weight="bold" />
          </button>
        </div>

        <ul className="drawer-list">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  isActive ? "drawer-link is-active" : "drawer-link"
                }
              >
                <Icon size={20} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <p className="drawer-foot">記錄每一段日本旅程</p>
      </nav>
    </>
  );
}

export default SideDrawer;
