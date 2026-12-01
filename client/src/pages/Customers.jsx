import React, { useState } from 'react';
import { CarFront, Plus, Search, UsersRound } from 'lucide-react';
import { Empty } from '../components/StudioUI.jsx';
import { useData } from '../context/StudioContext.jsx';
import { PageHead } from '../components/PageHead.jsx';
// Customers
export function Customers({ onCustomer, onVehicle }) {
  const { data } = useData();
  const [query, setQuery] = useState('');
  const filtered = (data?.customers || []).filter(c => (c.name + ' ' + c.phone).toLowerCase().includes(query.toLowerCase()));
  return <>
    <PageHead crumb="CRM / GARAGE" title="People & <em>machines.</em>" desc="Every relationship starts with a name and a registration plate." action={<div className="action-cluster">
      <button className="btn btn-outline" onClick={onVehicle}>
        <CarFront size={17} /> Add vehicle</button>
      <button className="btn btn-dark" onClick={onCustomer}>
        <Plus size={17} /> Add customer</button>
    </div>} />
    <div className="toolbar">
      <label className="search">
        <Search size={18} />
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find customer or phone" aria-label="Search customers" />
      </label>
      <span className="toolbar-counter">{filtered.length} CUSTOMERS</span>
    </div>
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>CUSTOMER</th>
            <th>PHONE</th>
            <th>VEHICLES</th>
            <th>REGISTERED</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(c => <tr key={c._id}>
            <td>
              <div className="table-name">
                <span className="person-avatar">
                  {c.name.split(' ').map(x => x[0]).slice(0, 2).join('')}
                </span>
                <strong>
                  {c.name}
                </strong>
              </div>
            </td>
            <td>
              {c.phone}
            </td>
            <td>
              {(data?.vehicles || []).filter(v => String(v.customer?._id || v.customer) === String(c._id)).map(v => <span className="vehicle-badge" key={v._id}>{v.make} {v.model} / {v.plate}</span>)}
            </td>
            <td>
              {new Date(c.createdAt).toLocaleDateString('en-GB')}
            </td>
          </tr>)}
        </tbody>
      </table>
      {!filtered.length && <Empty title="No customers found" detail="Add a customer to begin." icon={UsersRound} />}
    </div>
  </>;
}
