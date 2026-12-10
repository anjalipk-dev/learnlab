# LearnLab — Interactive Courseware & SCORM 1.2 Demo

**Live demo:** https://anjalipk-dev.github.io/learnlab/  
**GitHub repository:** https://github.com/anjalipk-dev/learnlab

LearnLab is an interactive e-learning courseware project built with Vue 3 and Vite. It provides a learner-facing dashboard, structured lessons, quizzes, progress tracking, and SCORM 1.2 packages designed for use in a compatible Learning Management System (LMS).

## Courses

- **HTML Fundamentals**
- **CSS & Responsive Design**
- **Web Accessibility**

Each course contains four lessons and a 10-question final quiz. The quiz pass threshold is 70%, with a maximum of three attempts.

## Features

- Course dashboard and course navigation
- Structured lesson content
- Interactive final quizzes
- Quiz scoring and pass/fail feedback
- Learner progress tracking
- Browser-local progress persistence using `localStorage`
- SCORM 1.2 runtime integration
- Separate SCORM 1.2 package for each course
- SCORM reporting for completion, success status, score, and learner session data

## Technology

- Vue 3
- JavaScript
- Vite
- SCORM 1.2
- HTML and CSS
- Browser `localStorage`

## SCORM 1.2 Integration and Validation

Each course was packaged as a separate SCORM 1.2 ZIP package and uploaded to SCORM Cloud for launch and end-to-end testing.

The integration communicates with the SCORM 1.2 API to initialize and finish learner sessions, restore and save suspend data, report quiz scores, update lesson status, and commit learner data to the LMS.

### SCORM Cloud test evidence

| Course | Completion | Success | Score |
|---|---|---|---:|
| HTML Fundamentals | Complete | Passed | 100% |
| CSS & Responsive Design | Complete | Passed | 90% |
| Web Accessibility | Complete | Passed | Score not listed here |

The three course packages successfully passed SCORM Cloud testing. The screenshots below show the HTML Fundamentals and CSS & Responsive Design registration reports.

#### HTML Fundamentals — SCORM Cloud report

![HTML Fundamentals SCORM Cloud report](screenshots/html-scorm-report.webp)

#### CSS & Responsive Design — SCORM Cloud report

![CSS & Responsive Design SCORM Cloud report](screenshots/css-responsive-scorm-report.webp)

## Run locally

```bash
npm install
npm run dev
```

Vite will print the local development URL in the terminal.

## Build for production

```bash
npm run build
```

The production build is generated in the `dist` folder.

## SCORM package generation

The project includes a PowerShell build script for generating the separate SCORM course packages:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\build-scorm.ps1
```

Upload the generated course ZIP packages to a SCORM 1.2-compatible LMS or a testing environment such as SCORM Cloud.

## Deployment

The public demo is deployed using GitHub Pages and GitHub Actions:

https://anjalipk-dev.github.io/learnlab/

**Note:** The GitHub Pages demo is a static frontend. Learner progress in the public demo is stored locally in the visitor's browser. SCORM tracking and LMS reporting are demonstrated by launching the separately generated SCORM packages in SCORM Cloud or another compatible LMS; the public GitHub Pages site is not itself an LMS backend.

## Project purpose

LearnLab demonstrates practical courseware development skills, including interactive learning content, assessment logic, learner progress handling, SCORM 1.2 packaging, and LMS interoperability testing.
