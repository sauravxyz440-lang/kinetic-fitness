// Kinetic Fitness Studio — Main SPA Controller

import {
  EXERCISES,
  MUSCLE_GROUPS,
  EQUIPMENT_TYPES,
  GOAL_PRESETS,
  ACCENT_PRESETS,
  getExerciseById,
  isoDate,
} from './data.js?v=8';
import {
  getState,
  updateState,
  subscribe,
  resetDemoData,
  completeSignUp,
  replaceState,
  displayWeight,
  inputToKg,
  formatWeight,
  formatVolume,
  calcWorkoutVolumeKg,
  calcCompletedSets,
  calcTotalSets,
  estimateCalories,
  getTodayStats,
  getCurrentWeekWorkouts,
  getStreakDays,
  getExercisePR,
  getMuscleBreakdown,
  addHydration,
} from './store.js?v=8';
import { renderRing, renderBarChart, renderLineChart, renderHeatmap } from './charts.js?v=8';
import { playSetComplete, playRestDone, playWorkoutComplete } from './audio.js?v=8';
import { mountExercise3D } from './exercise3d.js?v=8';

// Coach email notification endpoint for new client sign-ups (FormSubmit — free static email relay)
const LEAD_NOTIFY_ENDPOINT = 'https://formsubmit.co/ajax/sauravxyz440@gmail.com';

function sendSignUpLeadEmail(lead) {
  try {
    const goalObj = GOAL_PRESETS.find((g) => g.id === lead.goal);
    const payload = {
      _subject: `New Kinetic Sign-Up: ${lead.name}`,
      _template: 'table',
      _captcha: 'false',
      'Client Name': lead.name,
      'Client Email': lead.email || 'Not provided',
      'Primary Goal': goalObj ? goalObj.label : lead.goal,
      'Experience Level': lead.experience,
      'Weight Unit': lead.unit.toUpperCase(),
      'Theme & Accent': `${lead.theme} / ${lead.accent}`,
      'Workouts Per Week': String(lead.goals?.weeklyWorkouts ?? ''),
      'Daily Active Minutes': String(lead.goals?.dailyMinutes ?? ''),
      'Daily Water Goal (ml)': String(lead.goals?.dailyWaterMl ?? ''),
      'Starting Data': lead.startFresh ? 'Start Fresh (Blank Log)' : 'Loaded Sample History',
      'Signed Up At': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      'App URL': window.location.href,
    };
    fetch(LEAD_NOTIFY_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    }).catch(() => {});
  } catch {
    // Never block the user's app experience if offline or blocked
  }
}

// UI transient state
let currentRoute = 'dashboard';
let exerciseSearch = '';
let exerciseMuscleFilter = 'All';
let exerciseEquipmentFilter = 'All';
let progressRange = '4w'; // '4w' | '12w' | 'all'

// Live timers
let elapsedInterval = null;
let restInterval = null;
let restRemainingSec = 0;
let restTotalSec = 90;
let lastFocusedBeforeModal = null;
let active3DViewer = null;

// DOM refs
const mainEl = document.getElementById('main-content');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalTitleEl = document.getElementById('modal-title');
const modalBodyEl = document.getElementById('modal-body');
const modalFooterEl = document.getElementById('modal-footer');
const toastRegion = document.getElementById('toast-region');
const liveBanner = document.getElementById('live-banner');
const liveBannerTitle = document.getElementById('live-banner-title');
const liveBannerTimer = document.getElementById('live-banner-timer');
const sidebarActiveDot = document.getElementById('sidebar-active-dot');
const importFileInput = document.getElementById('import-file-input');

// Helpers
function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function plural(count, singular, pluralForm = `${singular}s`) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatRelativeDate(isoStr) {
  const d = new Date(isoStr);
  const today = isoDate(new Date());
  const yest = new Date();
  yest.setDate(yest.getDate() - 1);
  const target = isoDate(d);
  if (target === today) return 'Today';
  if (target === isoDate(yest)) return 'Yesterday';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function getIntensityBadgeClass(intensity) {
  const val = String(intensity || '').toLowerCase();
  if (val.includes('cardio') || val.includes('hiit')) return 'badge-coral';
  if (val.includes('recovery') || val.includes('mobility')) return 'badge-cyan';
  if (val.includes('hyper')) return 'badge-violet';
  return 'badge-accent';
}

function showToast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastRegion.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 200ms ease';
    setTimeout(() => el.remove(), 220);
  }, 2600);
}

// Accessible Modal Management
function openModal({ title, bodyHtml, footerHtml = '', onMount }) {
  lastFocusedBeforeModal = document.activeElement;
  modalTitleEl.textContent = title;
  modalBodyEl.innerHTML = bodyHtml;
  modalFooterEl.innerHTML = footerHtml;
  modalBackdrop.hidden = false;
  if (typeof onMount === 'function') onMount(modalBodyEl, modalFooterEl);
  const focusable = modalBackdrop.querySelector('button, [href], input, select, textarea');
  if (focusable) focusable.focus();
}

function closeModal() {
  if (modalBackdrop.hidden) return;
  if (active3DViewer) {
    active3DViewer.destroy();
    active3DViewer = null;
  }
  modalBackdrop.hidden = true;
  modalBodyEl.innerHTML = '';
  modalFooterEl.innerHTML = '';
  const st = getState();
  applyTheme(st.profile.theme, st.profile.accent);
  if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
    lastFocusedBeforeModal.focus();
  }
}

