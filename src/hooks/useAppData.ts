import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'
import type { AppData, Course, Semester } from '../types'
import { createId, createSemester } from '../types'

const STORAGE_KEY = 'work-record-data'

const defaultData: AppData = { semesters: [] }

interface LegacyCourse extends Course {
  semester?: string
}

interface LegacyData {
  courses?: LegacyCourse[]
  dailyEntries?: { id: string; date: string; content: string }[]
  semesters?: Semester[]
}

function migrateLegacy(data: LegacyData): AppData {
  if (data.semesters) return { semesters: data.semesters }

  const courses = data.courses ?? []
  if (courses.length === 0) return defaultData

  const groups = new Map<string, LegacyCourse[]>()
  for (const course of courses) {
    const key = course.semester?.trim() || '未命名學期'
    const list = groups.get(key) ?? []
    list.push(course)
    groups.set(key, list)
  }

  const semesters: Semester[] = [...groups.entries()].map(([name, group]) => ({
    id: createId(),
    name,
    courses: group.map(({ semester: _, ...course }) => ({
      ...course,
      dailyEntries: course.dailyEntries ?? [],
    })),
  }))

  return { semesters }
}

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultData
    return migrateLegacy(JSON.parse(raw) as LegacyData)
  } catch {
    return defaultData
  }
}

export function useAppData(): [AppData, Dispatch<SetStateAction<AppData>>] {
  const [data, setData] = useState<AppData>(loadData)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  return [data, setData]
}

export function updateSemester(
  data: AppData,
  semesterId: string,
  patch: Partial<Semester>,
): AppData {
  return {
    semesters: data.semesters.map((s) =>
      s.id === semesterId ? { ...s, ...patch } : s,
    ),
  }
}

export function updateCourse(
  data: AppData,
  semesterId: string,
  courseId: string,
  patch: Partial<Course>,
): AppData {
  return {
    semesters: data.semesters.map((s) =>
      s.id === semesterId
        ? {
            ...s,
            courses: s.courses.map((c) =>
              c.id === courseId ? { ...c, ...patch } : c,
            ),
          }
        : s,
    ),
  }
}

export function findSemester(data: AppData, id: string): Semester | null {
  return data.semesters.find((s) => s.id === id) ?? null
}

export function findCourse(
  data: AppData,
  semesterId: string,
  courseId: string,
): Course | null {
  const semester = findSemester(data, semesterId)
  return semester?.courses.find((c) => c.id === courseId) ?? null
}

export function addSemester(data: AppData): { data: AppData; semester: Semester } {
  const semester = createSemester()
  return {
    data: { semesters: [...data.semesters, semester] },
    semester,
  }
}
