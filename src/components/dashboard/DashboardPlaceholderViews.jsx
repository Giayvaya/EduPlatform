import { DEMO_STUDY_NOTES } from '../../data/dashboardData'
import { InfoIcon } from '../Icons'
import './DashboardPlaceholderViews.css'

export function NotesPlaceholderView() {
  return (
    <section className="dash-section" aria-labelledby="notes-view-heading">
      <div className="dash-placeholder-banner">
        <span className="dash-placeholder-banner__tag">Study Notes • Preview</span>
        <h1 id="notes-view-heading" className="dash-placeholder-banner__title">
          My Study Notes
        </h1>
        <p className="dash-placeholder-banner__subtitle">
          A dedicated notebook for your course summaries and key formulas. Cloud
          saving and rich note editing will connect when student accounts are
          added.
        </p>
      </div>

      <div className="dash-notes-grid">
        {DEMO_STUDY_NOTES.map((note) => (
          <article key={note.id} className="dash-note-card">
            <div className="dash-note-card__top">
              <span className="pastel-tag pastel-tag--lavender">
                {note.course}
              </span>
              <span className="dash-note-card__date">{note.updatedAt}</span>
            </div>
            <h2 className="dash-note-card__title">{note.title}</h2>
            <p className="dash-note-card__excerpt">{note.excerpt}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function SettingsPlaceholderView({
  studentName,
  onResetDemoData,
  resetFeedback,
}) {
  return (
    <section className="dash-section" aria-labelledby="settings-view-heading">
      <div className="dash-placeholder-banner dash-placeholder-banner--lavender">
        <span className="dash-placeholder-banner__tag">Settings • Demo Mode</span>
        <h1 id="settings-view-heading" className="dash-placeholder-banner__title">
          Workspace Settings
        </h1>
        <p className="dash-placeholder-banner__subtitle">
          Manage your local demo workspace. Real account settings, Supabase
          authentication, and notification preferences will live here in future
          releases.
        </p>
      </div>

      <div className="dash-settings-card">
        <div className="dash-settings-row">
          <div>
            <h3>Active Demo Profile</h3>
            <p>{studentName} (Local demo data — no authentication connected)</p>
          </div>
          <span className="pastel-tag pastel-tag--powder">Demo Only</span>
        </div>

        <div className="dash-settings-row">
          <div>
            <h3>Reset Local Demo Progress</h3>
            <p>
              Restore all demo lesson completions and scheduled study sessions
              back to their default state.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onResetDemoData}
          >
            Reset Demo Progress
          </button>
        </div>

        {resetFeedback && (
          <div className="dash-settings-feedback" role="status">
            <InfoIcon size={16} />
            <span>{resetFeedback}</span>
          </div>
        )}
      </div>
    </section>
  )
}
