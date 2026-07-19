export default function PageHero({ eyebrow, title, description, icon: Icon, badge = "100% browser-based" }) {
  return (
    <section className="tool-hero container">
      <div className="tool-hero__icon" aria-hidden="true"><Icon size={26} /></div>
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <span className="privacy-chip"><i /> {badge}</span>
    </section>
  );
}
