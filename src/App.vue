
<script setup>
import { ref, computed } from 'vue'
import CourseView from './components/CourseView.vue'
import { updateScorm } from './scorm'

const scormCourseId = Number(import.meta.env.VITE_SCORM_COURSE_ID || 0)
const selectedCourseId = ref(scormCourseId || null)
const activeTab = ref('My Learning')

const grades = ref(
  JSON.parse(localStorage.getItem('learnlab-grades') || '{}')
)

const courses = ref([
  {
    id: 1,
    title: 'HTML Fundamentals',
    category: 'Web Development',
    description: 'Learn semantic HTML, page structure, links and forms.',
    progress: 0,
    lessons: 4,
    completed: 0,
    color: 'blue',
    icon: '🌐'
  },
  {
    id: 2,
    title: 'CSS & Responsive Design',
    category: 'Web Development',
    description: 'Explore styling, layouts, Flexbox and responsive design.',
    progress: 0,
    lessons: 4,
    completed: 0,
    color: 'purple',
    icon: '🎨'
  },
  {
    id: 3,
    title: 'Web Accessibility',
    category: 'Inclusive Design',
    description: 'Understand accessible interfaces and WCAG principles.',
    progress: 0,
    lessons: 4,
    completed: 0,
    color: 'green',
    icon: '♿'
  }
])

const totalLessons = computed(() =>
  courses.value.reduce((total, course) => total + course.lessons, 0)
)

const completedLessons = computed(() =>
  courses.value.reduce((total, course) => total + course.completed, 0)
)

const overallProgress = computed(() =>
  Math.round(
    courses.value.reduce((total, course) => total + course.progress, 0) /
    courses.value.length
  )
)

const passedCourses = computed(() =>
  Object.values(grades.value).filter(grade => grade.passed).length
)

const achievements = computed(() => {
  const items = []

  if (completedLessons.value >= 1) {
    items.push({
      title: 'First Step',
      description: 'Completed your first lesson.',
      icon: '🌱'
    })
  }

  if (completedLessons.value >= 5) {
    items.push({
      title: 'Learning Enthusiast',
      description: 'Completed five lessons.',
      icon: '📚'
    })
  }

  if (completedLessons.value >= totalLessons.value) {
    items.push({
      title: 'Lesson Champion',
      description: 'Completed all available lessons.',
      icon: '🏆'
    })
  }

  if (passedCourses.value >= 1) {
    items.push({
      title: 'Quiz Achiever',
      description: 'Passed your first final course quiz.',
      icon: '🎯'
    })
  }

  if (passedCourses.value >= 3) {
    items.push({
      title: 'Course Master',
      description: 'Passed the final quizzes in all three courses.',
      icon: '🥇'
    })
  }

  const perfectQuiz = Object.values(grades.value).some(
    grade => grade.percentage === 100
  )

  if (perfectQuiz) {
    items.push({
      title: 'Perfect Score',
      description: 'Achieved 100% on a final quiz.',
      icon: '⭐'
    })
  }

  return items
})

function openCourse(course) {
  selectedCourseId.value = course.id
}

function updateCourseProgress(data) {
  const course = courses.value.find(
    item => item.id === data.courseId
  )

  if (course) {
    course.progress = data.progress
    course.completed = data.completed
  }

  updateScorm(data)
}

function updateGrade(data) {
  grades.value[data.courseId] = data

  localStorage.setItem(
    'learnlab-grades',
    JSON.stringify(grades.value)
  )

  const course = courses.value.find(
    item => item.id === data.courseId
  )

  updateScorm({
    ...data,
    progress: course?.progress ?? 0
  })
}

function navigateTo(tab) {
  selectedCourseId.value = null
  activeTab.value = tab
}
</script>

