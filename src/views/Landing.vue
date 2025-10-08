<template>
  <div class="ml-app">
    <div class="ml-orb ml-orb-a" aria-hidden="true"></div>
    <div class="ml-orb ml-orb-b" aria-hidden="true"></div>

    <header class="ml-topbar">
      <div class="ml-brand">
        <div class="ml-logo" aria-hidden="true"></div>
        <div class="ml-wordmark">Plan It</div>
      </div>
    </header>

    <main class="ml-board">
      <section class="ml-card" style="max-width:960px; margin:auto">
        <div class="ml-hero">
          <h1 class="ml-hero-title">Plan it beautifully ✨</h1>
          <p class="ml-hero-sub">Create a page to collect availability with a dynamic, elegant design.</p>
          <button class="ml-btn ml-btn-lg" @click="openModal">New Event</button>
        </div>
      </section>
    </main>

    <!-- Modal Create Event -->
    <div v-if="open" class="ml-modal">
      <div class="ml-modal-card" style="width:720px; max-width:calc(100% - 24px)">
        <div class="ml-modal-title">New event</div>

        <div class="ml-form">
          <!-- Project name -->
          <label class="ml-form-row">
            <span class="ml-form-label">Project name</span>
            <input class="ml-input" type="text" v-model="project" placeholder="Your project..." />
          </label>

          <!-- Week start: inline calendar -->
          <div class="ml-form-row">
            <span class="ml-form-label">Week (start day)</span>
            <InlineDatePicker v-model="startISO" :locale="uiLocale" :week-start="1" />
          </div>

          <!-- Time range -->
          <div class="ml-form-row">
            <span class="ml-form-label">Time range</span>
            <div class="ml-range">
              <TimeCombo v-model="startTime" placeholder="Start (e.g., 08:00)" />
              <span class="ml-range-sep">—</span>
              <TimeCombo v-model="endTime" placeholder="End (e.g., 19:00)" />
            </div>
            <small class="ml-hint">Type with keyboard or pick from the dropdown (1h steps).</small>
          </div>
        </div>

        <div class="ml-modal-actions">
          <button class="ml-btn ml-btn-ghost" @click="open=false">Cancel</button>
          <button class="ml-btn" @click="confirm">Confirm</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import TimeCombo from '@/components/TimeCombo.vue'
import InlineDatePicker from '@/components/InlineDatePicker.vue'

const router = useRouter()
const open = ref(false)

const uiLocale = 'en-US' // fuerza inglés; cambia a 'en-GB' si prefieres
const project   = ref('Your project...')
const startISO  = ref(toISODate(new Date()))
const startTime = ref('08:00')
const endTime   = ref('19:00')

function openModal(){ open.value = true }

function toISODate(d){
  const y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,'0'), day=String(d.getDate()).padStart(2,'0')
  return `${y}-${m}-${day}`
}
function normalizeTime(input){
  let s = String(input || '').trim()
  if (!s) return '00:00'
  if (/^\d{3,4}$/.test(s)) { if (s.length===3) s='0'+s; s = s.slice(0,2)+':'+s.slice(2) }
  if (/^\d{1,2}$/.test(s)) s = s.padStart(2,'0') + ':00'
  if (/^\d{1,2}:\s*$/.test(s)) s = s.replace(/:\s*$/, ':00')
  const m = s.match(/^(\d{1,2}):(\d{1,2})$/)
  let h=0, mm=0
  if (m){ h = Math.min(23, Math.max(0, +m[1])); mm = Math.min(59, Math.max(0, +m[2])) }
  return `${String(h).padStart(2,'0')}:${String(mm).padStart(2,'0')}`
}
function hmToMinutes(hm){
  const m = normalizeTime(hm)
  const [h,mm] = m.split(':').map(Number)
  return (h*60 + (mm||0)) % 1440
}

function confirm(){
  const p = encodeURIComponent((project.value || '').trim())
  const s = startISO.value
  const hstart = hmToMinutes(startTime.value)
  const hend   = hmToMinutes(endTime.value)

  if (!s) return
  if (hstart === hend) { alert('Time range cannot be empty'); return }

  router.push({
    name: 'calendar',
    query: { p, start: s, hstart: String(hstart), hend: String(hend) }
  })
}
</script>

<style scoped>
.ml-hero{ text-align:center; padding:56px 20px 48px }
.ml-hero-title{ font-size:34px; font-weight:800; margin:0 0 8px }
.ml-hero-sub{ opacity:.85; margin:0 0 22px }
.ml-btn-lg{ font-size:16px; padding:12px 18px }

.ml-form{ display:grid; gap:16px; margin-top:8px }
.ml-form-row{ display:grid; gap:8px }
.ml-form-label{ font-weight:700; font-size:14px; letter-spacing:.2px }
.ml-range{ display:flex; align-items:center; gap:10px }
.ml-range-sep{ opacity:.6 }
.ml-hint{ opacity:.7 }
</style>
