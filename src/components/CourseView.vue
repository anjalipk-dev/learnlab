
<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'

const props = defineProps({
  courseId: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['back', 'progress', 'grade'])

function readSavedData(key, fallback = {}) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

const courseData = {
  1: {
    title: 'HTML Fundamentals',
    category: 'Web Development',
    description: 'Learn to structure meaningful and accessible web pages.',
    icon: '🌐',
    color: 'blue',
    lessons: [
      {
        title: 'Introduction to HTML',
        objectives: ['Understand the purpose of HTML', 'Identify HTML elements'],
        content: '<h2>What is HTML?</h2><p>HTML stands for HyperText Markup Language. It is used to structure content on web pages.</p><p>HTML elements define headings, paragraphs, links, images and forms.</p>',
        example: '<h1>Welcome to LearnLab</h1>\n<p>This is my first web page.</p>',
        question: 'What is the main purpose of HTML?',
        options: ['To structure web content', 'To style web pages', 'To store database records'],
        correct: 0,
        explanation: 'HTML structures web content. CSS handles presentation and styling.'
      },
      {
        title: 'Headings and Paragraphs',
        objectives: ['Use heading levels correctly', 'Organize content semantically'],
        content: '<h2>Organizing content</h2><p>HTML provides six heading levels from h1 to h6. Headings help organize information into meaningful sections.</p><p>Use headings in a logical hierarchy rather than choosing them only for visual size.</p>',
        example: '<h1>My Website</h1>\n<h2>About Me</h2>\n<p>Welcome to my page.</p>',
        question: 'Which HTML element represents the most important heading?',
        options: ['h6', 'h1', 'heading'],
        correct: 1,
        explanation: 'The h1 element represents the highest-level heading.'
      },
      {
        title: 'Links and Navigation',
        objectives: ['Create links using anchor elements', 'Write descriptive link text'],
        content: '<h2>Connecting web pages</h2><p>Links help users navigate between pages and resources.</p><p>The anchor element uses the href attribute to define its destination. Good link text describes where the link leads.</p>',
        example: '<a href="lesson.html">Read the next lesson</a>',
        question: 'Which attribute defines the destination of a link?',
        options: ['src', 'href', 'alt'],
        correct: 1,
        explanation: 'The href attribute specifies the URL or destination of an anchor link.'
      },
      {
        title: 'Accessible HTML Forms',
        objectives: ['Recognize common form elements', 'Associate labels with inputs'],
        content: '<h2>Collecting information</h2><p>Forms allow users to enter information such as names, email addresses and preferences.</p><p>Every input should have a clear label. The label for attribute should match the input id.</p>',
        example: '<label for="email">Email address</label>\n<input id="email" type="email" required>',
        question: 'Why should a form input have an associated label?',
        options: ['To make it flash', 'To help users identify the field', 'To automatically submit the form'],
        correct: 1,
        explanation: 'Labels communicate the purpose of fields and help users of assistive technology.'
      }
    ]
  },

  2: {
    title: 'CSS & Responsive Design',
    category: 'Web Development',
    description: 'Learn styling, layout techniques and responsive interfaces.',
    icon: '🎨',
    color: 'purple',
    lessons: [
      {
        title: 'Introduction to CSS',
        objectives: ['Understand CSS rules', 'Apply styles to HTML elements'],
        content: '<h2>What is CSS?</h2><p>CSS stands for Cascading Style Sheets. It controls how HTML content looks, including colors, fonts, spacing and layout.</p><p>CSS rules contain selectors and declarations.</p>',
        example: 'h1 {\n  color: navy;\n  font-size: 32px;\n}',
        question: 'What does CSS primarily control?',
        options: ['The visual presentation of a page', 'Database storage', 'Server authentication'],
        correct: 0,
        explanation: 'CSS controls the appearance and layout of HTML content.'
      },
      {
        title: 'Layout with Flexbox',
        objectives: ['Understand flex containers', 'Arrange elements in a row or column'],
        content: '<h2>Flexible layouts</h2><p>Flexbox is a CSS layout system that makes it easier to arrange elements and distribute space within a container.</p><p>Apply display: flex to a parent element to create a flex container.</p>',
        example: '.container {\n  display: flex;\n  gap: 20px;\n  justify-content: space-between;\n}',
        question: 'Which CSS property creates a flex container?',
        options: ['position: flex', 'display: flex', 'flex-direction: block'],
        correct: 1,
        explanation: 'display: flex turns an element into a flex container.'
      },
      {
        title: 'Responsive Design',
        objectives: ['Understand responsive layouts', 'Use media queries'],
        content: '<h2>Design for different screens</h2><p>Responsive design allows a website to adapt to different screen sizes, from mobile phones to large desktop displays.</p><p>Media queries let you apply CSS rules based on viewport characteristics.</p>',
        example: '@media (max-width: 600px) {\n  .layout {\n    grid-template-columns: 1fr;\n  }\n}',
        question: 'What is the purpose of a CSS media query?',
        options: ['To connect to a database', 'To adapt styles to device or viewport conditions', 'To add HTML headings'],
        correct: 1,
        explanation: 'Media queries apply styles based on viewport or device conditions.'
      },
      {
        title: 'CSS Grid Layout',
        objectives: ['Understand grid containers', 'Create two-dimensional layouts'],
        content: '<h2>Grid-based layouts</h2><p>CSS Grid is a layout system that organizes content into rows and columns.</p><p>It is useful for page layouts, course cards and structured content areas.</p>',
        example: '.course-grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 20px;\n}',
        question: 'Which CSS layout system is designed for rows and columns?',
        options: ['CSS Grid', 'HTML Forms', 'Text Decoration'],
        correct: 0,
        explanation: 'CSS Grid provides a two-dimensional layout system.'
      }
    ]
  },

  3: {
    title: 'Web Accessibility',
    category: 'Inclusive Design',
    description: 'Build inclusive digital experiences using accessibility principles.',
    icon: '♿',
    color: 'green',
    lessons: [
      {
        title: 'Accessibility Foundations',
        objectives: ['Understand inclusive design', 'Recognize common barriers'],
        content: '<h2>What is web accessibility?</h2><p>Web accessibility helps people with different abilities use websites and digital learning experiences.</p><p>Accessible design considers visual, auditory, motor and cognitive needs.</p>',
        example: '<button type="button">Start lesson</button>',
        question: 'What is the main goal of web accessibility?',
        options: ['Make websites usable by people with diverse abilities', 'Make websites more complicated', 'Remove all images'],
        correct: 0,
        explanation: 'Accessibility aims to make digital content and experiences usable by people with diverse abilities.'
      },
      {
        title: 'Semantic HTML and Screen Readers',
        objectives: ['Recognize semantic elements', 'Understand assistive technology'],
        content: '<h2>Meaningful page structure</h2><p>Semantic HTML communicates the meaning and purpose of page elements.</p><p>Elements such as main, nav, header and button provide meaningful structure that can support assistive technology.</p>',
        example: '<main>\n  <h1>Course Overview</h1>\n  <button>Start learning</button>\n</main>',
        question: 'Why use semantic HTML elements?',
        options: ['They provide meaningful structure and context', 'They automatically add animations', 'They replace CSS'],
        correct: 0,
        explanation: 'Semantic HTML gives content meaning and helps browsers and assistive technologies interpret it.'
      },
      {
        title: 'Keyboard Accessibility',
        objectives: ['Understand keyboard navigation', 'Recognize focus indicators'],
        content: '<h2>Navigate without a mouse</h2><p>Some users navigate interfaces using a keyboard or other alternative input devices.</p><p>Interactive controls should be reachable by keyboard and show a visible focus indicator.</p>',
        example: 'button:focus-visible {\n  outline: 3px solid #315ee8;\n  outline-offset: 3px;\n}',
        question: 'Which key is commonly used to move between interactive controls?',
        options: ['Tab', 'Escape only', 'Caps Lock'],
        correct: 0,
        explanation: 'The Tab key commonly moves keyboard focus between interactive controls.'
      },
      {
        title: 'Accessible Forms and Contrast',
        objectives: ['Recognize accessible labels', 'Understand text contrast'],
        content: '<h2>Clear and readable interfaces</h2><p>Forms should use meaningful labels, clear instructions and helpful error messages.</p><p>Text should have sufficient contrast against its background. WCAG 2.1 AA generally requires a 4.5:1 contrast ratio for normal text.</p>',
        example: '<label for="name">Your name</label>\n<input id="name" type="text" aria-describedby="name-help">\n<p id="name-help">Enter your preferred name.</p>',
        question: 'What is the WCAG 2.1 AA contrast requirement for normal text?',
        options: ['2:1', '4.5:1', '1:1'],
        correct: 1,
        explanation: 'WCAG 2.1 AA generally requires a contrast ratio of at least 4.5:1 for normal text.'
      }
    ]
  }
}

const finalQuizzes = {
  1: [
    { question: 'What is the main purpose of HTML?', options: ['Structure web content', 'Style web pages', 'Store database records', 'Run server processes'], correct: 0 },
    { question: 'Which element represents the main page heading?', options: ['<p>', '<h1>', '<title>', '<head>'], correct: 1 },
    { question: 'Which element creates a paragraph?', options: ['<div>', '<h2>', '<p>', '<br>'], correct: 2 },
    { question: 'Which attribute specifies a link destination?', options: ['src', 'href', 'alt', 'class'], correct: 1 },
    { question: 'Which element creates an unordered list?', options: ['<ol>', '<li>', '<ul>', '<dl>'], correct: 2 },
    { question: 'What is the purpose of the alt attribute on an image?', options: ['Set image size', 'Provide alternative text', 'Add a border', 'Create a hyperlink'], correct: 1 },
    { question: 'Which element is used to collect user input?', options: ['<form>', '<article>', '<footer>', '<nav>'], correct: 0 },
    { question: 'Why should form inputs have labels?', options: ['To add color', 'To identify inputs accessibly', 'To make forms shorter', 'To hide input values'], correct: 1 },
    { question: 'Which element represents navigation links?', options: ['<nav>', '<aside>', '<main>', '<section>'], correct: 0 },
    { question: 'What does semantic HTML improve?', options: ['Meaning and accessibility', 'Only page colors', 'Database speed', 'Image resolution'], correct: 0 }
  ],

  2: [
    { question: 'What is the primary purpose of CSS?', options: ['Style web pages', 'Structure content', 'Store information', 'Process server requests'], correct: 0 },
    { question: 'Which selector targets an element by its ID?', options: ['.header', '#header', 'header*', '@header'], correct: 1 },
    { question: 'Which CSS property changes text color?', options: ['background', 'font-style', 'color', 'text-align'], correct: 2 },
    { question: 'Which property adds space inside an element border?', options: ['margin', 'padding', 'gap', 'outline'], correct: 1 },
    { question: 'What does display: flex help create?', options: ['Flexible layouts', 'Database tables', 'HTML forms', 'Image files'], correct: 0 },
    { question: 'Which property controls the space between flex items?', options: ['padding', 'gap', 'border', 'opacity'], correct: 1 },
    { question: 'What is responsive design?', options: ['Design adapting to different screen sizes', 'A fixed desktop layout', 'A server-side language', 'A database feature'], correct: 0 },
    { question: 'What is a media query used for?', options: ['Adapt styles to device conditions', 'Create HTML headings', 'Store user accounts', 'Submit forms'], correct: 0 },
    { question: 'Which CSS layout system uses rows and columns?', options: ['Float', 'Grid', 'Inline', 'Position only'], correct: 1 },
    { question: 'Why test a website on mobile devices?', options: ['Ensure layout and usability work on small screens', 'Increase HTML file size', 'Remove all CSS', 'Disable navigation'], correct: 0 }
  ],

  3: [
    { question: 'What is web accessibility?', options: ['Making websites usable by people with different abilities', 'Adding animations to every page', 'Using only mobile layouts', 'Reducing website content'], correct: 0 },
    { question: 'What is the purpose of semantic HTML?', options: ['Give content meaningful structure', 'Add decorative effects', 'Replace CSS', 'Store passwords'], correct: 0 },
    { question: 'What does a screen reader do?', options: ['Reads digital content aloud or presents it through speech or braille', 'Changes screen colors', 'Creates website layouts', 'Compresses images'], correct: 0 },
    { question: 'Why is keyboard accessibility important?', options: ['Some users navigate without a mouse', 'It removes all page links', 'It hides form labels', 'It prevents screen readers'], correct: 0 },
    { question: 'Which key commonly moves focus through interactive elements?', options: ['Escape', 'Tab', 'Caps Lock', 'Print Screen'], correct: 1 },
    { question: 'What should a visible focus indicator do?', options: ['Show which element is currently focused', 'Hide keyboard navigation', 'Replace page headings', 'Disable links'], correct: 0 },
    { question: 'Why should form fields have clear labels?', options: ['Help users understand what information is required', 'Make inputs invisible', 'Reduce text contrast', 'Prevent keyboard access'], correct: 0 },
    { question: 'What does color contrast help improve?', options: ['Text readability', 'Database performance', 'Image file size', 'Server uptime'], correct: 0 },
    { question: 'Should color alone communicate important information?', options: ['Yes, always', 'No, use additional cues where needed', 'Only on mobile', 'Only in headings'], correct: 1 },
    { question: 'What is a useful accessibility testing approach?', options: ['Automated checks plus manual keyboard and screen-reader testing', 'Check only page colors', 'Test only with a mouse', 'Skip testing after development'], correct: 0 }
  ]
}

const course = computed(() => courseData[props.courseId])

if (!course.value) {
  throw new Error(`Course ${props.courseId} was not found.`)
}

const progressStorageKey = `learnlab-progress-v2-${props.courseId}`
const quizStorageKey = `learnlab-quiz-${props.courseId}`

const savedQuiz = readSavedData(quizStorageKey, {})

const quizAttempts = ref(
  Number.isInteger(savedQuiz.attempts) ? savedQuiz.attempts : 0
)
const bestScore = ref(
  Number.isFinite(savedQuiz.bestScore) ? savedQuiz.bestScore : 0
)
const lastScore = ref(
  Number.isInteger(savedQuiz.lastScore) ? savedQuiz.lastScore : 0
)

const savedLessons = readSavedData(progressStorageKey, [])

const completedLessons = ref(
  Array.isArray(savedLessons)
    ? [...new Set(savedLessons)].filter(
        index =>
          Number.isInteger(index) &&
          index >= 0 &&
          index < course.value.lessons.length
      )
    : []
)

const activeLesson = ref(0)
const showFinalQuiz = ref(false)
const quizAnswers = ref({})
const quizSubmitted = ref(false)

const selectedAnswer = ref(null)
const submittedAnswer = ref(false)

const lessonHeading = ref(null)
const finalQuizHeading = ref(null)

const courseProgress = computed(() =>
  Math.round(
    completedLessons.value.length /
    course.value.lessons.length * 100
  )
)

const currentLesson = computed(() =>
  course.value.lessons[activeLesson.value]
)

const quizQuestions = computed(() =>
  finalQuizzes[props.courseId]
)

const allLessonsCompleted = computed(() =>
  completedLessons.value.length === course.value.lessons.length
)

const answeredQuestionCount = computed(() =>
  Object.keys(quizAnswers.value).filter(
    key => quizAnswers.value[key] !== undefined
  ).length
)

const finalQuizScore = computed(() =>
  quizQuestions.value.filter(
    (question, index) =>
      quizAnswers.value[index] === question.correct
  ).length
)

const finalQuizPercentage = computed(() =>
  Math.round(
    finalQuizScore.value / quizQuestions.value.length * 100
  )
)

const finalQuizPassed = computed(() =>
  bestScore.value >= 70
)

const lessonAnnouncement = computed(() =>
  `Lesson ${activeLesson.value + 1} of ${course.value.lessons.length}: ${currentLesson.value.title}`
)

function emitProgress() {
  emit('progress', {
    courseId: props.courseId,
    progress: courseProgress.value,
    completed: completedLessons.value.length
  })
}

function isLessonCompleted(index) {
  return completedLessons.value.includes(index)
}

function selectLesson(index) {
  if (index < 0 || index >= course.value.lessons.length) return

  showFinalQuiz.value = false
  activeLesson.value = index
  selectedAnswer.value = null
  submittedAnswer.value = false
}

function checkAnswer() {
  if (selectedAnswer.value === null || submittedAnswer.value) return

  submittedAnswer.value = true
}

function markCompleted() {
  if (isLessonCompleted(activeLesson.value)) return

  completedLessons.value = [
    ...completedLessons.value,
    activeLesson.value
  ].sort((a, b) => a - b)

  try {
    localStorage.setItem(
      progressStorageKey,
      JSON.stringify(completedLessons.value)
    )
  } catch (error) {
    console.error('Unable to save lesson progress:', error)
  }

  emitProgress()
}

function nextLesson() {
  // Next only moves to the next lesson.
  // It never marks a lesson complete or opens the final quiz.
  if (activeLesson.value < course.value.lessons.length - 1) {
    selectLesson(activeLesson.value + 1)
  }
}

function previousLesson() {
  if (activeLesson.value > 0) {
    selectLesson(activeLesson.value - 1)
  }
}

function openFinalQuiz() {
  // The final quiz is accessible only after every lesson is complete.
  if (!allLessonsCompleted.value) return

  showFinalQuiz.value = true
  quizAnswers.value = {}
  quizSubmitted.value = false
}

function submitFinalQuiz() {
  if (
    quizAttempts.value >= 3 ||
    answeredQuestionCount.value !== quizQuestions.value.length ||
    quizSubmitted.value
  ) {
    return
  }

  quizSubmitted.value = true
  quizAttempts.value++

  lastScore.value = finalQuizScore.value

  bestScore.value = Math.max(
    bestScore.value,
    finalQuizPercentage.value
  )

  try {
    localStorage.setItem(
      quizStorageKey,
      JSON.stringify({
        attempts: quizAttempts.value,
        bestScore: bestScore.value,
        lastScore: lastScore.value
      })
    )
  } catch (error) {
    console.error('Unable to save quiz result:', error)
  }

  emit('grade', {
    courseId: props.courseId,
    courseTitle: course.value.title,
    score: lastScore.value,
    total: quizQuestions.value.length,
    percentage: bestScore.value,
    passed: bestScore.value >= 70,
    attempts: quizAttempts.value
  })
}

function retakeFinalQuiz() {
  if (quizAttempts.value >= 3) return

  quizAnswers.value = {}
  quizSubmitted.value = false
}

function goBack() {
  emit('back')
}

watch(
  [activeLesson, showFinalQuiz],
  async () => {
    await nextTick()

    if (showFinalQuiz.value) {
      finalQuizHeading.value?.focus()
    } else {
      lessonHeading.value?.focus()
    }
  }
)

onMounted(() => {
  emitProgress()
})
</script>

<template>
  <section class="course-page" aria-labelledby="course-title">

    <button
      type="button"
      class="back-button"
      @click="goBack"
    >
      <span aria-hidden="true">←</span>
      Back to dashboard
    </button>

    <header class="course-hero">
      <div
        :class="['course-hero-icon', course.color]"
        aria-hidden="true"
      >
        {{ course.icon }}
      </div>

      <span class="eyebrow">
        {{ course.category }} · BEGINNER
      </span>

      <h1 id="course-title">{{ course.title }}</h1>
      <p>{{ course.description }}</p>

      <div class="course-progress">
        <progress
          class="accessible-progress"
          :value="courseProgress"
          max="100"
          :aria-label="`${course.title} course progress`"
        ></progress>

        <span>
          {{ courseProgress }}% complete ·
          {{ completedLessons.length }} of {{ course.lessons.length }} lessons
        </span>
      </div>
    </header>

    <p class="sr-only" aria-live="polite" aria-atomic="true">
      {{ showFinalQuiz ? 'Final quiz opened.' : lessonAnnouncement }}
    </p>

    <div class="lesson-layout">

      <aside
        class="lesson-sidebar"
        aria-label="Course navigation"
      >
        <h2>Course lessons</h2>

        <nav aria-label="Lessons">
          <button
            v-for="(lesson, index) in course.lessons"
            :key="lesson.title"
            type="button"
            :class="{ selected: activeLesson === index && !showFinalQuiz }"
            :aria-current="activeLesson === index && !showFinalQuiz ? 'step' : undefined"
            @click="selectLesson(index)"
          >
            <span class="lesson-number" aria-hidden="true">
              {{ isLessonCompleted(index) ? '✓' : index + 1 }}
            </span>

            <span class="lesson-label">
              <strong>{{ lesson.title }}</strong>
              <small>
                {{ isLessonCompleted(index) ? 'Completed' : `Lesson ${index + 1}` }}
              </small>
            </span>
          </button>

          <button
            type="button"
            :class="{ selected: showFinalQuiz }"
            :disabled="!allLessonsCompleted"
            :aria-current="showFinalQuiz ? 'step' : undefined"
            @click="openFinalQuiz"
          >
            <span class="lesson-number" aria-hidden="true">
              {{ allLessonsCompleted ? '✓' : '🔒' }}
            </span>

            <span class="lesson-label">
              <strong>Final Quiz</strong>
              <small>
                {{ allLessonsCompleted
                  ? 'Ready to begin'
                  : 'Complete all lessons first' }}
              </small>
            </span>
          </button>
        </nav>
      </aside>

      <section
        v-if="showFinalQuiz"
        class="final-quiz"
        aria-labelledby="final-quiz-heading"
      >
        <div class="final-quiz-header">
          <span class="eyebrow">COURSE ASSESSMENT</span>

          <button
            type="button"
            class="secondary-button"
            @click="showFinalQuiz = false"
          >
            <span aria-hidden="true">←</span>
            Back to lessons
          </button>
        </div>

        <h2
          id="final-quiz-heading"
          ref="finalQuizHeading"
          tabindex="-1"
        >
          Final Quiz
        </h2>

        <p>
          Answer all 10 questions. You need at least 70% to pass.
          You have {{ Math.max(0, 3 - quizAttempts) }} attempts remaining.
        </p>

        <form @submit.prevent="submitFinalQuiz">
          <fieldset
            v-for="(question, index) in quizQuestions"
            :key="index"
            class="quiz-panel quiz-fieldset"
            :disabled="quizSubmitted"
          >
            <legend>
              {{ index + 1 }}. {{ question.question }}
            </legend>

            <label
              v-for="(option, optionIndex) in question.options"
              :key="optionIndex"
              class="quiz-option"
            >
              <input
                type="radio"
                :name="`final-${courseId}-${index}`"
                :value="optionIndex"
                v-model="quizAnswers[index]"
              />

              <span>{{ option }}</span>
            </label>

            <div
              v-if="quizSubmitted"
              class="answer-review"
            >
              <p>
                <strong>Your answer:</strong>
                {{ question.options[quizAnswers[index]] ?? 'No answer selected' }}
              </p>

              <p>
                <strong>Correct answer:</strong>
                {{ question.options[question.correct] }}
              </p>

              <p
                :class="quizAnswers[index] === question.correct
                  ? 'passed'
                  : 'not-passed'"
              >
                {{ quizAnswers[index] === question.correct
                  ? 'Correct'
                  : 'Incorrect' }}
              </p>
            </div>
          </fieldset>

          <p
            v-if="!quizSubmitted"
            class="quiz-instructions"
            aria-live="polite"
          >
            {{ answeredQuestionCount }} of {{ quizQuestions.length }} questions answered.
          </p>

          <button
            v-if="!quizSubmitted"
            type="submit"
            class="primary-button"
            :disabled="
              answeredQuestionCount !== quizQuestions.length ||
              quizAttempts >= 3
            "
          >
            Submit Final Quiz
          </button>
        </form>

        <div
          v-if="quizSubmitted"
          class="quiz-feedback"
          :class="finalQuizPassed ? 'correct' : 'incorrect'"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <h3>
            {{ finalQuizPassed
              ? 'Congratulations! You passed.'
              : 'Not passed yet. Keep learning!' }}
          </h3>

          <p>
            Your latest score:
            {{ lastScore }} / {{ quizQuestions.length }}
          </p>

          <p>Best score: {{ bestScore }}%</p>
          <p>Attempts used: {{ quizAttempts }} / 3</p>

          <p>
            {{ finalQuizPassed
              ? 'You have successfully passed the final assessment.'
              : 'You need at least 70% to pass. Review the lessons and try again.' }}
          </p>

          <button
            v-if="quizAttempts < 3"
            type="button"
            class="primary-button"
            @click="retakeFinalQuiz"
          >
            Retake Quiz ({{ 3 - quizAttempts }} attempts left)
          </button>

          <p v-else>
            You have reached the maximum of 3 attempts.
            Your best score is {{ bestScore }}%.
          </p>
        </div>
      </section>

      <article
        v-else
        class="lesson-content"
        aria-labelledby="lesson-heading"
      >
        <span class="eyebrow">
          LESSON {{ activeLesson + 1 }} OF {{ course.lessons.length }}
        </span>

        <h2
          id="lesson-heading"
          ref="lessonHeading"
          tabindex="-1"
        >
          {{ currentLesson.title }}
        </h2>

        <section class="objectives" aria-labelledby="objectives-heading">
          <h3 id="objectives-heading">Learning objectives</h3>

          <p>By the end of this lesson, you will be able to:</p>

          <ul>
            <li
              v-for="objective in currentLesson.objectives"
              :key="objective"
            >
              {{ objective }}
            </li>
          </ul>
        </section>

        <section
          class="lesson-reading"
          aria-label="Lesson material"
          v-html="currentLesson.content"
        ></section>

        <section class="code-example" aria-labelledby="example-heading">
          <h3 id="example-heading">Code example</h3>

          <pre><code>{{ currentLesson.example }}</code></pre>
        </section>

        <section
          class="quiz-panel"
          aria-labelledby="knowledge-check-heading"
        >
          <span class="eyebrow">KNOWLEDGE CHECK</span>

          <form @submit.prevent="checkAnswer">
            <fieldset
              class="quiz-fieldset"
              :disabled="submittedAnswer"
            >
              <legend id="knowledge-check-heading">
                {{ currentLesson.question }}
              </legend>

              <label
                v-for="(option, index) in currentLesson.options"
                :key="index"
                class="quiz-option"
              >
                <input
                  type="radio"
                  :name="`lesson-${courseId}-${activeLesson}`"
                  :value="index"
                  v-model="selectedAnswer"
                />

                <span>{{ option }}</span>
              </label>
            </fieldset>

            <button
              type="submit"
              class="primary-button"
              :disabled="selectedAnswer === null || submittedAnswer"
            >
              Check answer
            </button>
          </form>

          <div
            v-if="submittedAnswer"
            :class="[
              'quiz-feedback',
              selectedAnswer === currentLesson.correct
                ? 'correct'
                : 'incorrect'
            ]"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <strong>
              {{ selectedAnswer === currentLesson.correct
                ? 'Correct! Well done.'
                : 'Not quite. Review the explanation below.' }}
            </strong>

            <p>{{ currentLesson.explanation }}</p>

            <p v-if="selectedAnswer !== currentLesson.correct">
              <strong>Correct answer:</strong>
              {{ currentLesson.options[currentLesson.correct] }}
            </p>
          </div>
        </section>

        <div class="lesson-actions">
          <button
            type="button"
            class="secondary-button"
            :disabled="activeLesson === 0"
            @click="previousLesson"
          >
            <span aria-hidden="true">←</span>
            Previous
          </button>

          <button
            type="button"
            class="complete-button"
            @click="markCompleted"
            :disabled="isLessonCompleted(activeLesson)"
            :aria-label="isLessonCompleted(activeLesson)
              ? `${currentLesson.title} completed`
              : `Mark ${currentLesson.title} as complete`"
          >
            {{ isLessonCompleted(activeLesson)
              ? '✓ Completed'
              : 'Mark lesson complete' }}
          </button>

          <button
            v-if="activeLesson < course.lessons.length - 1"
            type="button"
            class="primary-button"
            @click="nextLesson"
          >
            Next Lesson
            <span aria-hidden="true">→</span>
          </button>

          <button
            v-else
            type="button"
            class="primary-button"
            :disabled="!allLessonsCompleted"
            @click="openFinalQuiz"
          >
            {{ allLessonsCompleted
              ? 'Start Final Quiz'
              : 'Complete all lessons first' }}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </article>
    </div>
  </section>
</template>
