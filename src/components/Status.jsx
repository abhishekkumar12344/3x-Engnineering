export const Status = ({ value }) => <span className={`badge ${value}`}>{String(value).replace(/_/g, ' ')}</span>;
export const Feedback = ({ error, ok }) => (<>{error && <div className="msg error" role="alert">{error}</div>}{ok && <div className="msg ok" role="status">{ok}</div>}</>);
