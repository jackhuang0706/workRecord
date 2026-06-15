import { useState } from 'react'
import type { CourseTab, NavLocation, Semester } from '../types'
import { countUpcoming } from '../types'

interface SidebarProps {
  semesters: Semester[]
  nav: NavLocation
  upcomingCount: number
  onGoHome: () => void
  onGoSemester: (semesterId: string) => void
  onGoCourse: (semesterId: string, courseId: string, tab: CourseTab) => void
  onAddSemester: () => void
  onDeleteSemester: (id: string) => void
  onAddCourse: (semesterId: string) => void
  onDeleteCourse: (semesterId: string, courseId: string) => void
}

const TAB_LABELS: Record<CourseTab, string> = {
  assignments: '作業',
  exams: '考試',
  progress: '每日進度',
}

export default function Sidebar({
  semesters,
  nav,
  upcomingCount,
  onGoHome,
  onGoSemester,
  onGoCourse,
  onAddSemester,
  onDeleteSemester,
  onAddCourse,
  onDeleteCourse,
}: SidebarProps) {
  const [expandedSemesters, setExpandedSemesters] = useState<Set<string>>(() => {
    if (nav.page !== 'home') return new Set([nav.semesterId])
    return new Set()
  })
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(() => {
    if (nav.page === 'course') return new Set([nav.courseId])
    return new Set()
  })

  function toggleSemester(id: string) {
    setExpandedSemesters((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleCourse(id: string) {
    setExpandedCourses((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function openSemester(id: string) {
    setExpandedSemesters((prev) => new Set(prev).add(id))
    onGoSemester(id)
  }

  function openCourse(semesterId: string, courseId: string, tab: CourseTab) {
    setExpandedSemesters((prev) => new Set(prev).add(semesterId))
    setExpandedCourses((prev) => new Set(prev).add(courseId))
    onGoCourse(semesterId, courseId, tab)
  }

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-neutral-200 bg-white">
      <div className="border-b border-neutral-100 px-4 py-5">
        <h1 className="text-base font-semibold tracking-tight text-neutral-900">
          學期紀錄
        </h1>
        {upcomingCount > 0 && (
          <p className="mt-1 text-xs text-neutral-400">{upcomingCount} 項待辦</p>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        <button
          type="button"
          onClick={onGoHome}
          className={`mb-3 flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition ${
            nav.page === 'home'
              ? 'bg-neutral-100 font-medium text-neutral-900'
              : 'text-neutral-600 hover:bg-neutral-50'
          }`}
        >
          首頁
        </button>

        <div className="mb-2 flex items-center justify-between px-3">
          <span className="text-xs font-medium uppercase tracking-wider text-neutral-400">
            學期
          </span>
          <button
            type="button"
            onClick={onAddSemester}
            className="rounded p-0.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
            title="新增學期"
          >
            +
          </button>
        </div>

        {semesters.length === 0 ? (
          <p className="px-3 py-2 text-xs text-neutral-400">尚無學期</p>
        ) : (
          <ul className="space-y-1">
            {semesters.map((semester) => {
              const isExpanded = expandedSemesters.has(semester.id)
              const isActiveSemester =
                nav.page !== 'home' && nav.semesterId === semester.id

              return (
                <li key={semester.id}>
                  <div className="group flex items-center">
                    <button
                      type="button"
                      onClick={() => toggleSemester(semester.id)}
                      className="shrink-0 rounded px-1 py-2 text-xs text-neutral-400 hover:text-neutral-600"
                    >
                      {isExpanded ? '▾' : '▸'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openSemester(semester.id)}
                      className={`min-w-0 flex-1 truncate rounded-md px-2 py-2 text-left text-sm transition ${
                        isActiveSemester && nav.page === 'semester'
                          ? 'bg-neutral-100 font-medium text-neutral-900'
                          : 'text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {semester.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddCourse(semester.id)}
                      className="hidden shrink-0 rounded px-1.5 py-1 text-xs text-neutral-300 group-hover:block hover:text-neutral-600"
                      title="新增課程"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`確定刪除「${semester.name}」及其所有課程？`)) {
                          onDeleteSemester(semester.id)
                        }
                      }}
                      className="hidden shrink-0 rounded px-1 py-1 text-xs text-neutral-300 group-hover:block hover:text-red-400"
                    >
                      ✕
                    </button>
                  </div>

                  {isExpanded && (
                    <ul className="ml-4 mt-0.5 space-y-0.5 border-l border-neutral-100 pl-2">
                      {semester.courses.length === 0 ? (
                        <li className="px-2 py-1.5 text-xs text-neutral-400">
                          尚無課程
                        </li>
                      ) : (
                        semester.courses.map((course) => {
                          const courseExpanded = expandedCourses.has(course.id)
                          const isActiveCourse =
                            nav.page === 'course' && nav.courseId === course.id
                          const pending = countUpcoming(course)

                          return (
                            <li key={course.id}>
                              <div className="group/course flex items-center">
                                <button
                                  type="button"
                                  onClick={() => toggleCourse(course.id)}
                                  className="shrink-0 rounded px-1 py-1.5 text-[10px] text-neutral-400"
                                >
                                  {courseExpanded ? '▾' : '▸'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openCourse(semester.id, course.id, 'assignments')
                                  }
                                  className={`flex min-w-0 flex-1 items-center gap-2 truncate rounded-md px-2 py-1.5 text-left text-sm transition ${
                                    isActiveCourse
                                      ? 'font-medium text-neutral-900'
                                      : 'text-neutral-600 hover:bg-neutral-50'
                                  }`}
                                >
                                  <span
                                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: course.color }}
                                  />
                                  <span className="truncate">{course.name}</span>
                                  {pending > 0 && (
                                    <span className="ml-auto shrink-0 text-[10px] text-neutral-400">
                                      {pending}
                                    </span>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm(`確定刪除「${course.name}」？`)) {
                                      onDeleteCourse(semester.id, course.id)
                                    }
                                  }}
                                  className="hidden shrink-0 rounded px-1 text-[10px] text-neutral-300 group-hover/course:block hover:text-red-400"
                                >
                                  ✕
                                </button>
                              </div>

                              {courseExpanded && (
                                <ul className="ml-5 space-y-0.5 border-l border-neutral-100 pl-2">
                                  {(
                                    Object.entries(TAB_LABELS) as [CourseTab, string][]
                                  ).map(([tab, label]) => (
                                    <li key={tab}>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          openCourse(semester.id, course.id, tab)
                                        }
                                        className={`w-full rounded-md px-2 py-1.5 text-left text-xs transition ${
                                          isActiveCourse && nav.tab === tab
                                            ? 'bg-neutral-100 font-medium text-neutral-900'
                                            : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700'
                                        }`}
                                      >
                                        {label}
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </li>
                          )
                        })
                      )}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </nav>
    </aside>
  )
}
