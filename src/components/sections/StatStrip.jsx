import { CalendarHeart, GraduationCap, Tag, Truck } from 'lucide-react'
import { content } from '../../data/content.js'

const icons = { GraduationCap, Tag, Truck, CalendarHeart }

function StatStrip() {
  return (
    <section className="stat-strip" aria-label="Mich Empire at a glance">
      <div className="stat-strip__inner">
        {content.stats.map((stat) => {
          const Icon = icons[stat.icon]
          return (
            <div className="stat-item" key={stat.label}>
              <span className="stat-item__icon"><Icon aria-hidden="true" size={21} /></span>
              <span>{stat.label}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default StatStrip
