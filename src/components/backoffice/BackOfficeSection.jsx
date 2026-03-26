import "./BackOfficeSection.css";

export default function BackOfficeSection({ title, description, children }) {
  return (
    <section className="backoffice-section">
      <header className="backoffice-section-header">
        <h1 className="backoffice-section-title">{title}</h1>
        {description ? <p className="backoffice-section-description">{description}</p> : null}
      </header>
      {children}
    </section>
  );
}
