export default function DataTable({ columns, rows, empty = 'Nothing here yet.' }) {
  if (!rows.length) return <div className="empty">{empty}</div>;
  return (<div className="table-wrap"><table><thead><tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r._id}>{columns.map((c) => <td key={c.label}>{c.render ? c.render(r) : r[c.key]}</td>)}</tr>)}</tbody></table></div>);
}
