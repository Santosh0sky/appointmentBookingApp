export default function SubmissionList({
  entries,
  loading,
  onEdit,
  onDelete,
  onStatusChange,
  pagination,
  onPageChange,
}) {
  if (loading) {
    return (
      <section className="list-area">
        <p className="empty">Loading appointments...</p>
      </section>
    );
  }

  if (entries.length === 0) {
    return (
      <section className="list-area">
        <p className="empty">No matching appointments found. Create a new booking to get started.</p>
      </section>
    );
  }

  return (
    <section className="list-area" aria-live="polite">
      <ul className="submission-list">
        {entries.map((entry) => (
          <li key={entry.id} className="submission-item">
            <div className="item-top">
              <div>
                <h3 className="client-name">{entry.username}</h3>
                <span className="service-tag">{entry.service || 'General Consultation'}</span>
              </div>
              <span className={`status-badge status-${entry.status || 'scheduled'}`}>
                {entry.status || 'scheduled'}
              </span>
            </div>

            <div className="item-meta">
              <span>📞 {entry.phone}</span>
              <span>✉️ {entry.email}</span>
              {entry.appointmentDate && <span>📅 {entry.appointmentDate}</span>}
              {entry.timeSlot && <span>⏰ {entry.timeSlot}</span>}
            </div>

            {entry.notes && <p className="item-notes">{entry.notes}</p>}

            <div className="actions">
              {entry.status !== 'completed' && (
                <button
                  type="button"
                  className="action-btn complete"
                  onClick={() => onStatusChange(entry.id, 'completed')}
                >
                  Mark Completed
                </button>
              )}
              {entry.status !== 'cancelled' && (
                <button
                  type="button"
                  className="action-btn warn"
                  onClick={() => onStatusChange(entry.id, 'cancelled')}
                >
                  Cancel
                </button>
              )}
              <button type="button" className="action-btn" onClick={() => onEdit(entry)}>
                Edit
              </button>
              <button
                type="button"
                className="action-btn delete"
                onClick={() => onDelete(entry.id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {pagination && pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            type="button"
            className="action-btn"
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
          >
            Previous
          </button>
          <span className="page-info">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <button
            type="button"
            className="action-btn"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
