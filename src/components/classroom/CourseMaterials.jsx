import { DownloadIcon, FileDocIcon } from './ClassroomIcons'
import './CourseMaterials.css'

export default function CourseMaterials({ materials }) {
  const baseUrl = import.meta.env.BASE_URL || '/'

  return (
    <section
      className="classroom-panel"
      aria-labelledby="course-materials-heading"
    >
      <div className="classroom-panel__header">
        <div>
          <h2 id="course-materials-heading" className="classroom-panel__title">
            Course Materials
          </h2>
          <p className="classroom-panel__subtitle">
            Download demo study notes, slides, worksheets, and reading guides.
          </p>
        </div>
        <span className="classroom-panel__badge">
          {materials.length} files
        </span>
      </div>

      <ul className="materials-list">
        {materials.map((item) => {
          const fileUrl = `${baseUrl}${item.path}`

          return (
            <li key={item.id} className="material-row">
              <div className="material-row__left">
                <span className="material-row__icon">
                  <FileDocIcon size={18} />
                </span>
                <div className="material-row__info">
                  <span className="material-row__name">{item.name}</span>
                  <div className="material-row__meta">
                    <span className="material-row__type">{item.fileType}</span>
                    {item.fileSize && (
                      <span className="material-row__size">
                        {item.fileSize}
                      </span>
                    )}
                    <span className="material-row__filename">
                      {item.fileName}
                    </span>
                  </div>
                </div>
              </div>

              <a
                href={fileUrl}
                download={item.fileName}
                className="btn material-row__download-btn"
              >
                <DownloadIcon size={15} />
                <span>Download</span>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
