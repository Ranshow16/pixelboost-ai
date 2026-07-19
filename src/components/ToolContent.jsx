import { LockKeyhole, MonitorSmartphone, WandSparkles } from "lucide-react";

export default function ToolContent({ title, intro, steps, note }) {
  return (
    <section className="container tool-content">
      <div className="tool-content__intro">
        <span className="eyebrow">A better workflow</span>
        <h2>{title}</h2>
        <p>{intro}</p>
      </div>
      <div className="mini-feature-grid">
        {steps.map((step, index) => {
          const icons = [WandSparkles, MonitorSmartphone, LockKeyhole];
          const Icon = icons[index % icons.length];
          return <article key={step.title}><Icon size={21} /><b>{step.title}</b><p>{step.text}</p></article>;
        })}
      </div>
      {note && <p className="content-note">{note}</p>}
    </section>
  );
}
