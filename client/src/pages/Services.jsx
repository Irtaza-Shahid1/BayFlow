import { ArrowUpRight, Clock3, Plus } from 'lucide-react';
import { PHOTO, money } from '../shared.js';
import { useData } from '../context/StudioContext.jsx';
import { Photo } from '../components/Photo.jsx';
import { PageHead } from '../components/PageHead.jsx';
// Services
export function Services({ onService, onBook }) {
  const { data } = useData();
  const photos = [PHOTO.wash, PHOTO.interior, PHOTO.sport, PHOTO.hero];
  return <>
    <PageHead crumb="CATALOGUE / SERVICES" title="Curated <em>care.</em>" desc="Professional detailing packages. Clear pricing, no surprises." action={<button className="btn btn-dark" onClick={onService}>
      <Plus size={17} /> Add service</button>} />
    <div className="service-grid">
      {(data?.services || []).map((s, i) => <article className="service-tile" key={s._id}>
        <div className="service-photo">
          <Photo src={photos[i % photos.length]} alt="Automotive care and detailing photograph" />
          <span>
            {s.category || 'Detailing'}
          </span>
        </div>
        <div className="service-details">
          <div className="service-index">PACKAGE {String(i + 1).padStart(2, '0')} / SIGNATURE CARE</div>
          <h3>
            {s.name}
          </h3>
          <p>
            {s.description}
          </p>
          <div>
            <strong>
              {money(s.price)}
            </strong>
            <button className="service-quick-book" type="button" onClick={() => onBook({ service: s._id })}>Book package <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </article>)}
    </div>
    <div className="note-box">
      <Clock3 size={20} />
      <div>
        <strong>Easy-to-explain appointment model</strong>
        <p>All packages book one 3-hour studio window. The package price is saved on the booking, so later catalogue edits do not rewrite old invoices.</p>
      </div>
    </div>
  </>;
}
