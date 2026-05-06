'use client'

import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

export default function InfoCard({ icon: Icon, title, subtitle, href, iconBgColor, iconColor }) {
  return (
    <Link href={href} className="card flex items-center justify-between p-5 hover:scale-[1.02] cursor-pointer">
      <div className="flex items-center gap-4">
        {/* Icon */}
        <div
          className={`w-12 h-12 rounded-full ${iconBgColor} flex items-center justify-center flex-shrink-0`}
        >
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>

        {/* Text Content */}
        <div>
          <h3 className="font-semibold text-base mb-1" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h3>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {subtitle}
          </p>
        </div>
      </div>

      {/* Arrow Icon */}
      <ChevronRight className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
    </Link>
  )
}
