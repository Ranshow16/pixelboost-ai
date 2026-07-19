import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function ToolCard({ title, description, path, icon: Icon, badge }) {
  return (
    <Link className="tool-card" to={path}>
      <div className="tool-card__top"><span className="tool-card__icon"><Icon size={23} /></span>{badge && <small>{badge}</small>}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="tool-card__link">Open tool <ArrowUpRight size={17} /></span>
    </Link>
  );
}
