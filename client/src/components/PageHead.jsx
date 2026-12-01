// Page Head
export function PageHead({ crumb, title, desc, action }) {
  return <div className="page-intro">
    <div>
      <p className="eyebrow">
        <span className="accent-line" />
        {crumb}
      </p>
      <h1 dangerouslySetInnerHTML={{ __html: title }} />
      <p>
        {desc}
      </p>
    </div>
    {action && <div className="page-actions">
      {action}
    </div>}
  </div>;
}