document.getElementById('modal-close').addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modalBackdrop.hidden) {
    closeModal();
  }
  if (e.key === 'Tab' && !modalBackdrop.hidden) {
    const focusables = modalBackdrop.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// Theme & Chrome Sync
function applyTheme(theme, accent = getState().profile.accent) {
  const resolved = theme === 'light' ? 'light' : 'dark';
  const resolvedAccent = ACCENT_PRESETS.some((a) => a.id === accent) ? accent : 'lime';
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.setAttribute('data-accent', resolvedAccent);
  const label = document.getElementById('theme-label');
  if (label) label.textContent = resolved === 'dark' ? 'Light mode' : 'Dark mode';
}

function toggleTheme() {
  updateState((s) => {
    s.profile.theme = s.profile.theme === 'dark' ? 'light' : 'dark';
  });
}

function syncChrome() {
  const st = getState();
  applyTheme(st.profile.theme);

  const name = st.profile.name?.trim() || 'Guest';
  const hasProfile = Boolean(st.profile.name?.trim());
  const nameEl = document.getElementById('profile-name');
  const avatarEl = document.getElementById('profile-avatar');
  const streakEl = document.getElementById('profile-streak');
  if (nameEl) nameEl.textContent = name;
  if (avatarEl) avatarEl.textContent = hasProfile ? st.profile.name.trim().charAt(0).toUpperCase() : 'K';
  const streak = getStreakDays();
  if (streakEl) streakEl.textContent = hasProfile ? `${streak} day${streak === 1 ? '' : 's'} streak` : 'Tap to sign up';

  // Keep Sign Up button prominent for guests, subtle once signed up
  const sbSignup = document.getElementById('btn-sidebar-signup');
  if (sbSignup) {
    if (hasProfile) {
      sbSignup.className = 'sidebar-signup-subtle';
      sbSignup.textContent = '+ New Profile';
      sbSignup.setAttribute('aria-label', 'Create a new profile');
    } else {
      sbSignup.className = 'btn btn-primary btn-sm';
      sbSignup.textContent = 'Sign Up Free';
      sbSignup.setAttribute('aria-label', 'Sign up free and customize your app');
    }
  }
  const mobSignup = document.getElementById('btn-mobile-signup');
  if (mobSignup) {
    mobSignup.hidden = hasProfile;
  }

  // Update nav active states
  document.querySelectorAll('[data-route]').forEach((btn) => {
    const isActive = btn.dataset.route === currentRoute;
    btn.classList.toggle('active', isActive);
    if (isActive) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  // Active workout indicator & mini banner
  const active = st.activeWorkout;
  if (sidebarActiveDot) sidebarActiveDot.hidden = !active;
  if (active && currentRoute !== 'workouts') {
    liveBanner.hidden = false;
    liveBannerTitle.textContent = active.name;
    liveBannerTimer.textContent = formatClock((Date.now() - active.startedAtMs) / 1000);
  } else {
    liveBanner.hidden = true;
  }
}

// Timers
function ensureElapsedTimer() {
  if (elapsedInterval) clearInterval(elapsedInterval);
  elapsedInterval = setInterval(() => {
    const active = getState().activeWorkout;
    if (!active) {
      clearInterval(elapsedInterval);
      elapsedInterval = null;
      return;
    }
    const elapsedText = formatClock((Date.now() - active.startedAtMs) / 1000);
    const liveClockEl = document.getElementById('active-elapsed-clock');
    if (liveClockEl) liveClockEl.textContent = elapsedText;
    if (!liveBanner.hidden) liveBannerTimer.textContent = elapsedText;
  }, 1000);
}

function startRestTimer(seconds) {
  const sec = Math.max(5, Math.round(seconds));
  restTotalSec = sec;
  restRemainingSec = sec;
  if (restInterval) clearInterval(restInterval);
  updateRestPanelDOM();
  restInterval = setInterval(() => {
    restRemainingSec -= 1;
    if (restRemainingSec <= 0) {
      clearInterval(restInterval);
      restInterval = null;
      restRemainingSec = 0;
      playRestDone(getState().profile.soundEnabled);
      showToast('Rest complete — time for your next set!');
    }
    updateRestPanelDOM();
  }, 1000);
}

function stopRestTimer() {
  if (restInterval) clearInterval(restInterval);
  restInterval = null;
  restRemainingSec = 0;
  updateRestPanelDOM();
}

function updateRestPanelDOM() {
  const clock = document.getElementById('rest-clock');
  const status = document.getElementById('rest-status');
  const bar = document.getElementById('rest-progress-fill');
  if (clock) clock.textContent = formatClock(restRemainingSec);
  if (status) status.textContent = restRemainingSec > 0 ? 'Recovering...' : 'Ready to lift';
  if (bar) {
    const pct = restTotalSec > 0 ? ((restTotalSec - restRemainingSec) / restTotalSec) * 100 : 0;
    bar.style.width = `${restRemainingSec > 0 ? Math.min(100, Math.max(0, pct)) : 0}%`;
  }
}

// Navigation
function navigate(route) {
  currentRoute = route;
  syncChrome();
  render();
  mainEl.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

// Workout Actions
function startWorkoutFromTemplate(template) {
  const startedAtMs = Date.now();
  const unit = getState().profile.unit;
  const exercises = template.exercises.map((item) => {
    const meta = getExerciseById(item.exerciseId);
    const pr = getExercisePR(item.exerciseId);
    const baseWeightKg = item.weightKg ?? (pr.maxWeightKg || meta?.defaultWeightKg || 0);
    const sets = Array.from({ length: item.sets || 3 }, () => ({
      reps: item.reps || meta?.defaultReps || 10,
      weightKg: baseWeightKg,
      done: false,
    }));
    return { exerciseId: item.exerciseId, sets };
  });

  updateState((s) => {
    s.activeWorkout = {
      id: `w-${Date.now()}`,
      name: template.name,
      templateId: template.id || null,
      startedAtMs,
      startedAt: new Date(startedAtMs).toISOString(),
      exercises,
    };
  });
  ensureElapsedTimer();
  navigate('workouts');
  showToast(`Started "${template.name}" (${unit.toUpperCase()} mode)`);
}

function startBlankWorkout() {
  const startedAtMs = Date.now();
  updateState((s) => {
    s.activeWorkout = {
      id: `w-${Date.now()}`,
      name: 'Freestyle Session',
      templateId: null,
      startedAtMs,
      startedAt: new Date(startedAtMs).toISOString(),
      exercises: [],
    };
  });
  ensureElapsedTimer();
  navigate('workouts');
  openAddExerciseModal();
}

function finishWorkoutModal() {
  const active = getState().activeWorkout;
  if (!active) return;
  const elapsedMin = Math.max(1, Math.round((Date.now() - active.startedAtMs) / 60000));
  const completedSets = calcCompletedSets(active);
  const volumeKg = calcWorkoutVolumeKg(active);
  const estCals = estimateCalories(elapsedMin, completedSets);

  if (completedSets === 0) {
    openModal({
      title: 'No sets completed yet',
      bodyHtml: `<p class="muted">Complete at least one set before saving, or discard this session.</p>`,
      footerHtml: `
        <button type="button" class="btn btn-ghost" data-action="close-modal">Keep Going</button>
        <button type="button" class="btn btn-danger" id="btn-discard-confirm">Discard Session</button>
      `,
      onMount: (body, footer) => {
        footer.querySelector('[data-action="close-modal"]').addEventListener('click', closeModal);
        footer.querySelector('#btn-discard-confirm').addEventListener('click', () => {
          stopRestTimer();
          updateState((s) => {
            s.activeWorkout = null;
          });
          closeModal();
          showToast('Workout discarded.');
        });
      },
    });
    return;
  }

  openModal({
    title: 'Finish & Save Workout',
    bodyHtml: `
      <div class="grid-3">
        <div class="kpi-card">
          <span class="kpi-label">Duration</span>
          <span class="kpi-value">${elapsedMin}m</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Volume</span>
          <span class="kpi-value" style="font-size:1.25rem;">${formatVolume(volumeKg)}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Est. Burn</span>
          <span class="kpi-value">${estCals}</span>
        </div>
      </div>
      <div class="form-grid">
        <div class="field full">
          <label for="finish-name">Session Name</label>
          <input id="finish-name" class="input" type="text" value="${escapeHtml(active.name)}" />
        </div>
        <div class="field">
          <label for="finish-duration">Duration (minutes)</label>
          <input id="finish-duration" class="input" type="number" min="1" max="300" value="${elapsedMin}" />
        </div>
        <div class="field">
          <label for="finish-rpe">Perceived Effort (RPE 1–10)</label>
          <input id="finish-rpe" class="input" type="number" min="1" max="10" value="8" />
        </div>
        <div class="field full">
          <label for="finish-notes">Notes (optional)</label>
          <textarea id="finish-notes" class="textarea" placeholder="How did energy, form, and pacing feel today?"></textarea>
        </div>
      </div>
    `,
    footerHtml: `
      <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
      <button type="button" class="btn btn-primary" id="btn-save-workout">Save Workout</button>
    `,
    onMount: (body, footer) => {
      footer.querySelector('[data-action="close-modal"]').addEventListener('click', closeModal);
      footer.querySelector('#btn-save-workout').addEventListener('click', () => {
        const finalName = body.querySelector('#finish-name').value.trim() || active.name;
        const durationMin = Math.max(1, Number(body.querySelector('#finish-duration').value) || elapsedMin);
        const rpe = Math.min(10, Math.max(1, Number(body.querySelector('#finish-rpe').value) || 8));
        const notes = body.querySelector('#finish-notes').value.trim();
        const cleanedExercises = active.exercises
          .map((ex) => ({
            exerciseId: ex.exerciseId,
            sets: ex.sets.filter((set) => set.done),
          }))
          .filter((ex) => ex.sets.length > 0);

        const saved = {
          id: active.id,
          name: finalName,
          startedAt: active.startedAt,
          durationMin,
          calories: estimateCalories(durationMin, completedSets),
          rpe,
          notes,
          exercises: cleanedExercises,
        };

        stopRestTimer();
        updateState((s) => {
          s.history.unshift(saved);
          s.activeWorkout = null;
        });
        playWorkoutComplete(getState().profile.soundEnabled);
        closeModal();
        showToast(`Saved "${finalName}" — great work!`);
        navigate('dashboard');
      });
    },
  });
}

// Modals: Exercise Picker, Exercise Detail, Template Builder, History Detail, Settings, Body Metric
function openAddExerciseModal() {
  let query = '';
  let muscle = 'All';

  const renderList = (container) => {
    const filtered = EXERCISES.filter((ex) => {
      const mOk = muscle === 'All' || ex.muscle === muscle;
      const qOk = !query || ex.name.toLowerCase().includes(query) || ex.muscle.toLowerCase().includes(query);
      return mOk && qOk;
    });
    container.innerHTML = filtered.length
      ? filtered
          .map(
            (ex) => `
        <button type="button" class="list-row" data-pick-ex="${ex.id}">
          <div class="list-row-left">
            <strong>${escapeHtml(ex.name)}</strong>
            <span class="text-xs muted">${escapeHtml(ex.muscle)} · ${escapeHtml(ex.equipment)}</span>
          </div>
          <span class="badge badge-accent">+ Add</span>
        </button>
      `,
          )
          .join('')
      : `<div class="empty-state text-sm">No matching exercises.</div>`;

    container.querySelectorAll('[data-pick-ex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const exId = btn.dataset.pickEx;
        const ex = getExerciseById(exId);
        if (!ex) return;
        const pr = getExercisePR(exId);
        const wKg = pr.maxWeightKg || ex.defaultWeightKg || 0;
        updateState((s) => {
          if (!s.activeWorkout) return;
          s.activeWorkout.exercises.push({
            exerciseId: exId,
            sets: Array.from({ length: ex.defaultSets || 3 }, () => ({
              reps: ex.defaultReps || 10,
              weightKg: wKg,
              done: false,
            })),
          });
        });
        closeModal();
        showToast(`Added ${ex.name}`);
      });
    });
  };

  openModal({
    title: 'Add Exercise to Session',
    bodyHtml: `
      <div class="search-box">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m21 21-4.35-4.35" />
        </svg>
        <label class="sr-only" for="picker-search">Search exercises</label>
        <input id="picker-search" class="input" type="search" placeholder="Search by name or muscle..." />
      </div>
      <div class="chip-row" id="picker-muscles">
        ${['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Mobility']
          .map((m) => `<button type="button" class="chip ${m === 'All' ? 'active' : ''}" data-pm="${m}">${m}</button>`)
          .join('')}
      </div>
      <div class="row-list" id="picker-list" style="max-height: 320px; overflow-y: auto;"></div>
    `,
    onMount: (body) => {
      const list = body.querySelector('#picker-list');
      renderList(list);
      body.querySelector('#picker-search').addEventListener('input', (e) => {
        query = e.target.value.trim().toLowerCase();
        renderList(list);
      });
      body.querySelectorAll('[data-pm]').forEach((chip) => {
        chip.addEventListener('click', () => {
          muscle = chip.dataset.pm;
          body.querySelectorAll('[data-pm]').forEach((c) => c.classList.toggle('active', c === chip));
          renderList(list);
        });
      });
    },
  });
}

function openExerciseDetailModal(exerciseId) {
  const ex = getExerciseById(exerciseId);
  if (!ex) return;
  const pr = getExercisePR(exerciseId);
  const st = getState();

  const viewerSectionHtml = `
    <div class="viewer3d-wrap" id="ex-3d-viewer" aria-label="Interactive 3D exercise animation"></div>
  `;

  const keepInMindHtml =
    Array.isArray(ex.keepInMind) && ex.keepInMind.length
      ? `
      <div class="mind-block" role="note" aria-label="Things to keep in mind">
        <h3 class="guide-block-title">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
          </svg>
          <span>Things to Keep in Mind</span>
        </h3>
        <ul class="mind-list">
          ${ex.keepInMind.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}
        </ul>
      </div>
    `
      : '';

  const mw = ex.musclesWorked;
  const musclesHtml = mw
    ? `
      <div class="muscles-card" role="region" aria-label="Body parts and muscles worked">
        <h3 class="guide-block-title">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="5" r="2.5" />
            <path d="M12 7.5v6m-5-3.5h10M12 13.5l-3.5 7M12 13.5l3.5 7" />
          </svg>
          <span>Body Parts &amp; Muscles Affected</span>
        </h3>
        ${mw.impact ? `<p class="muscles-impact">${escapeHtml(mw.impact)}</p>` : ''}
        <div class="muscle-tier-row">
          <span class="muscle-tier-label"><span class="v3d-dot primary"></span> Main Target (Primary)</span>
          <div class="muscle-tier-pills">
            ${(mw.primary || []).map((m) => `<span class="muscle-pill primary">${escapeHtml(m)}</span>`).join('')}
          </div>
        </div>
        ${
          (mw.secondary || []).length
            ? `
          <div class="muscle-tier-row">
            <span class="muscle-tier-label"><span class="v3d-dot secondary"></span> Supporting (Secondary)</span>
            <div class="muscle-tier-pills">
              ${mw.secondary.map((m) => `<span class="muscle-pill secondary">${escapeHtml(m)}</span>`).join('')}
            </div>
          </div>`
            : ''
        }
        ${
          (mw.stabilizers || []).length
            ? `
          <div class="muscle-tier-row">
            <span class="muscle-tier-label"><span class="v3d-dot stabilizer"></span> Stabilizers (Support &amp; Balance)</span>
            <div class="muscle-tier-pills">
              ${mw.stabilizers.map((m) => `<span class="muscle-pill stabilizer">${escapeHtml(m)}</span>`).join('')}
            </div>
          </div>`
            : ''
        }
      </div>
    `
    : '';

  const bioHtml =
    Array.isArray(ex.biomechanics) && ex.biomechanics.length
      ? `
      <div class="bio-card" role="region" aria-label="Recommended joint angles and biomechanical effect">
        <h3 class="guide-block-title">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 20h16" />
            <path d="M4 20 17 7" />
            <path d="M11 20a7 7 0 0 0-2-5" />
          </svg>
          <span>Exact Angles &amp; How They Affect Your Body</span>
        </h3>
        <div class="bio-list">
          ${ex.biomechanics
            .map(
              (b) => `
            <div class="bio-item">
              <div class="bio-head">
                <strong>${escapeHtml(b.joint)}</strong>
                <span class="bio-target">Ideal: ${escapeHtml(b.target)}</span>
              </div>
              <div class="bio-effects">
                <span class="bio-good"><strong>Right angle:</strong> ${escapeHtml(b.goodEffect)}</span>
                <span class="bio-warn"><strong>Wrong angle:</strong> ${escapeHtml(b.wrongEffect)}</span>
              </div>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    `
      : '';

  openModal({
    title: ex.name,
    bodyHtml: `
      <div class="template-meta">
        <span class="badge badge-accent">${escapeHtml(ex.muscle)}</span>
        <span class="badge">${escapeHtml(ex.equipment)}</span>
        <span class="badge">${escapeHtml(ex.difficulty)}</span>
        ${ex.secondary.map((sec) => `<span class="badge">+ ${escapeHtml(sec)}</span>`).join('')}
      </div>
      ${viewerSectionHtml}
      ${bioHtml}
      ${musclesHtml}
      <div class="grid-3">
        <div class="kpi-card">
          <span class="kpi-label">Best Load</span>
          <span class="kpi-value" style="font-size:1.25rem;">${pr.maxWeightKg > 0 ? formatWeight(pr.maxWeightKg) : 'BW'}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Best Reps</span>
          <span class="kpi-value" style="font-size:1.25rem;">${pr.bestReps || '—'}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Logged</span>
          <span class="kpi-value" style="font-size:1.25rem;">${pr.totalSessions}×</span>
        </div>
      </div>
      <div class="guide-block">
        <h3 class="guide-block-title">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
          <span>How to Do It — Step-by-Step Guidelines</span>
        </h3>
        <ol class="step-list">
          ${ex.cues
            .map(
              (c, idx) => `
            <li>
              <span class="step-badge" aria-hidden="true">${idx + 1}</span>
              <span>${escapeHtml(c)}</span>
            </li>
          `,
            )
            .join('')}
        </ol>
      </div>
      ${keepInMindHtml}
    `,
    footerHtml: `
      <button type="button" class="btn btn-ghost" data-action="close-modal">Close</button>
      <button type="button" class="btn btn-primary" id="btn-ex-add-active">
        ${st.activeWorkout ? 'Add to Active Workout' : 'Start Quick Session'}
      </button>
    `,
    onMount: (body, footer) => {
      const viewerHost = body.querySelector('#ex-3d-viewer');
      if (viewerHost) {
        if (active3DViewer) active3DViewer.destroy();
        active3DViewer = mountExercise3D(viewerHost, ex);
      }
      footer.querySelector('[data-action="close-modal"]').addEventListener('click', closeModal);
      footer.querySelector('#btn-ex-add-active').addEventListener('click', () => {
        const wKg = pr.maxWeightKg || ex.defaultWeightKg || 0;
        if (getState().activeWorkout) {
          updateState((s) => {
            s.activeWorkout.exercises.push({
              exerciseId: ex.id,
              sets: Array.from({ length: ex.defaultSets || 3 }, () => ({
                reps: ex.defaultReps || 10,
                weightKg: wKg,
                done: false,
              })),
            });
          });
          closeModal();
          showToast(`Added ${ex.name} to active session.`);
          navigate('workouts');
        } else {
          closeModal();
          startWorkoutFromTemplate({
            name: `${ex.name} Session`,
            exercises: [{ exerciseId: ex.id, sets: ex.defaultSets || 3, reps: ex.defaultReps || 10, weightKg: wKg }],
          });
        }
      });
    },
  });
}

function openTemplateBuilderModal() {
  let selected = [
    { exerciseId: 'barbell-bench-press', sets: 3, reps: 10 },
    { exerciseId: 'pull-ups', sets: 3, reps: 8 },
  ];

  const renderSelected = (listEl) => {
    listEl.innerHTML = selected.length
      ? selected
          .map((item, idx) => {
            const ex = getExerciseById(item.exerciseId);
            return `
          <div class="builder-ex-item">
            <strong class="text-sm">${escapeHtml(ex?.name || item.exerciseId)}</strong>
            <input type="number" class="set-input" style="min-height:36px;" min="1" max="10" value="${item.sets}" data-b-sets="${idx}" aria-label="Sets for ${escapeHtml(ex?.name || '')}" />
            <input type="number" class="set-input" style="min-height:36px;" min="1" max="100" value="${item.reps}" data-b-reps="${idx}" aria-label="Reps for ${escapeHtml(ex?.name || '')}" />
            <button type="button" class="icon-btn icon-btn-sm" data-b-del="${idx}" aria-label="Remove exercise">✕</button>
          </div>
        `;
          })
          .join('')
      : `<p class="text-sm muted">Pick exercises below to build your template.</p>`;

    listEl.querySelectorAll('[data-b-sets]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        selected[Number(inp.dataset.bSets)].sets = Math.max(1, Number(e.target.value) || 3);
      });
    });
    listEl.querySelectorAll('[data-b-reps]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        selected[Number(inp.dataset.bReps)].reps = Math.max(1, Number(e.target.value) || 10);
      });
    });
    listEl.querySelectorAll('[data-b-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selected.splice(Number(btn.dataset.bDel), 1);
        renderSelected(listEl);
      });
    });
  };

  openModal({
    title: 'Create Workout Template',
    bodyHtml: `
      <div class="form-grid">
        <div class="field full">
          <label for="tpl-name">Template Name</label>
          <input id="tpl-name" class="input" type="text" placeholder="e.g., Upper Body Express" />
        </div>
        <div class="field">
          <label for="tpl-focus">Focus</label>
          <input id="tpl-focus" class="input" type="text" placeholder="e.g., Chest · Back · Arms" />
        </div>
        <div class="field">
          <label for="tpl-intensity">Style</label>
          <select id="tpl-intensity" class="select" style="width:100%;">
            <option value="Strength">Strength</option>
            <option value="Hypertrophy">Hypertrophy</option>
            <option value="Cardio">Cardio</option>
            <option value="Recovery">Recovery</option>
          </select>
        </div>
        <div class="field full">
          <label for="tpl-duration">Target Duration (min)</label>
          <input id="tpl-duration" class="input" type="number" min="10" max="150" value="40" />
        </div>
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--text-muted); margin-bottom:6px; padding:0 10px;">
          <span>Exercise</span><span>Sets / Reps</span>
        </div>
        <div class="row-list" id="tpl-selected-list"></div>
      </div>
      <div class="field">
        <label for="tpl-add-select">Add an exercise</label>
        <div style="display:flex; gap:8px;">
          <select id="tpl-add-select" class="select" style="flex:1;">
            ${EXERCISES.map((ex) => `<option value="${ex.id}">${escapeHtml(ex.name)} (${ex.muscle})</option>`).join('')}
          </select>
          <button type="button" class="btn btn-secondary" id="tpl-add-btn">Add</button>
        </div>
      </div>
    `,
    footerHtml: `
      <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
      <button type="button" class="btn btn-primary" id="tpl-save-btn">Save Template</button>
    `,
    onMount: (body, footer) => {
      const listEl = body.querySelector('#tpl-selected-list');
      renderSelected(listEl);

      body.querySelector('#tpl-add-btn').addEventListener('click', () => {
        const id = body.querySelector('#tpl-add-select').value;
        const ex = getExerciseById(id);
        selected.push({ exerciseId: id, sets: ex?.defaultSets || 3, reps: ex?.defaultReps || 10 });
        renderSelected(listEl);
      });

      footer.querySelector('[data-action="close-modal"]').addEventListener('click', closeModal);
      footer.querySelector('#tpl-save-btn').addEventListener('click', () => {
        const name = body.querySelector('#tpl-name').value.trim();
        if (!name) {
          body.querySelector('#tpl-name').focus();
          showToast('Please enter a template name.');
          return;
        }
        if (!selected.length) {
          showToast('Add at least one exercise.');
          return;
        }
        const tpl = {
          id: `tpl-${Date.now()}`,
          name,
          focus: body.querySelector('#tpl-focus').value.trim() || 'Custom Routine',
          intensity: body.querySelector('#tpl-intensity').value,
          durationMin: Math.max(10, Number(body.querySelector('#tpl-duration').value) || 40),
          exercises: selected.map((s) => ({
            exerciseId: s.exerciseId,
            sets: s.sets,
            reps: s.reps,
          })),
        };
        updateState((s) => {
          s.templates.unshift(tpl);
        });
        closeModal();
        showToast(`Created template "${name}"`);
      });
    },
  });
}

function openHistoryDetailModal(workoutId) {
  const w = getState().history.find((item) => item.id === workoutId);
  if (!w) return;
  const vol = calcWorkoutVolumeKg(w);

  openModal({
    title: w.name,
    bodyHtml: `
      <div class="template-meta">
        <span class="badge">${new Date(w.startedAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
        <span class="badge badge-accent">${w.durationMin} min</span>
        <span class="badge badge-coral">${w.calories} kcal</span>
        <span class="badge">RPE ${w.rpe || '—'}/10</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Total Volume Lifted</span>
        <span class="kpi-value">${formatVolume(vol)}</span>
      </div>
      ${w.notes ? `<p class="text-sm muted" style="padding:12px 14px; background:var(--surface-muted); border-radius:var(--radius-sm);">“${escapeHtml(w.notes)}”</p>` : ''}
      <div class="row-list">
        ${(w.exercises || [])
          .map((entry) => {
            const ex = getExerciseById(entry.exerciseId);
            const setText = (entry.sets || [])
              .map((s) => (s.weightKg > 0 ? `${formatWeight(s.weightKg)}×${s.reps}` : `${s.reps} reps`))
              .join('  ·  ');
            return `
          <div class="list-row">
            <div class="list-row-left">
              <strong>${escapeHtml(ex?.name || entry.exerciseId)}</strong>
              <span class="text-xs muted mono">${setText}</span>
            </div>
            <span class="badge">${plural(entry.sets.length, 'set')}</span>
          </div>
        `;
          })
          .join('')}
      </div>
    `,
    footerHtml: `
      <button type="button" class="btn btn-danger" id="btn-delete-history">Delete</button>
      <button type="button" class="btn btn-secondary" id="btn-repeat-workout">Repeat Workout</button>
      <button type="button" class="btn btn-ghost" data-action="close-modal">Close</button>
    `,
    onMount: (body, footer) => {
      footer.querySelector('[data-action="close-modal"]').addEventListener('click', closeModal);
      footer.querySelector('#btn-delete-history').addEventListener('click', () => {
        updateState((s) => {
          s.history = s.history.filter((item) => item.id !== w.id);
        });
        closeModal();
        showToast('Workout removed from history.');
      });
      footer.querySelector('#btn-repeat-workout').addEventListener('click', () => {
        closeModal();
        startWorkoutFromTemplate({
          name: w.name,
          exercises: w.exercises.map((ex) => ({
            exerciseId: ex.exerciseId,
            sets: ex.sets.length,
            reps: ex.sets[0]?.reps || 10,
            weightKg: ex.sets[0]?.weightKg || 0,
          })),
        });
      });
    },
  });
}

function openBodyMetricModal() {
  const st = getState();
  const unit = st.profile.unit;
  const last = st.bodyMetrics[st.bodyMetrics.length - 1];
  const defaultVal = last ? displayWeight(last.weightKg, unit) : '';

  openModal({
    title: 'Log Body Check-In',
    bodyHtml: `
      <div class="form-grid">
        <div class="field">
          <label for="bm-date">Date</label>
          <input id="bm-date" class="input" type="date" value="${isoDate()}" />
        </div>
        <div class="field">
          <label for="bm-weight">Body Weight (${unit})</label>
          <input id="bm-weight" class="input" type="number" step="0.1" min="20" max="300" value="${defaultVal}" placeholder="e.g., 74.5" />
        </div>
        <div class="field full">
          <label for="bm-waist">Waist (cm, optional)</label>
          <input id="bm-waist" class="input" type="number" step="0.5" min="40" max="200" value="${last?.waistCm || ''}" />
        </div>
        <div class="field full">
          <label for="bm-note">Note (optional)</label>
          <input id="bm-note" class="input" type="text" placeholder="Sleep, energy, soreness..." />
        </div>
      </div>
    `,
    footerHtml: `
      <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
      <button type="button" class="btn btn-primary" id="bm-save">Save Entry</button>
    `,
    onMount: (body, footer) => {
      footer.querySelector('[data-action="close-modal"]').addEventListener('click', closeModal);
      footer.querySelector('#bm-save').addEventListener('click', () => {
        const date = body.querySelector('#bm-date').value || isoDate();
        const rawWeight = Number(body.querySelector('#bm-weight').value);
        if (!Number.isFinite(rawWeight) || rawWeight <= 0) {
          showToast('Enter a valid body weight.');
          return;
        }
        const entry = {
          id: `bm-${Date.now()}`,
          date,
          weightKg: inputToKg(rawWeight, unit),
          waistCm: Number(body.querySelector('#bm-waist').value) || null,
          note: body.querySelector('#bm-note').value.trim(),
        };
        updateState((s) => {
          const existingIdx = s.bodyMetrics.findIndex((m) => m.date === date);
          if (existingIdx >= 0) s.bodyMetrics[existingIdx] = entry;
          else s.bodyMetrics.push(entry);
          s.bodyMetrics.sort((a, b) => a.date.localeCompare(b.date));
        });
        closeModal();
        showToast('Body check-in logged.');
      });
    },
  });
}

function openSettingsModal() {
  const { profile } = getState();
  openModal({
    title: 'Profile & App Customization',
    bodyHtml: `
      <div class="form-grid">
        <div class="field">
          <label for="set-name">Your Name</label>
          <input id="set-name" class="input" type="text" value="${escapeHtml(profile.name)}" placeholder="Enter your name" />
        </div>
        <div class="field">
          <label for="set-email">Email (optional, local only)</label>
          <input id="set-email" class="input" type="email" value="${escapeHtml(profile.email || '')}" placeholder="you@example.com" />
        </div>
        <div class="field">
          <label for="set-goal">Primary Goal</label>
          <select id="set-goal" class="select" style="width:100%;">
            ${GOAL_PRESETS.map((g) => `<option value="${g.id}" ${profile.goal === g.id ? 'selected' : ''}>${escapeHtml(g.label)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="set-exp">Experience Level</label>
          <select id="set-exp" class="select" style="width:100%;">
            ${['Beginner', 'Intermediate', 'Advanced'].map((lvl) => `<option value="${lvl}" ${profile.experience === lvl ? 'selected' : ''}>${lvl}</option>`).join('')}
          </select>
        </div>
        <div class="field full">
          <label>Accent Color</label>
          <div class="swatch-row" id="set-accent-row">
            ${ACCENT_PRESETS.map((a) => `
              <button type="button" class="swatch-btn ${profile.accent === a.id ? 'active' : ''}" data-set-accent="${a.id}">
                <span class="swatch-dot" style="background:${profile.theme === 'light' ? a.light : a.dark};"></span>
                <span>${a.label}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="field">
          <label>Appearance</label>
          <div class="segmented" id="set-theme-seg">
            <button type="button" class="${profile.theme === 'dark' ? 'active' : ''}" data-set-theme="dark">Dark</button>
            <button type="button" class="${profile.theme === 'light' ? 'active' : ''}" data-set-theme="light">Light</button>
          </div>
        </div>
        <div class="field">
          <label for="set-unit">Weight Unit</label>
          <select id="set-unit" class="select" style="width:100%;">
            <option value="kg" ${profile.unit === 'kg' ? 'selected' : ''}>Kilograms (kg)</option>
            <option value="lb" ${profile.unit === 'lb' ? 'selected' : ''}>Pounds (lb)</option>
          </select>
        </div>
        <div class="field">
          <label for="set-weekly">Weekly Workout Goal</label>
          <input id="set-weekly" class="input" type="number" min="1" max="14" value="${profile.goals.weeklyWorkouts}" />
        </div>
        <div class="field">
          <label for="set-mins">Daily Active Minutes Goal</label>
          <input id="set-mins" class="input" type="number" min="10" max="240" value="${profile.goals.dailyMinutes}" />
        </div>
        <div class="field">
          <label for="set-cals">Daily Burn Goal (kcal)</label>
          <input id="set-cals" class="input" type="number" min="100" max="2500" value="${profile.goals.dailyCalories}" />
        </div>
        <div class="field">
          <label for="set-water">Daily Water Goal (ml)</label>
          <input id="set-water" class="input" type="number" min="500" max="6000" step="250" value="${profile.goals.dailyWaterMl}" />
        </div>
        <div class="field full">
          <label for="set-rest">Default Rest Timer (seconds)</label>
          <input id="set-rest" class="input" type="number" min="15" max="300" step="15" value="${profile.defaultRestSec}" />
        </div>
      </div>
      <div class="switch-row">
        <div>
          <strong class="text-sm">Sound Chimes</strong>
          <div class="text-xs muted">Subtle audio cue when sets or rest finish</div>
        </div>
        <input id="set-sound" type="checkbox" ${profile.soundEnabled ? 'checked' : ''} aria-label="Enable sound chimes" />
      </div>
      <div class="switch-row">
        <div>
          <strong class="text-sm">Auto-start Rest Timer</strong>
          <div class="text-xs muted">Begin countdown immediately when a set is checked</div>
        </div>
        <input id="set-autorest" type="checkbox" ${profile.autoRestTimer ? 'checked' : ''} aria-label="Auto-start rest timer" />
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:8px; padding-top:6px; border-top:1px solid var(--border);">
        <button type="button" class="btn btn-secondary btn-sm" id="btn-switch-profile">New Client Sign-Up</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-export-json">Export JSON Backup</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-import-json">Import Backup</button>
        <a class="btn btn-ghost btn-sm" href="./privacy.html" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
        <button type="button" class="btn btn-danger btn-sm" id="btn-reset-demo">Reset Demo Data</button>
      </div>
    `,
    footerHtml: `
      <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
      <button type="button" class="btn btn-primary" id="set-save">Save Changes</button>
    `,
    onMount: (body, footer) => {
      let draftAccent = profile.accent || 'lime';
      let draftTheme = profile.theme || 'dark';

      body.querySelectorAll('[data-set-accent]').forEach((btn) => {
        btn.addEventListener('click', () => {
          draftAccent = btn.dataset.setAccent;
          body.querySelectorAll('[data-set-accent]').forEach((b) => b.classList.toggle('active', b === btn));
          applyTheme(draftTheme, draftAccent);
        });
      });
      body.querySelectorAll('[data-set-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          draftTheme = btn.dataset.setTheme;
          body.querySelectorAll('[data-set-theme]').forEach((b) => b.classList.toggle('active', b === btn));
          applyTheme(draftTheme, draftAccent);
        });
      });
      footer.querySelector('[data-action="close-modal"]').addEventListener('click', () => {
        applyTheme(profile.theme, profile.accent);
        closeModal();
      });
      footer.querySelector('#set-save').addEventListener('click', () => {
        updateState((s) => {
          s.profile.name = body.querySelector('#set-name').value.trim();
          s.profile.email = body.querySelector('#set-email').value.trim();
          s.profile.goal = body.querySelector('#set-goal').value;
          s.profile.experience = body.querySelector('#set-exp').value;
          s.profile.accent = draftAccent;
          s.profile.theme = draftTheme;
          s.profile.unit = body.querySelector('#set-unit').value;
          s.profile.goals.weeklyWorkouts = Math.max(1, Number(body.querySelector('#set-weekly').value) || 4);
          s.profile.goals.dailyMinutes = Math.max(10, Number(body.querySelector('#set-mins').value) || 45);
          s.profile.goals.dailyCalories = Math.max(100, Number(body.querySelector('#set-cals').value) || 400);
          s.profile.goals.dailyWaterMl = Math.max(500, Number(body.querySelector('#set-water').value) || 2750);
          s.profile.defaultRestSec = Math.max(15, Number(body.querySelector('#set-rest').value) || 90);
          s.profile.soundEnabled = body.querySelector('#set-sound').checked;
          s.profile.autoRestTimer = body.querySelector('#set-autorest').checked;
          s.profile.onboarded = true;
        });
        closeModal();
        showToast('Profile & preferences saved.');
      });
      body.querySelector('#btn-switch-profile').addEventListener('click', () => {
        closeModal();
        openWelcomeModal();
      });
      body.querySelector('#btn-export-json').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `kinetic-fitness-backup-${isoDate()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Exported JSON backup.');
      });
      body.querySelector('#btn-import-json').addEventListener('click', () => {
        importFileInput.click();
      });
      body.querySelector('#btn-reset-demo').addEventListener('click', () => {
        stopRestTimer();
        resetDemoData();
        closeModal();
        showToast('Demo data restored.');
      });
    },
  });
}

importFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      replaceState(parsed);
      closeModal();
      showToast('Backup imported successfully.');
    } catch {
      showToast('Could not read that backup file.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

// ========================
// VIEWS
// ========================

function renderDashboard() {
  const st = getState();
  const todayStats = getTodayStats();
  const weekWorkouts = getCurrentWeekWorkouts();
  const streak = getStreakDays();
  const goals = st.profile.goals;
  const waterPct = Math.min(100, Math.round((todayStats.waterMl / goals.dailyWaterMl) * 100));

  // Greeting
  const hr = new Date().getHours();
  const greeting = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const displayName = st.profile.name?.trim();
  const greetingHeading = displayName ? `${greeting}, ${escapeHtml(displayName)}` : greeting;
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  // Last 7 days bar chart data
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyBars = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = isoDate(d);
    const mins = st.history
      .filter((w) => isoDate(new Date(w.startedAt)) === key)
      .reduce((sum, w) => sum + (Number(w.durationMin) || 0), 0);
    weeklyBars.push({
      label: dayNames[d.getDay()],
      value: mins,
      shortValue: mins > 0 ? `${mins}m` : '',
      active: i === 0,
    });
  }

  // Suggested template (rotate based on last workout)
  const lastName = st.history[0]?.name;
  const suggested =
    st.templates.find((t) => t.name !== lastName) || st.templates[0];

  const recent = st.history.slice(0, 4);

  const goalPreset = GOAL_PRESETS.find((g) => g.id === st.profile.goal) || GOAL_PRESETS[0];
  const isGuest = !st.profile.name?.trim();
  const signUpBannerHtml = isGuest
    ? `
    <section class="signup-banner" aria-label="Sign up and personalize Kinetic">
      <div class="signup-banner-copy">
        <span class="privacy-pill">Free · No Password Needed · Quick 20s Setup</span>
        <h2>Sign up in 20 seconds &amp; make Kinetic yours</h2>
        <p>Add your name, pick your fitness goal, choose your favorite theme color, and start fresh with your own workout log. Your sign-up details are shared with the Kinetic coach while workouts stay on your device.</p>
        <div class="signup-trust-row">
          <span class="badge">✓ 25 3D Exercises</span>
          <span class="badge">✓ 4 Color Themes</span>
          <span class="badge">✓ 5 Workout Plans</span>
          <span class="badge">✓ Custom Targets</span>
        </div>
      </div>
      <div class="signup-banner-actions">
        <button type="button" class="btn btn-primary btn-lg" id="dash-signup-cta">Sign Up Free →</button>
        <button type="button" class="btn btn-ghost" id="dash-guest-dismiss">Keep browsing as Guest</button>
      </div>
    </section>
  `
    : '';

  mainEl.innerHTML = `
    <div class="page-header">
      <div class="page-header-copy">
        <span class="eyebrow">${escapeHtml(dateLabel)}</span>
        <h1 class="page-title">${greetingHeading}</h1>
        <p class="page-subtitle">
          ${escapeHtml(goalPreset.label)} · ${escapeHtml(st.profile.experience || 'Intermediate')} · ${weekWorkouts.length} of ${goals.weeklyWorkouts} weekly workouts logged.
        </p>
      </div>
      <div class="header-actions">
        ${isGuest ? `<button type="button" class="btn btn-secondary btn-lg" id="dash-signup-header">Sign Up</button>` : ''}
        ${
          st.activeWorkout
            ? `<button type="button" class="btn btn-primary btn-lg" id="dash-resume-btn">Resume Active Workout</button>`
            : `<button type="button" class="btn btn-primary btn-lg" id="dash-start-suggested">Start ${escapeHtml(suggested?.name || 'Workout')}</button>`
        }
        <button type="button" class="btn btn-secondary btn-lg" id="dash-blank-btn">+ Blank Session</button>
      </div>
    </div>

    ${signUpBannerHtml}

    <div class="dashboard-top-grid">
      <section class="card hero-card" aria-labelledby="rings-heading">
        <div class="card-header">
          <div>
            <h2 class="card-title" id="rings-heading">Daily Readiness &amp; Goals</h2>
            <p class="card-subtitle">Updated automatically as you log sessions</p>
          </div>
          <span class="badge badge-accent">🔥 ${streak} day streak</span>
        </div>
        <div class="rings-layout">
          ${renderRing({
            value: todayStats.minutes,
            max: goals.dailyMinutes,
            color: 'var(--accent)',
            label: 'Active Time',
            displayValue: `${todayStats.minutes}m`,
            meta: `Goal ${goals.dailyMinutes} min`,
          })}
          ${renderRing({
            value: todayStats.calories,
            max: goals.dailyCalories,
            color: 'var(--coral)',
            label: 'Move Burn',
            displayValue: `${todayStats.calories}`,
            meta: `Goal ${goals.dailyCalories} kcal`,
          })}
          ${renderRing({
            value: weekWorkouts.length,
            max: goals.weeklyWorkouts,
            color: 'var(--cyan)',
            label: 'Weekly Sessions',
            displayValue: `${weekWorkouts.length}/${goals.weeklyWorkouts}`,
            meta: `${Math.max(0, goals.weeklyWorkouts - weekWorkouts.length)} left this week`,
          })}
        </div>
      </section>

      <section class="card" aria-labelledby="hydration-heading">
        <div class="card-header">
          <div>
            <h2 class="card-title" id="hydration-heading">Hydration Tracker</h2>
            <p class="card-subtitle">Target ${(goals.dailyWaterMl / 1000).toFixed(2)} L today</p>
          </div>
          <span class="badge badge-cyan">${waterPct}%</span>
        </div>
        <div class="hydration-hero">
          <div class="hydration-amount">${(todayStats.waterMl / 1000).toFixed(2)} <span class="text-sm muted">L</span></div>
          <span class="text-xs muted mono">${Math.max(0, goals.dailyWaterMl - todayStats.waterMl)} ml to go</span>
        </div>
        <div class="progress-bar-track" role="progressbar" aria-valuenow="${todayStats.waterMl}" aria-valuemin="0" aria-valuemax="${goals.dailyWaterMl}" aria-label="Daily hydration progress">
          <div class="progress-bar-fill" style="width: ${waterPct}%;"></div>
        </div>
        <div class="hydration-buttons">
          <button type="button" class="btn btn-secondary btn-sm" data-water="250">+250 ml</button>
          <button type="button" class="btn btn-secondary btn-sm" data-water="500">+500 ml</button>
          <button type="button" class="btn btn-ghost btn-sm" data-water="-250">−250 ml</button>
        </div>
      </section>
    </div>

    <div class="grid-2">
      <section class="card" aria-labelledby="weekly-chart-heading">
        <div class="card-header">
          <div>
            <h2 class="card-title" id="weekly-chart-heading">Last 7 Days</h2>
            <p class="card-subtitle">Active workout minutes per day</p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-nav="progress">View Progress →</button>
        </div>
        ${renderBarChart({ items: weeklyBars, unitLabel: ' min', emptyText: 'No workouts logged this week yet.' })}
      </section>

      <section class="card" aria-labelledby="recent-heading">
        <div class="card-header">
          <div>
            <h2 class="card-title" id="recent-heading">Recent Sessions</h2>
            <p class="card-subtitle">Tap any session to inspect or repeat</p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-nav="workouts">Templates →</button>
        </div>
        <div class="row-list">
          ${
            recent.length
              ? recent
                  .map(
                    (w) => `
              <button type="button" class="list-row" data-history-id="${w.id}">
                <div class="list-row-left">
                  <strong>${escapeHtml(w.name)}</strong>
                  <span class="text-xs muted">${formatRelativeDate(w.startedAt)} · ${plural(w.exercises.length, 'exercise')}</span>
                </div>
                <div class="list-row-right">
                  <div>
                    <div class="mono text-sm"><strong>${w.durationMin} min</strong></div>
                    <div class="text-xs muted">${w.calories} kcal</div>
                  </div>
                </div>
              </button>
            `,
                  )
                  .join('')
              : `<div class="empty-state text-sm">No sessions logged yet. Start your first workout above!</div>`
          }
        </div>
      </section>
    </div>

    <section class="card" aria-labelledby="quickstart-heading">
      <div class="card-header">
        <div>
          <h2 class="card-title" id="quickstart-heading">Quick Start Routines</h2>
          <p class="card-subtitle">Launch straight into a guided timer &amp; set logger</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="dash-new-tpl">+ New Template</button>
      </div>
      <div class="grid-3">
        ${st.templates
          .slice(0, 3)
          .map(
            (tpl) => `
          <div class="template-card">
            <div class="card-header">
              <h3 class="card-title">${escapeHtml(tpl.name)}</h3>
              <span class="badge ${getIntensityBadgeClass(tpl.intensity)}">${escapeHtml(tpl.intensity)}</span>
            </div>
            <p class="text-sm muted">${escapeHtml(tpl.focus)}</p>
            <div class="template-meta">
              <span class="badge">~${tpl.durationMin} min</span>
              <span class="badge">${plural(tpl.exercises.length, 'exercise')}</span>
            </div>
            <div class="template-actions">
              <button type="button" class="btn btn-primary" data-start-tpl="${tpl.id}">Start Workout</button>
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    </section>
  `;

  // Wire Dashboard handlers
  document.getElementById('dash-signup-cta')?.addEventListener('click', openWelcomeModal);
  document.getElementById('dash-signup-header')?.addEventListener('click', openWelcomeModal);
  document.getElementById('dash-guest-dismiss')?.addEventListener('click', (e) => {
    e.target.closest('.signup-banner')?.remove();
    showToast('Browsing as Guest — tap "Sign Up Free" anytime!');
  });
  document.getElementById('dash-start-suggested')?.addEventListener('click', () => {
    if (suggested) startWorkoutFromTemplate(suggested);
    else startBlankWorkout();
  });
  document.getElementById('dash-resume-btn')?.addEventListener('click', () => navigate('workouts'));
  document.getElementById('dash-blank-btn')?.addEventListener('click', startBlankWorkout);
  document.getElementById('dash-new-tpl')?.addEventListener('click', openTemplateBuilderModal);

  mainEl.querySelectorAll('[data-water]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.water);
      addHydration(delta);
      showToast(delta > 0 ? `Added +${delta} ml water` : `Adjusted ${delta} ml water`);
    });
  });
  mainEl.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.nav));
  });
  mainEl.querySelectorAll('[data-start-tpl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tpl = st.templates.find((t) => t.id === btn.dataset.startTpl);
      if (tpl) startWorkoutFromTemplate(tpl);
    });
  });
  mainEl.querySelectorAll('[data-history-id]').forEach((btn) => {
    btn.addEventListener('click', () => openHistoryDetailModal(btn.dataset.historyId));
  });
}

function renderWorkouts() {
  const st = getState();
  const active = st.activeWorkout;

  if (active) {
    renderActiveWorkoutView(active, st.profile.unit, st.profile.defaultRestSec);
    return;
  }

  mainEl.innerHTML = `
    <div class="page-header">
      <div class="page-header-copy">
        <span class="eyebrow">Training Studio</span>
        <h1 class="page-title">Workouts &amp; Templates</h1>
        <p class="page-subtitle">Pick a structured plan or launch a blank freestyle session.</p>
      </div>
      <div class="header-actions">
        <button type="button" class="btn btn-secondary" id="tpl-builder-open">+ New Template</button>
        <button type="button" class="btn btn-primary" id="blank-workout-btn">Start Blank Workout</button>
      </div>
    </div>

    <div class="grid-3">
      ${st.templates
        .map(
          (tpl) => `
        <article class="template-card">
          <div class="card-header">
            <h2 class="card-title">${escapeHtml(tpl.name)}</h2>
            <span class="badge ${getIntensityBadgeClass(tpl.intensity)}">${escapeHtml(tpl.intensity)}</span>
          </div>
          <p class="text-sm muted">${escapeHtml(tpl.focus)}</p>
          <div class="template-meta">
            <span class="badge">~${tpl.durationMin} min</span>
            <span class="badge">${plural(tpl.exercises.length, 'exercise')}</span>
          </div>
          <div class="template-preview-list">
            ${tpl.exercises
              .slice(0, 4)
              .map((item) => {
                const ex = getExerciseById(item.exerciseId);
                return `<div>${item.sets}×${item.reps} · ${escapeHtml(ex?.name || item.exerciseId)}</div>`;
              })
              .join('')}
            ${tpl.exercises.length > 4 ? `<div class="text-xs muted">+ ${tpl.exercises.length - 4} more</div>` : ''}
          </div>
          <div class="template-actions">
            <button type="button" class="btn btn-primary" data-start-tpl="${tpl.id}">Start</button>
            <button type="button" class="icon-btn" data-del-tpl="${tpl.id}" aria-label="Delete ${escapeHtml(tpl.name)} template">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M3 6h18M8 6V4h8v2m-1 0v14a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V6" />
              </svg>
            </button>
          </div>
        </article>
      `,
        )
        .join('')}
    </div>
  `;

  document.getElementById('tpl-builder-open')?.addEventListener('click', openTemplateBuilderModal);
  document.getElementById('blank-workout-btn')?.addEventListener('click', startBlankWorkout);

  mainEl.querySelectorAll('[data-start-tpl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tpl = getState().templates.find((t) => t.id === btn.dataset.startTpl);
      if (tpl) startWorkoutFromTemplate(tpl);
    });
  });
  mainEl.querySelectorAll('[data-del-tpl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.delTpl;
      updateState((s) => {
        s.templates = s.templates.filter((t) => t.id !== id);
      });
      showToast('Template deleted.');
    });
  });
}

function renderActiveWorkoutView(active, unit, defaultRestSec) {
  const completed = calcCompletedSets(active);
  const total = calcTotalSets(active);
  const volKg = calcWorkoutVolumeKg(active);
  const restPct = restTotalSec > 0 && restRemainingSec > 0 ? ((restTotalSec - restRemainingSec) / restTotalSec) * 100 : 0;

  mainEl.innerHTML = `
    <div class="workout-header-bar">
      <div>
        <span class="eyebrow">● Live Session</span>
        <h1 class="page-title" style="font-size:1.55rem;">${escapeHtml(active.name)}</h1>
      </div>
      <div class="workout-stats-strip">
        <div class="workout-stat-item">
          <span>Elapsed</span>
          <strong id="active-elapsed-clock">${formatClock((Date.now() - active.startedAtMs) / 1000)}</strong>
        </div>
        <div class="workout-stat-item">
          <span>Sets</span>
          <strong>${completed}/${total}</strong>
        </div>
        <div class="workout-stat-item">
          <span>Volume</span>
          <strong>${formatVolume(volKg, unit)}</strong>
        </div>
        <button type="button" class="btn btn-primary" id="btn-finish-workout">Finish</button>
      </div>
    </div>

    <section class="rest-panel" aria-label="Rest countdown timer">
      <div class="rest-panel-left">
        <div>
          <div class="text-xs muted" style="text-transform:uppercase; letter-spacing:0.06em; font-weight:700;" id="rest-status">${restRemainingSec > 0 ? 'Recovering...' : 'Rest Timer Ready'}</div>
          <div class="rest-clock" id="rest-clock">${formatClock(restRemainingSec)}</div>
        </div>
      </div>
      <div style="flex:1; min-width:140px; max-width:260px;">
        <div class="progress-bar-track">
          <div class="progress-bar-fill lime" id="rest-progress-fill" style="width:${restPct}%;"></div>
        </div>
      </div>
      <div class="rest-controls">
        ${[45, 60, 90, 120]
          .map((sec) => `<button type="button" class="btn btn-secondary btn-sm" data-rest-start="${sec}">${sec}s</button>`)
          .join('')}
        <button type="button" class="btn btn-ghost btn-sm" id="btn-rest-skip">Skip</button>
      </div>
    </section>

    <div class="row-list" style="gap: 16px;">
      ${
        active.exercises.length
          ? active.exercises
              .map((entry, exIdx) => {
                const ex = getExerciseById(entry.exerciseId);
                const pr = getExercisePR(entry.exerciseId);
                return `
            <section class="exercise-session-card" aria-label="${escapeHtml(ex?.name || entry.exerciseId)}">
              <div class="card-header">
                <div>
                  <h2 class="card-title">${escapeHtml(ex?.name || entry.exerciseId)}</h2>
                  <p class="card-subtitle">
                    ${escapeHtml(ex?.muscle || '')} · ${escapeHtml(ex?.equipment || '')}
                    ${pr.maxWeightKg > 0 ? ` · PR: ${formatWeight(pr.maxWeightKg, unit)} × ${pr.maxRepsAtMaxWeight}` : ''}
                  </p>
                </div>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-ghost btn-sm" data-info-ex="${entry.exerciseId}">🧊 3D Guide</button>
                  <button type="button" class="icon-btn icon-btn-sm" data-remove-ex="${exIdx}" aria-label="Remove ${escapeHtml(ex?.name || '')}">✕</button>
                </div>
              </div>

              <div class="set-table">
                <div class="set-row set-head">
                  <span style="text-align:center;">Set</span>
                  <span style="text-align:center;">Weight (${unit})</span>
                  <span style="text-align:center;">Reps</span>
                  <span style="text-align:center;">Done</span>
                  <span></span>
                </div>
                ${entry.sets
                  .map(
                    (set, setIdx) => `
                  <div class="set-row ${set.done ? 'completed' : ''}">
                    <span class="set-num">${setIdx + 1}</span>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      class="set-input"
                      value="${displayWeight(set.weightKg, unit)}"
                      data-ex="${exIdx}"
                      data-set="${setIdx}"
                      data-field="weight"
                      aria-label="${escapeHtml(ex?.name || 'Exercise')} set ${setIdx + 1} weight in ${unit}"
                    />
                    <input
                      type="number"
                      min="0"
                      max="500"
                      class="set-input"
                      value="${set.reps}"
                      data-ex="${exIdx}"
                      data-set="${setIdx}"
                      data-field="reps"
                      aria-label="${escapeHtml(ex?.name || 'Exercise')} set ${setIdx + 1} reps"
                    />
                    <button
                      type="button"
                      class="set-check-btn ${set.done ? 'checked' : ''}"
                      data-toggle-set="${exIdx}:${setIdx}"
                      aria-pressed="${set.done}"
                      aria-label="Mark set ${setIdx + 1} ${set.done ? 'incomplete' : 'complete'}"
                    >
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </button>
                    <button type="button" class="icon-btn icon-btn-sm" data-del-set="${exIdx}:${setIdx}" aria-label="Delete set ${setIdx + 1}">−</button>
                  </div>
                `,
                  )
                  .join('')}
              </div>

              <button type="button" class="btn btn-secondary btn-sm" style="align-self:flex-start;" data-add-set="${exIdx}">+ Add Set</button>
            </section>
          `;
              })
              .join('')
          : `<div class="card empty-state"><p>No exercises in this session yet. Add your first movement to begin logging.</p></div>`
      }
    </div>

    <div style="display:flex; flex-wrap:wrap; gap:12px; justify-content:space-between;">
      <button type="button" class="btn btn-secondary btn-lg" id="btn-add-ex-live">+ Add Exercise</button>
      <button type="button" class="btn btn-danger" id="btn-discard-live">Discard Session</button>
    </div>
  `;

  ensureElapsedTimer();

  document.getElementById('btn-finish-workout')?.addEventListener('click', finishWorkoutModal);
  document.getElementById('btn-add-ex-live')?.addEventListener('click', openAddExerciseModal);
  document.getElementById('btn-discard-live')?.addEventListener('click', () => {
    stopRestTimer();
    updateState((s) => {
      s.activeWorkout = null;
    });
    showToast('Session discarded.');
  });
  document.getElementById('btn-rest-skip')?.addEventListener('click', stopRestTimer);
  mainEl.querySelectorAll('[data-rest-start]').forEach((btn) => {
    btn.addEventListener('click', () => startRestTimer(Number(btn.dataset.restStart)));
  });
  mainEl.querySelectorAll('[data-info-ex]').forEach((btn) => {
    btn.addEventListener('click', () => openExerciseDetailModal(btn.dataset.infoEx));
  });
  mainEl.querySelectorAll('[data-remove-ex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.removeEx);
      updateState((s) => {
        s.activeWorkout?.exercises.splice(idx, 1);
      });
    });
  });
  mainEl.querySelectorAll('[data-add-set]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.addSet);
      updateState((s) => {
        const entry = s.activeWorkout?.exercises[idx];
        if (!entry) return;
        const lastSet = entry.sets[entry.sets.length - 1] || { reps: 10, weightKg: 0 };
        entry.sets.push({ reps: lastSet.reps, weightKg: lastSet.weightKg, done: false });
      });
    });
  });
  mainEl.querySelectorAll('[data-del-set]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [exIdx, setIdx] = btn.dataset.delSet.split(':').map(Number);
      updateState((s) => {
        s.activeWorkout?.exercises[exIdx]?.sets.splice(setIdx, 1);
      });
    });
  });
  mainEl.querySelectorAll('[data-field]').forEach((input) => {
    input.addEventListener('change', (e) => {
      const exIdx = Number(input.dataset.ex);
      const setIdx = Number(input.dataset.set);
      const field = input.dataset.field;
      const val = e.target.value;
      updateState((s) => {
        const set = s.activeWorkout?.exercises[exIdx]?.sets[setIdx];
        if (!set) return;
        if (field === 'weight') set.weightKg = inputToKg(val, s.profile.unit);
        else set.reps = Math.max(0, Math.round(Number(val) || 0));
      });
    });
  });
  mainEl.querySelectorAll('[data-toggle-set]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [exIdx, setIdx] = btn.dataset.toggleSet.split(':').map(Number);
      const stNow = getState();
      const wasDone = stNow.activeWorkout?.exercises[exIdx]?.sets[setIdx]?.done;
      updateState((s) => {
        const set = s.activeWorkout?.exercises[exIdx]?.sets[setIdx];
        if (!set) return;
        set.done = !set.done;
      });
      if (!wasDone) {
        playSetComplete(stNow.profile.soundEnabled);
        if (stNow.profile.autoRestTimer) {
          startRestTimer(defaultRestSec);
        }
      }
    });
  });
}

function getFilteredExercises() {
  const q = exerciseSearch.trim().toLowerCase();
  return EXERCISES.filter((ex) => {
    const mOk = exerciseMuscleFilter === 'All' || ex.muscle === exerciseMuscleFilter;
    const eOk = exerciseEquipmentFilter === 'All' || ex.equipment === exerciseEquipmentFilter;
    const qOk =
      !q ||
      ex.name.toLowerCase().includes(q) ||
      ex.muscle.toLowerCase().includes(q) ||
      ex.equipment.toLowerCase().includes(q);
    return mOk && eOk && qOk;
  });
}

function updateExerciseResults() {
  const filtered = getFilteredExercises();
  const countEl = document.getElementById('ex-results-count');
  if (countEl) {
    countEl.textContent = `${filtered.length} of ${EXERCISES.length} movements with step-by-step form cues & personal records.`;
  }
  const gridEl = document.getElementById('ex-results-grid');
  if (!gridEl) return;
  gridEl.innerHTML = filtered.length
    ? filtered
        .map((ex) => {
          const pr = getExercisePR(ex.id);
          return `
            <button type="button" class="exercise-card" data-open-ex="${ex.id}">
              <div class="exercise-card-top">
                <h3>${escapeHtml(ex.name)}</h3>
                <span class="badge badge-accent">${escapeHtml(ex.muscle)}</span>
              </div>
              <p>${escapeHtml(ex.cues[0])}</p>
              ${
                ex.musclesWorked?.primary
                  ? `<div class="ex-targets-line"><strong>Affects:</strong> ${escapeHtml([
                      ...ex.musclesWorked.primary.map((s) => s.split(' (')[0]),
                      ...(ex.musclesWorked.secondary || []).slice(0, 2).map((s) => s.split(' (')[0]),
                    ].join(', '))}</div>`
                  : ''
              }
              <div class="template-meta" style="margin-top:auto;">
                <span class="badge">${escapeHtml(ex.equipment)}</span>
                <span class="badge">${escapeHtml(ex.difficulty)}</span>
                <span class="badge badge-violet">3D Model</span>
                ${pr.maxWeightKg > 0 ? `<span class="badge badge-cyan">PR ${formatWeight(pr.maxWeightKg)}</span>` : ''}
              </div>
            </button>
          `;
        })
        .join('')
    : `<div class="card empty-state" style="grid-column:1/-1;">No exercises match your filters. Try clearing the search.</div>`;

  gridEl.querySelectorAll('[data-open-ex]').forEach((card) => {
    card.addEventListener('click', () => openExerciseDetailModal(card.dataset.openEx));
  });
}

function renderExercises() {
  const filtered = getFilteredExercises();

  mainEl.innerHTML = `
    <div class="page-header">
      <div class="page-header-copy">
        <span class="eyebrow">Movement Library</span>
        <h1 class="page-title">Exercises</h1>
        <p class="page-subtitle" id="ex-results-count">${filtered.length} of ${EXERCISES.length} movements with step-by-step form cues &amp; personal records.</p>
      </div>
    </div>

    <div class="toolbar">
      <div class="search-box">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m21 21-4.35-4.35" />
        </svg>
        <label class="sr-only" for="ex-search">Search exercises</label>
        <input id="ex-search" class="input" type="search" aria-label="Search exercises" value="${escapeHtml(exerciseSearch)}" placeholder="Search bench, squat, cardio, dumbbell..." />
      </div>
      <label class="sr-only" for="ex-equip">Filter by equipment</label>
      <select id="ex-equip" class="select" aria-label="Filter by equipment">
        ${EQUIPMENT_TYPES.map((eq) => `<option value="${eq}" ${eq === exerciseEquipmentFilter ? 'selected' : ''}>${eq === 'All' ? 'All Equipment' : eq}</option>`).join('')}
      </select>
    </div>

    <div class="chip-row" role="tablist" aria-label="Filter by muscle group">
      ${MUSCLE_GROUPS.map(
        (m) => `<button type="button" class="chip ${m === exerciseMuscleFilter ? 'active' : ''}" role="tab" aria-selected="${m === exerciseMuscleFilter}" data-muscle-chip="${m}">${m}</button>`,
      ).join('')}
    </div>

    <div class="grid-3" id="ex-results-grid"></div>
  `;

  updateExerciseResults();

  document.getElementById('ex-search')?.addEventListener('input', (e) => {
    exerciseSearch = e.target.value;
    updateExerciseResults();
  });
  document.getElementById('ex-equip')?.addEventListener('change', (e) => {
    exerciseEquipmentFilter = e.target.value;
    updateExerciseResults();
  });
  mainEl.querySelectorAll('[data-muscle-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      exerciseMuscleFilter = chip.dataset.muscleChip;
      mainEl.querySelectorAll('[data-muscle-chip]').forEach((c) => {
        const isActive = c.dataset.muscleChip === exerciseMuscleFilter;
        c.classList.toggle('active', isActive);
        c.setAttribute('aria-selected', String(isActive));
      });
      updateExerciseResults();
    });
  });
}

function renderProgress() {
  const st = getState();
  const unit = st.profile.unit;
  const now = Date.now();
  const cutoffMs =
    progressRange === '4w'
      ? now - 28 * 86400000
      : progressRange === '12w'
        ? now - 84 * 86400000
        : 0;

  const filtered = st.history.filter((w) => new Date(w.startedAt).getTime() >= cutoffMs);
  const totalSessions = filtered.length;
  const totalVolumeKg = filtered.reduce((sum, w) => sum + calcWorkoutVolumeKg(w), 0);
  const totalMinutes = filtered.reduce((sum, w) => sum + (Number(w.durationMin) || 0), 0);
  const avgMin = totalSessions ? Math.round(totalMinutes / totalSessions) : 0;
  const streak = getStreakDays();

  // Volume per session (latest 8 chronological)
  const volBars = filtered
    .slice(0, 8)
    .reverse()
    .map((w, idx, arr) => {
      const vol = unit === 'lb' ? Math.round(calcWorkoutVolumeKg(w) * 2.20462) : Math.round(calcWorkoutVolumeKg(w));
      return {
        label: formatRelativeDate(w.startedAt),
        value: vol,
        shortValue: vol >= 1000 ? `${(vol / 1000).toFixed(1)}k` : `${vol}`,
        active: idx === arr.length - 1,
      };
    });

  // Muscle breakdown
  const muscles = getMuscleBreakdown(filtered);

  // Body weight points
  const weightPoints = st.bodyMetrics.slice(-8).map((m) => ({
    label: new Date(`${m.date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    value: displayWeight(m.weightKg, unit),
  }));

  mainEl.innerHTML = `
    <div class="page-header">
      <div class="page-header-copy">
        <span class="eyebrow">Analytics &amp; Log</span>
        <h1 class="page-title">Progress</h1>
        <p class="page-subtitle">Track consistency, training volume, muscle balance, and body metrics.</p>
      </div>
      <div class="header-actions">
        <div class="chip-row" role="group" aria-label="Timeframe filter">
          ${[
            ['4w', '4 Weeks'],
            ['12w', '12 Weeks'],
            ['all', 'All Time'],
          ]
            .map(([k, lbl]) => `<button type="button" class="chip ${progressRange === k ? 'active' : ''}" data-range="${k}">${lbl}</button>`)
            .join('')}
        </div>
        <button type="button" class="btn btn-primary" id="btn-log-metric">+ Check-In</button>
      </div>
    </div>

    <div class="grid-4">
      <div class="kpi-card">
        <span class="kpi-label">Workouts</span>
        <span class="kpi-value">${totalSessions}</span>
        <span class="kpi-foot">${totalMinutes} total minutes</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Total Volume</span>
        <span class="kpi-value" style="font-size:1.35rem;">${formatVolume(totalVolumeKg, unit)}</span>
        <span class="kpi-foot">Completed weighted sets</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Avg Duration</span>
        <span class="kpi-value">${avgMin}m</span>
        <span class="kpi-foot">Per logged session</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Current Streak</span>
        <span class="kpi-value">${streak}d</span>
        <span class="kpi-foot">Consecutive active days</span>
      </div>
    </div>

    <div class="grid-2">
      <section class="card" aria-labelledby="heat-heading">
        <div class="card-header">
          <div>
            <h2 class="card-title" id="heat-heading">12-Week Consistency</h2>
            <p class="card-subtitle">Each cell represents one day of training</p>
          </div>
        </div>
        ${renderHeatmap(st.history)}
      </section>

      <section class="card" aria-labelledby="muscle-heading">
        <div class="card-header">
          <div>
            <h2 class="card-title" id="muscle-heading">Muscle Group Split</h2>
            <p class="card-subtitle">Share of completed working sets</p>
          </div>
        </div>
        <div class="muscle-bars">
          ${
            muscles.length
              ? muscles
                  .slice(0, 6)
                  .map(
                    (m) => `
              <div class="muscle-bar-row">
                <div class="muscle-bar-head">
                  <strong>${escapeHtml(m.muscle)}</strong>
                  <span class="mono muted">${m.sets} sets (${m.pct}%)</span>
                </div>
                <div class="progress-bar-track" style="height:9px;">
                  <div class="progress-bar-fill lime" style="width:${m.pct}%;"></div>
                </div>
              </div>
            `,
                  )
                  .join('')
              : `<div class="empty-state text-sm">Log a workout to see muscle distribution.</div>`
          }
        </div>
      </section>
    </div>

    <div class="grid-2">
      <section class="card" aria-labelledby="vol-heading">
        <div class="card-header">
          <div>
            <h2 class="card-title" id="vol-heading">Recent Session Volume</h2>
            <p class="card-subtitle">Total load lifted (${unit})</p>
          </div>
        </div>
        ${renderBarChart({ items: volBars, unitLabel: ` ${unit}`, emptyText: 'No weighted sets logged in this timeframe.' })}
      </section>

      <section class="card" aria-labelledby="bw-heading">
        <div class="card-header">
          <div>
            <h2 class="card-title" id="bw-heading">Body Weight Trend</h2>
            <p class="card-subtitle">Measured in ${unit}</p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-bw-add">+ Log</button>
        </div>
        ${renderLineChart({ points: weightPoints, unitLabel: ` ${unit}` })}
      </section>
    </div>

    <section class="card" aria-labelledby="history-heading">
      <div class="card-header">
        <div>
          <h2 class="card-title" id="history-heading">Workout History</h2>
          <p class="card-subtitle">${filtered.length} logged sessions</p>
        </div>
      </div>
      <div class="row-list">
        ${
          filtered.length
            ? filtered
                .map((w) => {
                  const vol = calcWorkoutVolumeKg(w);
                  return `
            <button type="button" class="list-row" data-history-id="${w.id}">
              <div class="list-row-left">
                <strong>${escapeHtml(w.name)}</strong>
                <span class="text-xs muted">${new Date(w.startedAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · ${plural(w.exercises.length, 'exercise')} · RPE ${w.rpe || '—'}</span>
              </div>
              <div class="list-row-right">
                <div>
                  <div class="mono text-sm"><strong>${vol > 0 ? formatVolume(vol, unit) : `${w.durationMin} min`}</strong></div>
                  <div class="text-xs muted">${w.durationMin} min · ${w.calories} kcal</div>
                </div>
              </div>
            </button>
          `;
                })
                .join('')
            : `<div class="empty-state text-sm">No sessions in this range yet.</div>`
        }
      </div>
    </section>
  `;

  mainEl.querySelectorAll('[data-range]').forEach((btn) => {
    btn.addEventListener('click', () => {
      progressRange = btn.dataset.range;
      renderProgress();
    });
  });
  document.getElementById('btn-log-metric')?.addEventListener('click', openBodyMetricModal);
  document.getElementById('btn-bw-add')?.addEventListener('click', openBodyMetricModal);
  mainEl.querySelectorAll('[data-history-id]').forEach((btn) => {
    btn.addEventListener('click', () => openHistoryDetailModal(btn.dataset.historyId));
  });
}

function render() {
  switch (currentRoute) {
    case 'workouts':
      renderWorkouts();
      break;
    case 'exercises':
      renderExercises();
      break;
    case 'progress':
      renderProgress();
      break;
    case 'dashboard':
    default:
      renderDashboard();
      break;
  }
}

// Global chrome listeners
document.querySelectorAll('[data-route]').forEach((btn) => {
  btn.addEventListener('click', () => navigate(btn.dataset.route));
});
document.getElementById('btn-theme-toggle')?.addEventListener('click', toggleTheme);
document.getElementById('btn-mobile-theme')?.addEventListener('click', toggleTheme);
document.getElementById('btn-open-settings')?.addEventListener('click', openSettingsModal);
document.getElementById('btn-mobile-settings')?.addEventListener('click', openSettingsModal);
document.getElementById('btn-sidebar-signup')?.addEventListener('click', openWelcomeModal);
document.getElementById('btn-mobile-signup')?.addEventListener('click', openWelcomeModal);
document.getElementById('sidebar-profile')?.addEventListener('click', () => {
  if (!getState().profile.name?.trim()) openWelcomeModal();
  else openSettingsModal();
});
document.getElementById('btn-resume-workout')?.addEventListener('click', () => navigate('workouts'));

subscribe(() => {
  syncChrome();
  // Avoid clobbering active typing in search input on Exercises route unless store changed intentionally
  render();
});

function openWelcomeModal() {
  const current = getState().profile;
  const draft = {
    step: 1,
    name: current.name || '',
    email: current.email || '',
    goal: current.goal || 'strength',
    experience: current.experience || 'Intermediate',
    theme: current.theme || 'dark',
    accent: current.accent || 'lime',
    unit: current.unit || 'kg',
    goals: { ...(GOAL_PRESETS.find((g) => g.id === (current.goal || 'strength'))?.goals || current.goals) },
    startFresh: true,
  };

  const renderStep = () => {
    const isStep1 = draft.step === 1;
    openModal({
      title: isStep1 ? 'Create Your Kinetic Profile' : 'Customize Your App',
      bodyHtml: `
        <div class="signup-stepper" role="tablist" aria-label="Sign-up progress">
          <div class="step-pill ${isStep1 ? 'active' : 'done'}">${isStep1 ? '1' : '✓'} Profile &amp; Goal</div>
          <div class="step-pill ${!isStep1 ? 'active' : ''}">2 Customize App</div>
        </div>
        ${
          isStep1
            ? `
          <span class="privacy-pill">Free · No password required · Details shared with coach</span>
          <div class="form-grid">
            <div class="field">
              <label for="su-name">Full Name *</label>
              <input id="su-name" class="input" type="text" placeholder="e.g., Maya Patel" value="${escapeHtml(draft.name)}" autocomplete="name" />
            </div>
            <div class="field">
              <label for="su-email">Email (optional)</label>
              <input id="su-email" class="input" type="email" placeholder="maya@example.com" value="${escapeHtml(draft.email)}" autocomplete="email" />
            </div>
          </div>
          <div class="field">
            <label>Primary Fitness Goal</label>
            <div class="option-grid">
              ${GOAL_PRESETS.map(
                (g) => `
                <button type="button" class="option-card ${draft.goal === g.id ? 'active' : ''}" data-su-goal="${g.id}">
                  <strong>${escapeHtml(g.label)}</strong>
                  <span>${escapeHtml(g.desc)}</span>
                </button>
              `,
              ).join('')}
            </div>
          </div>
          <div class="field">
            <label for="su-exp">Experience Level</label>
            <select id="su-exp" class="select" style="width:100%;">
              ${['Beginner', 'Intermediate', 'Advanced'].map((lvl) => `<option value="${lvl}" ${draft.experience === lvl ? 'selected' : ''}>${lvl}</option>`).join('')}
            </select>
          </div>
        `
            : `
          <p class="text-sm muted">Preview your theme and accent color live — you can change any of these anytime in Settings.</p>
          <div class="field">
            <label>Accent Color</label>
          <div class="swatch-row">
            ${ACCENT_PRESETS.map(
              (a) => `
                <button type="button" class="swatch-btn ${draft.accent === a.id ? 'active' : ''}" aria-pressed="${draft.accent === a.id}" data-su-accent="${a.id}">
                  <span class="swatch-dot" style="background:${draft.theme === 'light' ? a.light : a.dark};"></span>
                  <span>${a.label}</span>
                </button>
              `,
            ).join('')}
          </div>
          </div>
          <div class="form-grid">
            <div class="field">
              <label>Appearance</label>
              <div class="segmented">
                <button type="button" class="${draft.theme === 'dark' ? 'active' : ''}" aria-pressed="${draft.theme === 'dark'}" data-su-theme="dark">Dark</button>
                <button type="button" class="${draft.theme === 'light' ? 'active' : ''}" aria-pressed="${draft.theme === 'light'}" data-su-theme="light">Light</button>
              </div>
            </div>
            <div class="field">
              <label for="su-unit">Weight Unit</label>
              <select id="su-unit" class="select" style="width:100%;">
                <option value="kg" ${draft.unit === 'kg' ? 'selected' : ''}>Kilograms (kg)</option>
                <option value="lb" ${draft.unit === 'lb' ? 'selected' : ''}>Pounds (lb)</option>
              </select>
            </div>
            <div class="field">
              <label for="su-weekly">Workouts / Week</label>
              <input id="su-weekly" class="input" type="number" min="1" max="14" value="${draft.goals.weeklyWorkouts}" />
            </div>
            <div class="field">
              <label for="su-mins">Daily Minutes</label>
              <input id="su-mins" class="input" type="number" min="10" max="240" value="${draft.goals.dailyMinutes}" />
            </div>
            <div class="field full">
              <label for="su-water">Daily Water Goal (ml)</label>
              <input id="su-water" class="input" type="number" min="500" max="6000" step="250" value="${draft.goals.dailyWaterMl}" />
            </div>
          </div>
          <div class="field">
            <label>Starting Data</label>
            <div class="option-grid">
              <button type="button" class="option-card ${draft.startFresh ? 'active' : ''}" data-su-data="fresh">
                <strong>Start Fresh</strong>
                <span>Clean blank log for your real workouts</span>
              </button>
              <button type="button" class="option-card ${!draft.startFresh ? 'active' : ''}" data-su-data="demo">
                <strong>Load Sample History</strong>
                <span>Preview charts with demo workouts</span>
              </button>
            </div>
          </div>
        `
        }
      `,
      footerHtml: isStep1
        ? `
          <button type="button" class="btn btn-ghost" id="su-skip">Skip</button>
          <button type="button" class="btn btn-primary" id="su-next">Next: Customize →</button>
        `
        : `
          <button type="button" class="btn btn-ghost" id="su-back">← Back</button>
          <button type="button" class="btn btn-primary" id="su-finish">Launch My App</button>
        `,
      onMount: (body, footer) => {
        if (isStep1) {
          body.querySelectorAll('[data-su-goal]').forEach((btn) => {
            btn.addEventListener('click', () => {
              draft.goal = btn.dataset.suGoal;
              const preset = GOAL_PRESETS.find((g) => g.id === draft.goal);
              if (preset) draft.goals = { ...preset.goals };
              body.querySelectorAll('[data-su-goal]').forEach((b) => b.classList.toggle('active', b === btn));
            });
          });
          footer.querySelector('#su-skip')?.addEventListener('click', () => {
            updateState((s) => {
              s.profile.onboarded = true;
            });
            closeModal();
          });
          footer.querySelector('#su-next')?.addEventListener('click', () => {
            const nameVal = body.querySelector('#su-name').value.trim();
            if (!nameVal) {
              body.querySelector('#su-name').focus();
              showToast('Please enter your name to create your profile.');
              return;
            }
            draft.name = nameVal;
            draft.email = body.querySelector('#su-email').value.trim();
            draft.experience = body.querySelector('#su-exp').value;
            draft.step = 2;
            renderStep();
          });
        } else {
          body.querySelectorAll('[data-su-accent]').forEach((btn) => {
            btn.addEventListener('click', () => {
              draft.accent = btn.dataset.suAccent;
              body.querySelectorAll('[data-su-accent]').forEach((b) => {
                b.classList.toggle('active', b === btn);
                b.setAttribute('aria-pressed', String(b === btn));
              });
              applyTheme(draft.theme, draft.accent);
            });
          });
          body.querySelectorAll('[data-su-theme]').forEach((btn) => {
            btn.addEventListener('click', () => {
              draft.theme = btn.dataset.suTheme;
              body.querySelectorAll('[data-su-theme]').forEach((b) => {
                b.classList.toggle('active', b === btn);
                b.setAttribute('aria-pressed', String(b === btn));
              });
              applyTheme(draft.theme, draft.accent);
            });
          });
          body.querySelectorAll('[data-su-data]').forEach((btn) => {
            btn.addEventListener('click', () => {
              draft.startFresh = btn.dataset.suData === 'fresh';
              body.querySelectorAll('[data-su-data]').forEach((b) => b.classList.toggle('active', b === btn));
            });
          });
          footer.querySelector('#su-back')?.addEventListener('click', () => {
            draft.unit = body.querySelector('#su-unit').value;
            draft.goals.weeklyWorkouts = Math.max(1, Number(body.querySelector('#su-weekly').value) || 4);
            draft.goals.dailyMinutes = Math.max(10, Number(body.querySelector('#su-mins').value) || 45);
            draft.goals.dailyWaterMl = Math.max(500, Number(body.querySelector('#su-water').value) || 2750);
            draft.step = 1;
            renderStep();
          });
          footer.querySelector('#su-finish')?.addEventListener('click', () => {
            draft.unit = body.querySelector('#su-unit').value;
            draft.goals.weeklyWorkouts = Math.max(1, Number(body.querySelector('#su-weekly').value) || 4);
            draft.goals.dailyMinutes = Math.max(10, Number(body.querySelector('#su-mins').value) || 45);
            draft.goals.dailyWaterMl = Math.max(500, Number(body.querySelector('#su-water').value) || 2750);
            completeSignUp(
              {
                name: draft.name,
                email: draft.email,
                goal: draft.goal,
                experience: draft.experience,
                theme: draft.theme,
                accent: draft.accent,
                unit: draft.unit,
                goals: draft.goals,
              },
              { startFresh: draft.startFresh },
            );
            sendSignUpLeadEmail(draft);
            closeModal();
            showToast(`Welcome, ${draft.name}! Your Kinetic app is ready.`);
          });
        }
      },
    });
  };

  renderStep();
}

// Installable PWA Support (Android Chrome prompt + iPhone Safari instructions)
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

function handleInstallAppClick() {
  if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
    showToast('Kinetic is already installed on your device!');
    return;
  }
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then((choice) => {
      if (choice.outcome === 'accepted') showToast('Kinetic installed to your Home Screen!');
      deferredInstallPrompt = null;
    });
    return;
  }
  openModal({
    title: 'Install Kinetic App',
    bodyHtml: `
      <p class="text-sm muted">Install Kinetic right onto your phone or computer Home Screen — free, fullscreen, and works offline:</p>
      <div class="guide-block">
        <strong class="text-sm">On Android (Chrome / Edge)</strong>
        <p class="text-xs muted">Tap the browser menu (<strong>⋮</strong> top-right) → <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
      </div>
      <div class="guide-block">
        <strong class="text-sm">On iPhone / iPad (Safari)</strong>
        <p class="text-xs muted">Tap the <strong>Share</strong> button (↑) at the bottom → scroll down and tap <strong>Add to Home Screen</strong> → <strong>Add</strong>.</p>
      </div>
      <div class="guide-block">
        <strong class="text-sm">On Desktop (Chrome / Edge)</strong>
        <p class="text-xs muted">Click the <strong>Install icon</strong> in the right side of the browser address bar.</p>
      </div>
    `,
    footerHtml: `<button type="button" class="btn btn-primary" data-action="close-modal">Got It</button>`,
    onMount: (body, footer) => {
      footer.querySelector('[data-action="close-modal"]').addEventListener('click', closeModal);
    },
  });
}

document.getElementById('btn-install-app')?.addEventListener('click', handleInstallAppClick);

// Register Service Worker for offline PWA mode
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js?v=8').catch(() => {});
  });
}

// Boot — friendly landing page with prominent Sign Up Free button (no jarring auto-popup)
syncChrome();
render();
if (getState().activeWorkout) ensureElapsedTimer();