<template>
  <div class="app-shell">

    <!-- Skip link for keyboard users -->
    <a class="skip-link" href="#main-content">
      Skip to main content
    </a>

    <!-- Sidebar navigation -->
    <aside
      v-if="selectedCourseId === null"
      class="sidebar"
      aria-label="Main sidebar"
    >
      <div class="brand">
        <span class="brand-icon" aria-hidden="true">L</span>
        <span>LearnLab</span>
      </div>

      <nav class="sidebar-section" aria-label="Main navigation">
        <p class="sidebar-heading">LEARNING</p>

        <button
          type="button"
          :class="['nav-item', {
            active: activeTab === 'My Learning'
          }]"
          :aria-current="activeTab === 'My Learning' ? 'page' : undefined"
          @click="navigateTo('My Learning')"
        >
          My Learning
        </button>

        <button
          type="button"
          :class="['nav-item', {
            active: activeTab === 'Explore Courses'
          }]"
          :aria-current="activeTab === 'Explore Courses' ? 'page' : undefined"
          @click="navigateTo('Explore Courses')"
        >
          Explore Courses
        </button>

        <button
          type="button"
          :class="['nav-item', {
            active: activeTab === 'Grades'
          }]"
          :aria-current="activeTab === 'Grades' ? 'page' : undefined"
          @click="navigateTo('Grades')"
        >
          Grades
        </button>

        <button
          type="button"
          :class="['nav-item', {
            active: activeTab === 'Achievements'
          }]"
          :aria-current="activeTab === 'Achievements' ? 'page' : undefined"
          @click="navigateTo('Achievements')"
        >
          Achievements
        </button>
      </nav>
    </aside>

    <!-- Main content -->
    <main
      id="main-content"
      tabindex="-1"
      class="main-content"
      :class="{ 'course-mode': selectedCourseId !== null }"
    >

      <!-- Course view -->
      <CourseView
        v-if="selectedCourseId !== null"
        :course-id="selectedCourseId"
        @back="selectedCourseId = null"
        @progress="updateCourseProgress"
        @grade="updateGrade"
      />

      <!-- Dashboard pages -->
      <template v-else>

        <!-- Dashboard header -->
        <header class="dashboard-header">
          <div>
            <span class="eyebrow">YOUR LEARNING SPACE</span>
            <h1>Welcome to LearnLab! 👋</h1>
            <p>Continue learning and make progress towards your goals.</p>
          </div>

          <div
            class="profile-avatar"
            role="img"
            aria-label="User profile"
          >
            <span aria-hidden="true">👤</span>
          </div>
        </header>

        <!-- My Learning -->
        <section
          v-if="activeTab === 'My Learning'"
          aria-labelledby="learning-heading"
        >
          <div class="stats-grid">

            <div class="stat-card">
              <span class="stat-icon" aria-hidden="true">📖</span>
              <h3>{{ courses.length }}</h3>
              <p>Available courses</p>
            </div>

            <div class="stat-card">
              <span class="stat-icon" aria-hidden="true">✅</span>
              <h3>{{ completedLessons }} / {{ totalLessons }}</h3>
              <p>Lessons completed</p>
            </div>

            <div class="stat-card">
              <span class="stat-icon" aria-hidden="true">📈</span>
              <h3>{{ overallProgress }}%</h3>
              <p>Overall progress</p>
              <progress
                class="accessible-progress"
                :value="overallProgress"
                max="100"
                :aria-label="`Overall course progress: ${overallProgress}%`"
              ></progress>
            </div>

          </div>

          <div class="section-heading">
            <div>
              <h2 id="learning-heading">My Learning</h2>
              <p>Pick up where you left off.</p>
            </div>

            <button
              type="button"
              class="text-button"
              @click="navigateTo('Explore Courses')"
            >
              Explore all courses →
            </button>
          </div>

          <div class="course-grid">
            <article
              v-for="course in courses"
              :key="course.id"
              class="course-card"
            >
              <div
                :class="['course-icon', course.color]"
                aria-hidden="true"
              >
                {{ course.icon }}
              </div>

              <span class="eyebrow">{{ course.category }}</span>

              <h3>{{ course.title }}</h3>
              <p>{{ course.description }}</p>

              <div class="course-card-progress">
                <progress
                  class="accessible-progress"
                  :value="course.progress"
                  max="100"
                  :aria-label="`${course.title} progress: ${course.progress}%`"
                ></progress>

                <span>
                  {{ course.progress }}% ·
                  {{ course.completed }}/{{ course.lessons }} lessons
                </span>
              </div>

              <button
                type="button"
                class="primary-button"
                @click="openCourse(course)"
              >
                {{ course.progress > 0 ? 'Continue Learning' : 'Start Learning' }}
                <span class="sr-only">: {{ course.title }}</span>
              </button>
            </article>
          </div>
        </section>

        <!-- Explore Courses -->
        <section
          v-else-if="activeTab === 'Explore Courses'"
          aria-labelledby="explore-heading"
        >
          <div class="section-heading">
            <div>
              <span class="eyebrow">DISCOVER AND LEARN</span>
              <h2 id="explore-heading">Explore Courses</h2>
              <p>Build your skills with our interactive learning courses.</p>
            </div>
          </div>

          <div class="course-grid">
            <article
              v-for="course in courses"
              :key="course.id"
              class="course-card"
            >
              <div
                :class="['course-icon', course.color]"
                aria-hidden="true"
              >
                {{ course.icon }}
              </div>

              <span class="eyebrow">{{ course.category }}</span>

              <h3>{{ course.title }}</h3>
              <p>{{ course.description }}</p>

              <p class="course-meta">
                <span aria-hidden="true">📘</span>
                {{ course.lessons }} lessons · Beginner
              </p>

              <button
                type="button"
                class="primary-button"
                @click="openCourse(course)"
              >
                {{ course.progress > 0 ? 'Continue Learning' : 'Start Learning' }}
                <span class="sr-only">: {{ course.title }}</span>
              </button>
            </article>
          </div>
        </section>

        <!-- Grades -->
        <section
          v-else-if="activeTab === 'Grades'"
          aria-labelledby="grades-heading"
        >
          <div class="section-heading">
            <div>
              <span class="eyebrow">YOUR PERFORMANCE</span>
              <h2 id="grades-heading">My Grades</h2>
              <p>Review your final quiz results and course performance.</p>
            </div>
          </div>

          <div
            v-if="Object.keys(grades).length > 0"
            class="grades-list"
          >
            <article
              v-for="grade in Object.values(grades)"
              :key="grade.courseId"
              class="grade-card"
            >
              <div>
                <h3>{{ grade.courseTitle }}</h3>
                <p>
                  Score: {{ grade.score }} / {{ grade.total }}
                </p>
                <p>Attempts: {{ grade.attempts }} / 3</p>
              </div>

              <div class="grade-result">
                <h2>{{ grade.percentage }}%</h2>
                <span :class="grade.passed ? 'passed' : 'not-passed'">
                  {{ grade.passed ? 'Passed' : 'Not passed' }}
                </span>
              </div>
            </article>
          </div>

          <div v-else class="empty-state">
            <span aria-hidden="true">📝</span>
            <h3>No grades yet</h3>
            <p>Complete a course final quiz to see your results here.</p>

            <button
              type="button"
              class="primary-button"
              @click="navigateTo('Explore Courses')"
            >
              Explore Courses
            </button>
          </div>
        </section>

        <!-- Achievements -->
        <section
          v-else-if="activeTab === 'Achievements'"
          aria-labelledby="achievements-heading"
        >
          <div class="section-heading">
            <div>
              <span class="eyebrow">YOUR MILESTONES</span>
              <h2 id="achievements-heading">Achievements</h2>
              <p>Celebrate your learning progress and accomplishments.</p>
            </div>
          </div>

          <div class="achievement-summary">
            <div class="achievement-count">
              <span aria-hidden="true">🏆</span>
              <div>
                <h3>{{ achievements.length }}</h3>
                <p>Achievements earned</p>
              </div>
            </div>
          </div>

          <div
            v-if="achievements.length > 0"
            class="achievement-grid"
          >
            <article
              v-for="achievement in achievements"
              :key="achievement.title"
              class="achievement-card earned"
            >
              <div class="achievement-icon" aria-hidden="true">
                {{ achievement.icon }}
              </div>

              <h3>{{ achievement.title }}</h3>
              <p>{{ achievement.description }}</p>

              <span class="achievement-status">
                <span aria-hidden="true">✓</span>
                Earned
              </span>
            </article>
          </div>

          <div v-else class="empty-state">
            <span aria-hidden="true">🌟</span>
            <h3>Your achievements start here!</h3>
            <p>Complete lessons and pass quizzes to earn your first badge.</p>

            <button
              type="button"
              class="primary-button"
              @click="navigateTo('Explore Courses')"
            >
              Start Learning
            </button>
          </div>
        </section>

      </template>

      <footer class="dashboard-footer">
        LearnLab · Accessible learning through interactive experiences.
      </footer>
    </main>
  </div>
</template>
