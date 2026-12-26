import DashboardSidebar from './DashboardSidebar'
import Icon from '../../study/Icons'
import '../../pages/DashboardPage.css'

/** The heading, the menu on the left and the content. `back` is { href, name }; `sidebar` goes to the menu. */
export default function DashboardFrame({ back, title, intro, notice, sidebar, children }) {
  return (
    <div className="dashboard">
      <section className="dashboard__header">
        <div className="container">
          {back && (
            <a className="dashboard__back" href={back.href}>
              <Icon name="back" size={18} />
              {back.name}
            </a>
          )}
          <h1 className="dashboard__title">{title}</h1>
          <p className="dashboard__intro">{intro}</p>
        </div>
      </section>
      <section className="dashboard__body">
        <div className="container">
          {notice}
          <div className="dashboard__shell">
            <DashboardSidebar {...sidebar} />
            <div className="dashboard__content">{children}</div>
          </div>
        </div>
      </section>
    </div>
  )
}
