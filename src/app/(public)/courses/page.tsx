import { MetadataInjector } from '@/components/shared/MetadataInjector'
import { Breadcrumbs } from '@/components/shared/Breadcrumbs'
import { CoursesExplorer } from '@/components/courses/CoursesExplorer'
import { getPublicCoursesList } from '@/lib/data/public'

// Server-rendered initial list (cached, tag-revalidated on admin writes);
// search/filter/sort stay in the client island.
export default async function CoursesPage() {
  const courses = await getPublicCoursesList()

  return (
    <main id="main-content" className="section-padding pt-28">
      <div className="container-wide">
        <MetadataInjector title="Free Courses" description="Practical, project-based courses for developers — free to learn, with a verifiable certificate when you finish." url="/courses" />
        <Breadcrumbs items={[{ label: 'Courses' }]} />
        <CoursesExplorer initialCourses={courses} />
      </div>
    </main>
  )
}
