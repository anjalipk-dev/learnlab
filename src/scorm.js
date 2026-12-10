
let scormAPI = null;
let scormInitialized = false;
let activeCourseId = null;

function findAPI(startWindow) {
    function searchWindowChain(win) {
        let currentWindow = win;

        for (let i = 0; i < 500; i++) {
            if (!currentWindow) {
                return null;
            }

            try {
                if (currentWindow.API) {
                    console.log('LearnLab: SCORM API found in window chain.');
                    return currentWindow.API;
                }

                if (currentWindow.parent === currentWindow) {
                    break;
                }

                currentWindow = currentWindow.parent;
            } catch (error) {
                console.warn(
                    'LearnLab: Cannot access this window in API search.',
                    error
                );
                break;
            }
        }

        return null;
    }

    // Search current window and all its parent windows.
    let api = searchWindowChain(startWindow);

    if (api) {
        return api;
    }

    // Search opener window and all its parent windows.
    try {
        if (startWindow.opener) {
            api = searchWindowChain(startWindow.opener);

            if (api) {
                return api;
            }

            // Check one additional opener level if available.
            if (startWindow.opener.opener) {
                api = searchWindowChain(startWindow.opener.opener);

                if (api) {
                    return api;
                }
            }
        }
    } catch (error) {
        console.warn(
            'LearnLab: Cannot access opener window during API search.',
            error
        );
    }

    console.error('LearnLab: SCORM 1.2 API could not be located.');
    return null;
}

function readJSON(key, fallback) {
    try {
        return JSON.parse(
            localStorage.getItem(key) || JSON.stringify(fallback)
        );
    } catch {
        return fallback;
    }
}

function setScormValue(element, value) {
    const result = scormAPI.LMSSetValue(element, String(value));

    if (result !== 'true' && result !== true) {
        const errorCode = scormAPI.LMSGetLastError();
        const errorMessage = scormAPI.LMSGetErrorString(errorCode);

        console.error(`SCORM SetValue failed: ${element}`, {
            value,
            result,
            errorCode,
            errorMessage
        });

        return false;
    }

    console.log(`SCORM SetValue success: ${element} = ${value}`);
    return true;
}

function commitScorm() {
    const result = scormAPI.LMSCommit('');

    console.log('SCORM Commit result:', result);

    const errorCode = scormAPI.LMSGetLastError();

    console.log(
        'SCORM Last Error:',
        errorCode,
        scormAPI.LMSGetErrorString(errorCode)
    );

    return result === 'true' || result === true;
}

export function initializeScorm(courseId) {
    activeCourseId = Number(courseId);
    scormAPI = findAPI(window);

    if (!scormAPI) {
        console.warn(
            'LearnLab: SCORM API not found. Running without LMS communication.'
        );

        return false;
    }

    try {
        const result = scormAPI.LMSInitialize('');

        if (result !== 'true' && result !== true) {
            const errorCode = scormAPI.LMSGetLastError();

            console.error(
                'LearnLab: SCORM initialization failed.',
                errorCode,
                scormAPI.LMSGetErrorString(errorCode)
            );

            return false;
        }

        scormInitialized = true;

        console.log('LearnLab SCORM API found:', scormAPI);
        console.log('LearnLab SCORM initialized:', scormInitialized);

        console.log(
            'Current LMS lesson status:',
            scormAPI.LMSGetValue('cmi.core.lesson_status')
        );

        console.log(
            'Current LMS score:',
            scormAPI.LMSGetValue('cmi.core.score.raw')
        );

        console.log(
            'Current LMS suspend data:',
            scormAPI.LMSGetValue('cmi.suspend_data')
        );

        // Restore this course's saved state from the LMS.
        const savedData = scormAPI.LMSGetValue('cmi.suspend_data');

        if (savedData) {
            try {
                const state = JSON.parse(savedData);

                if (Number(state.courseId) === activeCourseId) {
                    if (Array.isArray(state.completedLessons)) {
                        localStorage.setItem(
                            `learnlab-progress-v2-${activeCourseId}`,
                            JSON.stringify(state.completedLessons)
                        );
                    }

                    if (state.quiz && typeof state.quiz === 'object') {
                        localStorage.setItem(
                            `learnlab-quiz-${activeCourseId}`,
                            JSON.stringify(state.quiz)
                        );
                    }

                    console.log(
                        'LearnLab: Restored learner progress from SCORM.'
                    );
                }
            } catch {
                console.warn(
                    'LearnLab: Could not restore SCORM suspend data.'
                );
            }
        }

        return true;
    } catch (error) {
        console.error(
            'LearnLab: SCORM initialization error:',
            error
        );

        return false;
    }
}

export function updateScorm(data) {
    if (!scormInitialized || !scormAPI) {
        console.warn('LearnLab: SCORM is not initialized.');
        return;
    }

    if (Number(data.courseId) !== activeCourseId) {
        console.warn('LearnLab: Course ID does not match active SCORM course.');
        return;
    }

    try {
        const progressKey =
            `learnlab-progress-v2-${activeCourseId}`;

        const quizKey =
            `learnlab-quiz-${activeCourseId}`;

        const completedLessons = readJSON(progressKey, []);

        const quiz = readJSON(quizKey, {
            attempts: 0,
            bestScore: 0,
            lastScore: 0
        });

        const state = {
            courseId: activeCourseId,
            completedLessons,
            quiz
        };

        const suspendData = JSON.stringify(state);

        // SCORM 1.2 suspend_data has a 4,096-character limit.
        if (suspendData.length <= 4096) {
            setScormValue(
                'cmi.suspend_data',
                suspendData
            );
        } else {
            console.warn(
                'LearnLab: SCORM suspend data exceeds 4096 characters.'
            );
        }

        // Save lesson location.
        setScormValue(
            'cmi.core.lesson_location',
            String(completedLessons.length)
        );

        // Save quiz score only after at least one attempt.
        if (Number(quiz.attempts) > 0) {
            const score = Math.max(
                0,
                Math.min(100, Number(quiz.bestScore) || 0)
            );

            setScormValue(
                'cmi.core.score.raw',
                score
            );

            setScormValue(
                'cmi.core.score.min',
                0
            );

            setScormValue(
                'cmi.core.score.max',
                100
            );
        }

        // Determine SCORM course status.
        let status = 'incomplete';

        if (Number(data.progress) >= 100) {
            if (Number(quiz.bestScore) >= 70) {
                status = 'passed';
            } else if (Number(quiz.attempts) >= 3) {
                status = 'failed';
            } else {
                status = 'completed';
            }
        }

        setScormValue(
            'cmi.core.lesson_status',
            status
        );

        console.log('LearnLab SCORM update:', {
            courseId: activeCourseId,
            progress: data.progress,
            completedLessons: completedLessons.length,
            quizAttempts: quiz.attempts,
            bestScore: quiz.bestScore,
            lastScore: quiz.lastScore,
            lessonStatus: status
        });

        commitScorm();
    } catch (error) {
        console.error(
            'LearnLab: Could not update SCORM data:',
            error
        );
    }
}

export function finishScorm() {
    if (!scormInitialized || !scormAPI) {
        return;
    }

    try {
        commitScorm();

        const finishResult = scormAPI.LMSFinish('');

        console.log('SCORM Finish result:', finishResult);

        scormInitialized = false;
    } catch (error) {
        console.error(
            'LearnLab: SCORM finish error:',
            error
        );
    }
}
