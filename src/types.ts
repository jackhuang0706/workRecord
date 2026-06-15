export interface Exam {
  id: string
  title: string
  date: string
  note: string
}

export interface Assignment {
  id: string
  title: string
  dueDate: string
  done: boolean
  note: string
}

export interface DailyEntry {
  id: string
  date: string
  content: string
}

export interface Course {
  id: string
  name: string
  color: string
  exams: Exam[]
  assignments: Assignment[]
  dailyEntries: DailyEntry[]
}

export interface Semester {
  id: string
  name: string
  courses: Course[]
}

export interface AppData {
  semesters: Semester[]
}

export type CourseTab = 'assignments' | 'exams' | 'progress'

export type NavLocation =
  | { page: 'home' }
  | { page: 'semester'; semesterId: string }
  | { page: 'course'; semesterId: string; courseId: string; tab: CourseTab }

export const COURSE_COLORS = [
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#f43f5e',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#0ea5e9',
  '#64748b',
]

export function createId(): string {
  return crypto.randomUUID()
}

/** 將 Date 轉為本地 YYYY-MM-DD（避免 toISOString 的 UTC 偏移） */
export function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** 將 YYYY-MM-DD 解析為本地午夜 */
export function parseDateKey(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function today(): string {
  return toDateKey(new Date())
}

export function addDays(dateStr: string, offset: number): string {
  const date = parseDateKey(dateStr)
  date.setDate(date.getDate() + offset)
  return toDateKey(date)
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  const date = parseDateKey(dateStr)
  return date.toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  })
}

export function daysUntil(dateStr: string): number | null {
  if (!dateStr) return null
  const target = parseDateKey(dateStr)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

export function urgencyLabel(days: number | null): string {
  if (days === null) return ''
  if (days < 0) return `已過 ${Math.abs(days)} 天`
  if (days === 0) return '今天'
  if (days === 1) return '明天'
  return `${days} 天後`
}

export function createCourse(colorIndex: number): Course {
  return {
    id: createId(),
    name: '新課程',
    color: COURSE_COLORS[colorIndex % COURSE_COLORS.length],
    exams: [],
    assignments: [],
    dailyEntries: [],
  }
}

export function createSemester(name = '新學期'): Semester {
  return {
    id: createId(),
    name,
    courses: [],
  }
}

export function countUpcoming(course: Course): number {
  const now = today()
  let count = 0
  for (const exam of course.exams) {
    if (exam.date >= now) count++
  }
  for (const assignment of course.assignments) {
    if (!assignment.done && assignment.dueDate >= now) count++
  }
  return count
}
