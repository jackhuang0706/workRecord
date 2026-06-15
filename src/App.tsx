import { useMemo, useState } from 'react'
import {
  addSemester,
  findCourse,
  findSemester,
  updateCourse,
  updateSemester,
  useAppData,
} from './hooks/useAppData'
import Sidebar from './components/Sidebar'
import HomeView from './components/HomeView'
import SemesterView from './components/SemesterView'
import CourseView from './components/CourseView'
import type { CourseTab, NavLocation } from './types'
import { countUpcoming, createCourse, today } from './types'

export default function App() {
  const [data, setData] = useAppData()
  const [nav, setNav] = useState<NavLocation>({ page: 'home' })
  const [selectedDate, setSelectedDate] = useState(today())

  const upcomingCount = useMemo(() => {
    let count = 0
    for (const semester of data.semesters) {
      for (const course of semester.courses) {
        count += countUpcoming(course)
      }
    }
    return count
  }, [data.semesters])

  const activeSemester =
    nav.page !== 'home' ? findSemester(data, nav.semesterId) : null
  const activeCourse =
    nav.page === 'course'
      ? findCourse(data, nav.semesterId, nav.courseId)
      : null

  function goHome() {
    setNav({ page: 'home' })
  }

  function goSemester(semesterId: string) {
    setNav({ page: 'semester', semesterId })
  }

  function goCourse(semesterId: string, courseId: string, tab: CourseTab) {
    setNav({ page: 'course', semesterId, courseId, tab })
  }

  function handleAddSemester() {
    const { data: next, semester } = addSemester(data)
    setData(next)
    setNav({ page: 'semester', semesterId: semester.id })
  }

  function handleDeleteSemester(id: string) {
    setData((prev) => ({
      semesters: prev.semesters.filter((s) => s.id !== id),
    }))
    if (nav.page !== 'home' && nav.semesterId === id) {
      setNav({ page: 'home' })
    }
  }

  function handleUpdateSemester(id: string, name: string) {
    setData((prev) => updateSemester(prev, id, { name }))
  }

  function handleAddCourse(semesterId: string) {
    const semester = findSemester(data, semesterId)
    const course = createCourse(semester?.courses.length ?? 0)
    setData((prev) => {
      const current = findSemester(prev, semesterId)
      if (!current) return prev
      return updateSemester(prev, semesterId, {
        courses: [...current.courses, course],
      })
    })
    goCourse(semesterId, course.id, 'assignments')
  }

  function handleDeleteCourse(semesterId: string, courseId: string) {
    setData((prev) => {
      const semester = findSemester(prev, semesterId)
      if (!semester) return prev
      return updateSemester(prev, semesterId, {
        courses: semester.courses.filter((c) => c.id !== courseId),
      })
    })
    if (nav.page === 'course' && nav.courseId === courseId) {
      setNav({ page: 'semester', semesterId })
    }
  }

  function handleUpdateCourse(
    semesterId: string,
    courseId: string,
    patch: Parameters<typeof updateCourse>[3],
  ) {
    setData((prev) => updateCourse(prev, semesterId, courseId, patch))
  }

  return (
    <div className="flex h-full">
      <Sidebar
        semesters={data.semesters}
        nav={nav}
        upcomingCount={upcomingCount}
        onGoHome={goHome}
        onGoSemester={goSemester}
        onGoCourse={goCourse}
        onAddSemester={handleAddSemester}
        onDeleteSemester={handleDeleteSemester}
        onAddCourse={handleAddCourse}
        onDeleteCourse={handleDeleteCourse}
      />

      <main className="flex-1 overflow-hidden">
        {nav.page === 'home' && (
          <HomeView
            semesters={data.semesters}
            onAddSemester={handleAddSemester}
            onOpenSemester={goSemester}
          />
        )}

        {nav.page === 'semester' && activeSemester && (
          <SemesterView
            semester={activeSemester}
            onUpdateName={(name) => handleUpdateSemester(activeSemester.id, name)}
            onAddCourse={() => handleAddCourse(activeSemester.id)}
            onOpenCourse={(courseId, tab) =>
              goCourse(activeSemester.id, courseId, tab)
            }
            onDeleteCourse={(courseId) =>
              handleDeleteCourse(activeSemester.id, courseId)
            }
          />
        )}

        {nav.page === 'course' && activeSemester && activeCourse && (
          <CourseView
            semesterName={activeSemester.name}
            course={activeCourse}
            tab={nav.tab}
            selectedDate={selectedDate}
            onTabChange={(tab) =>
              goCourse(activeSemester.id, activeCourse.id, tab)
            }
            onSelectDate={setSelectedDate}
            onUpdate={(patch) =>
              handleUpdateCourse(activeSemester.id, activeCourse.id, patch)
            }
            onGoSemester={() => goSemester(activeSemester.id)}
          />
        )}
      </main>
    </div>
  )
}
