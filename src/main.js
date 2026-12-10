import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
import { initializeScorm, finishScorm } from './scorm'

const scormCourseId = Number(import.meta.env.VITE_SCORM_COURSE_ID || 0)

if (scormCourseId) {
    initializeScorm(scormCourseId)
    window.addEventListener('beforeunload', finishScorm)
}

createApp(App).mount('#app')
