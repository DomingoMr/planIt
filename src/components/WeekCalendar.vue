<template>
  <div class="ml-app">
    <div class="ml-orb ml-orb-a" aria-hidden="true"></div>
    <div class="ml-orb ml-orb-b" aria-hidden="true"></div>

    <header class="ml-topbar">
      <router-link to="/" class="ml-brand ml-brand-link" aria-label="Ir a la página de inicio (Landing)">
  <div class="ml-logo" aria-hidden="true"></div>
  <div class="ml-wordmark">Plan It</div>
</router-link>

    </header>

    <main class="ml-board">
      <section class="ml-card">
        <div class="ml-card-header">
          <!-- Nombre de proyecto -->
          <input
            class="ml-input"
            type="text"
            v-model="projectName"
            placeholder="Tu proyecto..."
            aria-label="Nombre del proyecto"
            :readonly="projectLocked"
            :title="projectLocked ? 'Nombre bloqueado en el enlace' : 'Editar nombre del proyecto'"
          />

          <!-- Controles -->
          <div class="ml-controls" style="gap:12px; flex-wrap:wrap; justify-content:space-between; width:100%">
            <!-- Izquierda -->
            <div class="ml-controls-left" style="display:flex; gap:12px; align-items:center;">
              <!-- Fecha de inicio -->
              <label class="ml-control">
                <svg class="ml-control-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M7 4v4M17 4v4M4 9h16M7 13h4M7 17h4M15 13h2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                </svg>
                <input class="ml-date" type="date" v-model="startISO" aria-label="Comenzar semana en la fecha" />
              </label>

              <!-- Intervalo -->
              <label class="ml-control">
                <svg class="ml-control-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M8 7h8M5 12h14M7 17h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                </svg>
                <select v-model="intervalId" class="ml-select" aria-label="Intervalo de tiempo">
                  <option v-for="opt in intervals" :key="opt.id" :value="opt.id">
                    {{ opt.label }}
                  </option>
                </select>
              </label>

              <!-- Limpiar semana actual (solo TU capa) -->
              <button class="ml-btn ml-btn-danger" :disabled="!hasOwnSelectionInWeek" @click="clearCurrentWeekOwn">
                Clear selection
              </button>

              <!-- Compartir (no muestra link, solo toast) -->
              <button class="ml-btn" :disabled="!hasAnyOwnSelection" @click="shareAvailability">
                Share availability
              </button>

              <!-- Exportar a calendario -->
              <div class="ml-menu-wrap" ref="exportWrap">
                <button class="ml-btn" @click="toggleExportMenu">Add to calendar</button>
                <div v-if="exportMenuOpen" class="ml-menu" ref="exportMenu">
                  <button class="ml-menu-item google" @click="exportCalendar('google')" :title="'Google Calendar'">
                    <!-- Google icon -->
                    <svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
                      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.676 31.657 29.277 35 24 35c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.152 7.963 3.037l5.657-5.657C34.51 5.274 29.548 3 24 3 12.954 3 4 11.954 4 23s8.954 20 20 20 20-8.954 20-20c0-1.337-.138-2.642-.389-3.917z"/>
                      <path fill="#1976D2" d="M6.306 14.691l6.571 4.818C14.313 15.886 18.789 13 24 13c3.059 0 5.842 1.152 7.963 3.037l5.657-5.657C34.51 5.274 29.548 3 24 3 15.443 3 8.227 7.98 6.306 14.691z"/>
                      <path fill="#4CAF50" d="M24 43c5.18 0 9.895-1.984 13.471-5.229l-6.215-5.253C29.059 34.964 26.651 36 24 36c-5.246 0-9.658-3.316-11.284-7.94l-6.493 5.006C8.17 38.906 15.504 43 24 43z"/>
                      <path fill="#EA4335" d="M43.611 20.083H42V20H24v8h11.303c-1.036 3.033-3.222 5.576-6.037 7.036l6.215 5.253C38.97 36.362 44 30.333 44 23c0-1.337-.138-2.642-.389-3.917z"/>
                    </svg>
                  </button>
                  <button class="ml-menu-item apple" @click="exportCalendar('apple')" :title="'Apple Calendar'">
                    <!-- Apple icon (blanco para contraste) -->
                    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                      <path fill="#FFFFFF" d="M16.365 1.43c0 1.14-.47 2.2-1.2 2.98-.77.83-2.03 1.46-3.12 1.36-.13-1.1.53-2.25 1.28-3.02.77-.8 2.12-1.38 3.04-1.32zm3.52 17.1c-.6 1.4-1.31 2.78-2.36 3.98-.9 1.04-1.94 2.22-3.36 2.24-1.4.02-1.85-.73-3.43-.73-1.58 0-2.06.71-3.45.75-1.4.04-2.47-1.13-3.37-2.17-1.83-2.08-3.24-5.9-1.35-8.48.93-1.3 2.42-2.1 4.06-2.13 1.6-.03 3.1 1.08 3.43 1.08.33 0 2.37-1.34 3.99-1.15.68.03 2.6.27 3.83 2.06-3.33 1.8-2.8 6.5.01 6.55z"/>
                    </svg>
                  </button>
                  <button class="ml-menu-item outlook" @click="exportCalendar('outlook')" :title="'Outlook'">
                    <!-- Outlook icon -->
                    <svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
                      <path fill="#0364B8" d="M6 12h20v24H6z"/><path fill="#28A8EA" d="M26 12h16v24H26z"/><path fill="#0078D4" d="M6 12l12-6h24l-12 6z"/><circle fill="#fff" cx="16" cy="24" r="7"/><path fill="#0078D4" d="M16 29c-2.761 0-5-2.239-5-5s2.239-5 5-5v10z"/>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Importar calendario (ICS) -->
              <div class="ml-menu-wrap" ref="importWrap">
                <button class="ml-btn" @click="toggleImportMenu">Import calendar</button>
                <div v-if="importMenuOpen" class="ml-menu" ref="importMenu">
                  <button class="ml-menu-item google" @click="importFromGoogle" :title="'Google Calendar'">
                    <!-- Reutilizamos icono Google -->
                    <svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
                      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.676 31.657 29.277 35 24 35c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.152 7.963 3.037l5.657-5.657C34.51 5.274 29.548 3 24 3 12.954 3 4 11.954 4 23s8.954 20 20 20 20-8.954 20-20c0-1.337-.138-2.642-.389-3.917z"/>
                      <path fill="#1976D2" d="M6.306 14.691l6.571 4.818C14.313 15.886 18.789 13 24 13c3.059 0 5.842 1.152 7.963 3.037l5.657-5.657C34.51 5.274 29.548 3 24 3 15.443 3 8.227 7.98 6.306 14.691z"/>
                      <path fill="#4CAF50" d="M24 43c5.18 0 9.895-1.984 13.471-5.229l-6.215-5.253C29.059 34.964 26.651 36 24 36c-5.246 0-9.658-3.316-11.284-7.94l-6.493 5.006C8.17 38.906 15.504 43 24 43z"/>
                      <path fill="#EA4335" d="M43.611 20.083H42V20H24v8h11.303c-1.036 3.033-3.222 5.576-6.037 7.036l6.215 5.253C38.97 36.362 44 30.333 44 23c0-1.337-.138-2.642-.389-3.917z"/>
                    </svg>
                  </button>
                  <button class="ml-menu-item apple"   @click="triggerICS('apple')"   :title="'Apple Calendar'">
                    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                      <path fill="#FFFFFF" d="M16.365 1.43c0 1.14-.47 2.2-1.2 2.98-.77.83-2.03 1.46-3.12 1.36-.13-1.1.53-2.25 1.28-3.02.77-.8 2.12-1.38 3.04-1.32zm3.52 17.1c-.6 1.4-1.31 2.78-2.36 3.98-.9 1.04-1.94 2.22-3.36 2.24-1.4.02-1.85-.73-3.43-.73-1.58 0-2.06.71-3.45.75-1.4.04-2.47-1.13-3.37-2.17-1.83-2.08-3.24-5.9-1.35-8.48.93-1.3 2.42-2.1 4.06-2.13 1.6-.03 3.1 1.08 3.43 1.08.33 0 2.37-1.34 3.99-1.15.68.03 2.6.27 3.83 2.06-3.33 1.8-2.8 6.5.01 6.55z"/>
                    </svg>
                  </button>
                  <button class="ml-menu-item outlook" @click="triggerICS('outlook')" :title="'Outlook'">
                    <svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
                      <path fill="#0364B8" d="M6 12h20v24H6z"/><path fill="#28A8EA" d="M26 12h16v24H26z"/><path fill="#0078D4" d="M6 12l12-6h24l-12 6z"/><circle fill="#fff" cx="16" cy="24" r="7"/><path fill="#0078D4" d="M16 29c-2.761 0-5-2.239-5-5s2.239-5 5-5v10z"/>
                    </svg>
                  </button>
                </div>
                <!-- input de archivo oculto -->
                <input ref="icsInput" type="file" accept=".ics,text/calendar" style="display:none" @change="onICSFile" />
              </div>
            </div>

            <!-- Derecha: usuario + participantes -->
            <div class="ml-controls-right" style="display:flex; gap:12px; align-items:center;">
              <input
                class="ml-input"
                style="min-width:200px"
                type="text"
                v-model="userName"
                placeholder="Tu nombre…"
                aria-label="Tu nombre"
                :readonly="userLocked"
                :title="userLocked ? 'Nombre bloqueado por el enlace' : 'Escribe tu nombre'"
              />

              <!-- Participantes (desplegable) -->
              <div class="ml-menu-wrap" ref="partsWrap">
                <button class="ml-btn" @click="toggleParticipants">Show Participants</button>
                <div
                  v-if="participantsOpen"
                  class="ml-pop"
                  ref="partsMenu"
                  @mouseleave="hoverUser=null"
                >
                  <div
                    v-for="name in participantNames"
                    :key="name"
                    class="ml-pop-item"
                    @mouseenter="hoverByName(name)"
                    @click="hoverByName(name)"
                  >
                    {{ name }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="ml-grid-wrap">
          <!-- Encabezado de días -->
          <div class="ml-col-header" :style="{ '--day-cols': dayLabels.length }">
            <div class="ml-col-header-spacer" aria-hidden="true"></div>
            <div v-for="(d, di) in dayLabels" :key="di" class="ml-day-head">
              <div class="ml-day-week">{{ d.weekday }}</div>
              <div class="ml-day-main">{{ d.day }} {{ d.month }}</div>
            </div>
          </div>

          <!-- Cuerpo -->
          <div class="ml-schedule" :style="{ '--day-cols': dayLabels.length }">
            <!-- Columna de horas -->
            <div class="ml-time-col">
              <div v-for="t in timeSlots" :key="t.label" class="ml-time-slot">{{ t.label }}</div>
            </div>

            <!-- Celdas por día -->
            <template v-for="(d, di) in dayLabels" :key="'col'+di">
              <div class="ml-day-col">
                <div
                  v-for="(t, si) in timeSlots"
                  :key="'c'+di+'-'+si"
                  class="ml-cell"
                  role="button"
                  tabindex="0"
                  :aria-label="ariaCell(di, si)"
                  @pointerdown.stop.prevent="onPointerDown(di, si, $event)"
                  @pointerenter.stop.prevent="onPointerEnter(di, si, $event)"
                  @pointerup.stop.prevent="onPointerUp(di, si, $event)"
                  @mouseenter="onHoverEnter(di, si, $event)"
                  @mouseleave="onHoverLeave"
                  @mousemove="onHoverMove($event)"
                >
                  <div
                    class="ml-mark"
                    :class="intensityClass(di, si)"
                    :data-count="peopleCount(di, si)"
                    :data-lvl="levelForBadge(di, si)"
                  ></div>
                  <!-- Capa de resaltado por participante -->
                  <div class="ml-ghost" :class="{ 'is-on': isGhost(di, si) }"></div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </section>
    </main>

    <!-- Toast flotante -->
    <div v-if="toast" class="ml-floater">{{ toast }}</div>

    <!-- Tooltip de participantes en la celda -->
    <div
      v-if="tip.show && tip.names.length"
      class="ml-tip"
      :style="{ top: tip.y + 'px', left: tip.x + 'px' }"
    >
      <ul class="ml-tip-list">
        <li v-for="n in tip.names" :key="n">{{ n }}</li>
      </ul>
    </div>

    <!-- Modal de empate (exportar) -->
    <div v-if="tieModalOpen" class="ml-modal">
      <div class="ml-modal-card">
        <div class="ml-modal-title">Hay varias franjas con el mismo número de votos</div>
        <div class="ml-modal-list">
          <button
            v-for="opt in tieOptions"
            :key="opt.key"
            class="ml-modal-item"
            @click="chooseTie(opt)"
          >
            <div class="ml-modal-main">{{ opt.label }}</div>
            <div class="ml-modal-sub">{{ opt.sub }}</div>
          </button>
        </div>
        <div class="ml-modal-actions">
          <button class="ml-btn" @click="closeTie">Cancelar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount, watch } from 'vue'
import '../assets/luxe-blue.css'

/* ==== Google Calendar (OAuth en el navegador) ==== */
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID
if (!GOOGLE_CLIENT_ID) {
  console.warn('[OAuth] Falta VITE_GOOGLE_CLIENT_ID en el entorno')
}
const GOOGLE_API_KEY   = '' // opcional (puedes dejarlo vacío)
const GOOGLE_SCOPES    = 'https://www.googleapis.com/auth/calendar.readonly'
const GOOGLE_DISCOVERY = ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest']

let gapiLoaded = false
let gisLoaded  = false
let tokenClient = null


const visibleStartMin = ref(8*60)   // por defecto 08:00
const visibleEndMin   = ref(19*60)  // por defecto 19:00

function clampMinute(m){
  const x = Math.floor((m||0) % 1440)
  return (x < 0) ? x + 1440 : x
}

/* ===== Estado base ===== */
const projectName = ref('Tu proyecto...')
const projectLocked = ref(false)
const days = ref(7)
const startDate = ref(beginningOfToday())

/* ===== Usuario ===== */
const userName = ref(localStorage.getItem('ml:userName') || '')
const userLocked = ref(false)
watchPersist(userName, 'ml:userName')

/* ===== Intervalo (tamaño de fila) ===== */
const intervals = [
  { id: '60', label: '1 h',    minutes: 60 },
  { id: '30', label: '30 min', minutes: 30 },
  { id: '15', label: '15 min', minutes: 15 },
]
const intervalId = ref('60')
const slotMinutes = computed(() => (
  intervals.find(i => i.id === intervalId.value) || intervals[0]
).minutes)

/* ===== Fecha de inicio ===== */
const startISO = computed({
  get() { return toISODate(startDate.value) },
  set(iso) {
    if (!iso) return
    const d = new Date(iso + 'T00:00:00')
    d.setHours(0,0,0,0)
    startDate.value = d
  }
})

/* ===== Días visibles (con ISO) ===== */
const dayLabels = computed(() => {
  const arr = []
  for (let i = 0; i < days.value; i++) {
    const d = new Date(startDate.value)
    d.setDate(d.getDate() + i)
    const weekday = d.toLocaleDateString(undefined, { weekday: 'short' })
    const month  = d.toLocaleDateString(undefined, { month: 'short' })
    arr.push({
      date: d,
      iso: toISODate(d),
      weekday: capitalize(weekday),
      day: String(d.getDate()).padStart(2, '0'),
      month: capitalize(month),
    })
  }
  return arr
})

/* ===== Slots 24h desde 08:00 → 07:00 ===== */
const timeSlots = computed(() => {
  const out = []
  const step = slotMinutes.value

  const startMin = clampMinute(visibleStartMin.value)
  const endMin   = clampMinute(visibleEndMin.value)

  // Si el rango envuelve (ej. 20:00 → 06:00), lo partimos en dos tramos
  const pushRange = (from, to) => {
    const total = to - from
    for (let m = 0; m < total; m += step) {
      const t = from + m
      const h = Math.floor(t / 60), mm = t % 60
      out.push({ label: `${String(h).padStart(2,'0')}:${String(mm).padStart(2,'0')}`, minute: t })
    }
  }

  if (startMin < endMin) {
    pushRange(startMin, endMin)
  } else if (startMin > endMin) {
    // rango con wrap de medianoche: [start, 1440) y [0, end)
    pushRange(startMin, 1440)
    pushRange(0, endMin)
  } else {
    // mismo minuto → sin filas (o podrías forzar 24h si lo prefieres)
  }

  return out
})


/* ===== Modelo multiusuario ===== */
const BASE = 15
const previousUsers = ref([])           // [{ name, set:Set<string> }]
const previousCounts = ref(new Map())   // Map<"YYYY-MM-DD|minute", count>
const ownSet = ref(new Set())           // tus selecciones

/* ---- utilidades de tiempo ---- */
function quantize(minute) {
  const q = Math.floor(minute / BASE) * BASE
  return ((q % 1440) + 1440) % 1440
}
function sliceIndex(minute) { return Math.floor(quantize(minute) / BASE) } // 0..95
function minuteFromIndex(idx) { return (idx * BASE) % 1440 }

/* ---- keys por celda ---- */
function cellSlices(si) {
  const t0  = timeSlots.value[si]?.minute ?? 0
  const len = slotMinutes.value
  const arr = []
  for (let m = 0; m < len; m += BASE) arr.push(quantize((t0 + m) % 1440))
  return arr
}
function cellKeys(di, si) {
  const iso = dayLabels.value[di]?.iso
  if (!iso) return []
  return cellSlices(si).map(slice => `${iso}|${slice}`)
}

/* ===== Reconstrucción de conteos desde usuarios previos ===== */
function rebuildCountsFromUsers(){
  const map = new Map()
  for (const u of previousUsers.value){
    for (const k of u.set) map.set(k, (map.get(k) || 0) + 1)
  }
  previousCounts.value = map
}

/* ===== Intensidad visual ===== */
function cellCounts(di, si) {
  const keys = cellKeys(di, si)
  if (!keys.length) return { baseUsers: 0, mine: false, totalUsers: 0 }

  let baseUsers = Infinity
  for (const k of keys) {
    const c = previousCounts.value.get(k) || 0
    if (c < baseUsers) baseUsers = c
  }
  if (!Number.isFinite(baseUsers)) baseUsers = 0

  const mine = keys.every(k => ownSet.value.has(k))
  const totalUsers = baseUsers + (mine ? 1 : 0)
  return { baseUsers, mine, totalUsers }
}
function levelFromTotal(total) {
  if (total <= 0) return 0
  if (total === 1) return 1
  if (total === 2) return 2
  if (total === 3) return 3
  return 4
}
function intensityClass(di, si) {
  const { baseUsers, mine, totalUsers } = cellCounts(di, si)
  if (!baseUsers && !mine) return ''
  if (mine && baseUsers > 0) return `is-overlap is-l${levelFromTotal(totalUsers)}`
  if (mine && baseUsers === 0) return `is-me is-l1`
  return `is-prev is-l${levelFromTotal(baseUsers)}`
}

/* ==== Badge helpers ==== */
function peopleCount(di, si) {
  const { baseUsers, mine, totalUsers } = cellCounts(di, si)
  return mine ? totalUsers : baseUsers
}
function levelForBadge(di, si) {
  const { baseUsers, mine, totalUsers } = cellCounts(di, si)
  const n = mine ? totalUsers : baseUsers
  return levelFromTotal(n)
}

/* ===== Resaltado por participante (ghost) ===== */
const hoverUser = ref(null)
function isGhost(di, si){
  const u = hoverUser.value
  if (!u) return false
  const keys = cellKeys(di, si)
  return keys.length && keys.every(k => u.set.has(k))
}
function hoverByName(name){
  const u = previousUsers.value.find(p => p.name === name)
  hoverUser.value = u || null
}

/* ===== Tooltip participantes por celda ===== */
const tip = ref({ show:false, x:0, y:0, names:[] })
function usersForCell(di, si){
  const keys = cellKeys(di, si)
  if (!keys.length) return []
  const names = []
  for (const u of previousUsers.value) {
    if (keys.every(k => u.set.has(k))) names.push(u.name)
  }
  return names
}
function onHoverEnter(di, si, ev){
  if (isDragging.value) return
  const names = usersForCell(di, si)
  if (names.length) {
    tip.value = { show:true, x: ev.clientX + 16, y: ev.clientY + 16, names }
  } else {
    tip.value.show = false
  }
}
function onHoverMove(ev){
  if (!tip.value.show) return
  tip.value.x = ev.clientX + 16
  tip.value.y = ev.clientY + 16
}
function onHoverLeave(){ tip.value.show = false }

/* ===== Interacción selección ===== */
const isDragging = ref(false)
const moved = ref(false)
let dragModeAdd = true
let activePointerId = null
const dragStart = ref(null)
let appliedStart = false

function isMine(di, si) {
  const keys = cellKeys(di, si)
  return keys.length && keys.every(k => ownSet.value.has(k))
}
function commitOwn(mutator) {
  const next = new Set(ownSet.value)
  mutator(next)
  ownSet.value = next
}
function applyAt(di, si, add) {
  const keys = cellKeys(di, si)
  if (add) commitOwn(next => { for (const k of keys) next.add(k) })
  else     commitOwn(next => { for (const k of keys) next.delete(k) })
}
function onPointerDown(di, si, ev) {
  activePointerId = ev.pointerId ?? 'mouse'
  moved.value = false
  dragStart.value = { di, si }
  appliedStart = false
  dragModeAdd = !isMine(di, si)
  isDragging.value = true
  tip.value.show = false
}
function onPointerEnter(di, si, ev) {
  if (!isDragging.value) return
  if (activePointerId != null && ev.pointerId != null && ev.pointerId !== activePointerId) return
  if (!moved.value) {
    moved.value = true
    if (!appliedStart && dragStart.value) {
      const { di: sdi, si: ssi } = dragStart.value
      applyAt(sdi, ssi, dragModeAdd)
      appliedStart = true
    }
  }
  applyAt(di, si, dragModeAdd)
}
function onPointerUp(di, si, ev) {
  if (activePointerId != null && ev.pointerId != null && ev.pointerId !== activePointerId) return
  if (!moved.value) {
    const mine = isMine(di, si)
    applyAt(di, si, !mine)
  }
  isDragging.value = false
  activePointerId = null
  dragStart.value = null
  appliedStart = false
}

/* ===== Limpiar semana actual: solo tu capa ===== */
const hasAnyOwnSelection = computed(() => ownSet.value.size > 0)
const hasOwnSelectionInWeek = computed(() => {
  if (!ownSet.value.size) return false
  const visibles = new Set(dayLabels.value.map(d => d.iso))
  for (const k of ownSet.value) {
    const iso = k.slice(0,10)
    if (visibles.has(iso)) return true
  }
  return false
})
function clearCurrentWeekOwn() {
  const visibles = new Set(dayLabels.value.map(d => d.iso))
  commitOwn(next => {
    for (const k of Array.from(next)) {
      const iso = k.slice(0,10)
      if (visibles.has(iso)) next.delete(k)
    }
  })
}

/* ===== Exportar a calendario ===== */
const exportMenuOpen = ref(false)
const exportWrap = ref(null)
const exportMenu = ref(null)
function toggleExportMenu(){ exportMenuOpen.value = !exportMenuOpen.value }

const tieModalOpen = ref(false)
const tieOptions = ref([])
let chosenSlot = null
let exportTargetPending = null

function topCells() {
  let max = 0
  const out = []
  for (let di = 0; di < dayLabels.value.length; di++) {
    for (let si = 0; si < timeSlots.value.length; si++) {
      const { totalUsers } = cellCounts(di, si)
      if (totalUsers <= 0) continue
      if (totalUsers > max) { max = totalUsers; out.length = 0; }
      if (totalUsers === max) {
        const iso = dayLabels.value[di].iso
        const startMin = timeSlots.value[si].minute
        out.push({
          key: `${iso}|${startMin}`,
          iso, startMin, users: totalUsers,
          label: humanDateTime(iso, startMin),
          sub: `${usersLabel(totalUsers)} • duración ${slotMinutes.value} min`
        })
      }
    }
  }
  return out
}
function ensureChosenSlot() {
  const tops = topCells()
  if (!tops.length) { showToast('No hay franjas seleccionadas'); return null }
  if (tops.length === 1) { chosenSlot = tops[0]; return chosenSlot }
  tieOptions.value = tops
  tieModalOpen.value = true
  return null
}
function chooseTie(opt) { chosenSlot = opt; tieModalOpen.value = false; proceedExport() }
function closeTie(){ tieModalOpen.value = false; }
function exportCalendar(target) {
  chosenSlot = null
  const ok = ensureChosenSlot()
  if (ok) proceedExport(target)
  else exportTargetPending = target
}
function proceedExport(target = exportTargetPending) {
  if (!chosenSlot) return
  const title = projectName.value || 'Evento'
  const start = buildLocalDate(chosenSlot.iso, chosenSlot.startMin)
  const end   = new Date(start.getTime() + slotMinutes.value * 60000)

  if (target === 'google') {
    const url = googleUrl({ title, start, end, tz: 'Europe/Madrid' })
    window.open(url, '_blank', 'noopener')
  } else if (target === 'apple' || target === 'outlook') {
    const ics = buildICS({ title, start, end, tz: 'Europe/Madrid' })
    downloadICS(ics, `${slug(title)}.ics`)
  }
  exportTargetPending = null
}

/* ===== Importar calendario (ICS) ===== */
const importMenuOpen = ref(false)
const importWrap = ref(null)
const importMenu = ref(null)
const icsInput = ref(null)
function toggleImportMenu(){ importMenuOpen.value = !importMenuOpen.value }
function triggerICS(source){
  // Abrimos el selector de archivo .ics
  if (icsInput.value) icsInput.value.click()
  importMenuOpen.value = false
}
async function onICSFile(e){
  const file = e.target.files && e.target.files[0]
  if (!file) return
  try {
    const text = await file.text()
    const events = parseICS(text) // [{start:Date, end:Date}]
    const marked = applyFreeFromEvents(events)
    showToast(`Imported: ${marked} free slots`)
  } catch (err) {
    console.error(err)
    showToast('Couldn not import the .ics file.')
  } finally {
    e.target.value = ''
  }
}

/* Parse ICS básico (sin RRULE avanzado) */
function parseICS(raw){
  // unfold líneas plegadas (RFC5545: comienzan con espacio)
  const text = raw.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '')
  const blocks = text.split(/BEGIN:VEVENT/).slice(1).map(b => 'BEGIN:VEVENT' + b.split(/END:VEVENT/)[0])
  const events = []
  for (const block of blocks){
    const dtStartLine = matchProp(block, 'DTSTART')
    const dtEndLine   = matchProp(block, 'DTEND')
    if (!dtStartLine) continue
    const start = parseICSDate(valueOf(dtStartLine))
    let end = dtEndLine ? parseICSDate(valueOf(dtEndLine)) : null
    // Si es all-day con solo DTSTART (YYYYMMDD), lo tratamos como 00:00 → +1 día 00:00
    if (!end) {
      if (isDateOnly(valueOf(dtStartLine))) {
        end = new Date(start.getFullYear(), start.getMonth(), start.getDate()+1, 0, 0, 0, 0)
      } else {
        // si no hay DTEND, por seguridad añadimos 1h
        end = new Date(start.getTime() + 60*60000)
      }
    }
    // Normalizar: si end <= start, saltar
    if (end <= start) continue
    events.push({ start, end })
  }
  return events
}
function matchProp(block, prop){
  // Devuelve la línea completa prop[;PARAMS]:VALUE (si existe)
  const re = new RegExp(`${prop}(?:;[^:\\r\\n]*)?:(.+)`, 'i')
  const m = block.match(re)
  return m ? m[0] : null
}
function valueOf(line){
  const idx = line.indexOf(':')
  return idx >= 0 ? line.slice(idx+1).trim() : ''
}
function isDateOnly(v){ return /^\d{8}$/.test(v) }
function parseICSDate(v){
  // YYYYMMDD or YYYYMMDDTHHMMSS(Z optional)
  if (/^\d{8}$/.test(v)){
    const y = +v.slice(0,4), m=+v.slice(4,6), d=+v.slice(6,8)
    return new Date(y, m-1, d, 0, 0, 0, 0)
  }
  const y = +v.slice(0,4), m=+v.slice(4,6), d=+v.slice(6,8),
        H = +v.slice(9,11), M=+v.slice(11,13), S=+v.slice(13,15)
  if (v.endsWith('Z')) {
    // UTC → Date local
    return new Date(Date.UTC(y, m-1, d, H, M, S || 0))
  }
  // Naive local (ignoramos TZID si existiera)
  return new Date(y, m-1, d, H, M, S || 0)
}

/* ===== Compartir enlace (v3 usuarios) ===== */
function encodeV3(){
  const users = previousUsers.value.map(u => ({ name: u.name, set: new Set(u.set) }))
  const myName = (userName.value || '').trim() || 'Invitado'
  if (ownSet.value.size){
    let finalName = myName
    const names = new Set(users.map(u => u.name))
    let i = 2
    while (names.has(finalName)) { finalName = `${myName} #${i++}` }
    users.push({ name: finalName, set: new Set(ownSet.value) })
  }
  const userChunks = users.map(u => {
    const byDate = new Map()
    for (const k of u.set) {
      const iso = k.slice(0,10)
      const minute = Number(k.slice(11))
      const idx = sliceIndex(minute)
      if (!byDate.has(iso)) byDate.set(iso, [])
      byDate.get(iso).push(idx)
    }
    const perDates = Array.from(byDate.keys()).sort().map(iso => {
      const idxs = Array.from(new Set(byDate.get(iso))).sort((a,b)=>a-b).map(i => i.toString(36)).join(',')
      return `${iso}:${idxs}`
    }).join('|')
    return `${encodeURIComponent(u.name)}~${perDates}`
  })
  return `3|users=${userChunks.join(';')}`
}
function decodeFromParam(str) {
  if (!str) return
  // v3
  if (str.startsWith('3|')) {
    const m = str.slice(2).match(/users=(.*)$/)
    const arr = []
    if (m && m[1]) {
      const users = m[1].split(';').filter(Boolean)
      for (const u of users) {
        const [encName, rest] = u.split('~')
        if (!encName || !rest) continue
        const name = decodeURIComponent(encName)
        const set = new Set()
        const dates = rest.split('|').filter(Boolean)
        for (const d of dates) {
          const [iso, list] = d.split(':')
          if (!iso || !list) continue
          for (const tok of list.split(',').filter(Boolean)) {
            const idx = parseInt(tok, 36)
            if (!Number.isFinite(idx)) continue
            const minute = minuteFromIndex(idx)
            set.add(`${iso}|${minute}`)
          }
        }
        arr.push({ name, set })
      }
    }
    previousUsers.value = arr
    rebuildCountsFromUsers()
    const firstIso = (() => { for (const u of arr) { for (const k of u.set) return k.slice(0,10) } return null })()
    if (firstIso) { const d = new Date(firstIso + 'T00:00:00'); d.setHours(0,0,0,0); startDate.value = d }
    return
  }

  // v2 (conteos) -> usuario agregado "Participantes"
  if (str.startsWith('2|')) {
    const payload = str.slice(2)
    const set = new Set()
    const entries = payload.split(';').filter(Boolean)
    for (const entry of entries) {
      const [iso, list] = entry.split(':')
      if (!iso || !list) continue
      for (const tok of list.split(',').filter(Boolean)) {
        const [idx36, c36] = tok.split('!')
        const idx = parseInt(idx36, 36)
        const c = c36 ? parseInt(c36, 36) : 1
        for (let i=0; i<c; i++){
          const minute = minuteFromIndex(idx)
          set.add(`${iso}|${minute}`)
        }
      }
    }
    previousUsers.value = [{ name: 'Participantes', set }]
    rebuildCountsFromUsers()
    const firstIso = payload.split(';')[0]?.split(':')[0]
    if (firstIso) { const d = new Date(firstIso + 'T00:00:00'); d.setHours(0,0,0,0); startDate.value = d }
    return
  }

  // v1
  if (str.startsWith('1|')) {
    const payload = str.slice(2)
    const set = new Set()
    const entries = payload.split(';').filter(Boolean)
    for (const entry of entries) {
      const [iso, list] = entry.split(':')
      if (!iso || !list) continue
      for (const tok of list.split(',').filter(Boolean)) {
        const idx = parseInt(tok, 36)
        if (!Number.isFinite(idx)) continue
        const minute = minuteFromIndex(idx)
        set.add(`${iso}|${minute}`)
      }
    }
    previousUsers.value = [{ name: 'Participante', set }]
    rebuildCountsFromUsers()
    const firstIso = payload.split(';')[0]?.split(':')[0]
    if (firstIso) { const d = new Date(firstIso + 'T00:00:00'); d.setHours(0,0,0,0); startDate.value = d }
  }
}

/* Compartir: copiar URL con v3 + nombre proyecto */
const toast = ref('')
async function shareAvailability() {
  const sel = encodeV3()
  const url = new URL(window.location.href)
  url.searchParams.set('sel', sel)
  const pname = (projectName.value || '').trim()
  if (pname) url.searchParams.set('p', encodeURIComponent(pname))
  try {
    await navigator.clipboard.writeText(url.toString())
    showToast('Link copiado al portapapeles')
  } catch {
    const ta = document.createElement('textarea')
    ta.value = url.toString()
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    showToast('Link copiado al portapapeles')
  }
}
function showToast(msg) { toast.value = msg; setTimeout(() => { toast.value = '' }, 2200) }

/* Montaje */
onMounted(() => {
  document.addEventListener('click', handleGlobalClick, true)

  const params = new URLSearchParams(window.location.search)

  // Selecciones previas (sel) y participantes (ya lo tienes)
  const sel = params.get('sel')
  if (sel) decodeFromParam(sel)

  // Nombre de proyecto (p)
  const p = params.get('p')
  if (p) { try { projectName.value = decodeURIComponent(p) } catch {}; projectLocked.value = true }

  // No compartir el nombre en enlaces: si viene con "sel", limpia el campo de nombre
if (params.get('sel')) {
  userLocked.value = false
  userName.value = ''
}


  // Inicio de semana (start: YYYY-MM-DD)
  const s = params.get('start')
  if (s) {
    const d = new Date(s + 'T00:00:00'); d.setHours(0,0,0,0)
    if (!isNaN(d)) startDate.value = d
  }

  // Rango horario (hstart/hend en minutos desde 00:00)
  const hs = Number(params.get('hstart'))
  const he = Number(params.get('hend'))
  if (Number.isFinite(hs)) visibleStartMin.value = clampMinute(hs)
  if (Number.isFinite(he)) visibleEndMin.value   = clampMinute(he)
})


/* Cierre popovers al click fuera */
function handleGlobalClick(e){
  const t = e.target
  if (exportMenuOpen.value && !isInside(t, exportWrap.value)) exportMenuOpen.value = false
  if (importMenuOpen.value && !isInside(t, importWrap.value)) importMenuOpen.value = false
  if (participantsOpen.value && !isInside(t, partsWrap.value)) {
    participantsOpen.value = false
    hoverUser.value = null
  }
}
function isInside(node, root){
  return root && (root === node || root.contains(node))
}

/* ===== Accesibilidad ===== */
function ariaCell(di, si) {
  const day = dayLabels.value[di]
  const ts  = timeSlots.value[si]
  const { baseUsers, mine, totalUsers } = cellCounts(di, si)
  let state
  if (mine && baseUsers > 0) state = `seleccionada por ${totalUsers} personas (incluyéndote)`
  else if (mine)            state = `seleccionada por ti`
  else if (baseUsers > 0)   state = `seleccionada por ${baseUsers} persona${baseUsers>1?'s':''}`
  else                      state = `no seleccionada`
  return `${day.weekday} ${day.day} ${day.month}, ${ts.label}. ${state}.`
}

/* ===== Export utils ===== */
function pad(n){ return String(n).padStart(2,'0') }
function fmtLocalYYYYMMDDTHHMMSS(d){
  return `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`
}
function googleUrl({ title, start, end, tz }){
  const base = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
  const text = encodeURIComponent(title)
  const dates = `${fmtLocalYYYYMMDDTHHMMSS(start)}/${fmtLocalYYYYMMDDTHHMMSS(end)}`
  const ctz = encodeURIComponent(tz || 'UTC')
  return `${base}&text=${text}&dates=${dates}&ctz=${ctz}`
}
function buildICS({ title, start, end }){
  const dt = (d) => {
    const y = d.getUTCFullYear(), m=pad(d.getUTCMonth()+1), day=pad(d.getUTCDate()),
          h=pad(d.getUTCHours()), min=pad(d.getUTCMinutes())
    return `${y}${m}${day}T${h}${min}00Z`
  }
  const uid = `meetluxe-${Date.now()}@local`
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MeetLuxe//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dt(new Date())}`,
    `DTSTART:${dt(new Date(start.getTime()))}`,
    `DTEND:${dt(new Date(end.getTime()))}`,
    `SUMMARY:${escapeICS(projectName.value || 'Evento')}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ]
  return lines.join('\r\n')
}
function downloadICS(content, filename){
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename || 'evento.ics'
  document.body.appendChild(a); a.click(); document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
function escapeICS(s){ return String(s).replace(/([,;])/g,'\\$1').replace(/\n/g,'\\n') }
function slug(s){ return s.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9\-]/g,'').slice(0,60) }
function buildLocalDate(iso, startMin){
  const [y,m,d] = iso.split('-').map(Number)
  const h  = Math.floor(startMin / 60)
  const mm = startMin % 60
  return new Date(y, (m-1), d, h, mm, 0, 0)
}
function humanDateTime(iso, startMin){
  const dt = buildLocalDate(iso, startMin)
  const end = new Date(dt.getTime() + slotMinutes.value*60000)
  const fmt = new Intl.DateTimeFormat(undefined, { weekday:'short', day:'2-digit', month:'short' })
  const time = `${pad(dt.getHours())}:${pad(dt.getMinutes())}–${pad(end.getHours())}:${pad(end.getMinutes())}`
  return `${capitalize(fmt.format(dt))} ${time}`
}
function usersLabel(n){ return `${n} voto${n>1?'s':''}` }

/* ===== Participantes dropdown ===== */
const participantsOpen = ref(false)
const partsWrap = ref(null)
const partsMenu = ref(null)
function toggleParticipants(){
  participantsOpen.value = !participantsOpen.value
  if (!participantsOpen.value) hoverUser.value = null
}
const participantNames = computed(() => previousUsers.value.map(u => u.name))

/* Utils varios */
function capitalize(s){ s=String(s||''); return s.slice(0,1).toUpperCase()+s.slice(1) }
function beginningOfToday(){ const d=new Date(); d.setHours(0,0,0,0); return d }
function toISODate(d){ const y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,'0'), day=String(d.getDate()).padStart(2,'0'); return `${y}-${m}-${day}` }

/* Persistencia pequeña */
function watchPersist(refVar, key){
  watch(refVar, (v) => {
    try { localStorage.setItem(key, v ?? '') } catch {}
  })
}

/* Cosas para importar el calendario de google*/
/* === Cargar SDKs de Google en caliente === */
function injectScript(src){ return new Promise((res, rej) => {
  const s = document.createElement('script')
  s.src = src; s.async = true; s.onload = res; s.onerror = rej
  document.head.appendChild(s)
})}

async function ensureGoogleSDKs(){
  if (!gapiLoaded) {
    await injectScript('https://apis.google.com/js/api.js')
    await new Promise(r => window.gapi.load('client', r))
    gapiLoaded = true
  }
  if (!gisLoaded) {
    await injectScript('https://accounts.google.com/gsi/client')
    gisLoaded = true
  }
}

async function ensureGapiClient(){
  if (!window.gapi) throw new Error('gapi no cargado')
  if (!window.gapi.client?.calendar) {
    await window.gapi.client.init({
      apiKey: GOOGLE_API_KEY || undefined,
      discoveryDocs: GOOGLE_DISCOVERY,
    })
  }
}

/* === Obtener token de acceso (solicita consentimiento si hace falta) === */
function ensureGoogleToken(){
  return new Promise((resolve) => {
    if (!tokenClient) {
      tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: GOOGLE_SCOPES,
        prompt: '', // intenta silencioso primero
        callback: (resp) => resolve(resp?.access_token || null),
      })
    }
    tokenClient.callback = (resp) => {
      if (resp && resp.access_token) resolve(resp.access_token)
      else {
        tokenClient.prompt = 'consent'
        tokenClient.requestAccessToken()
      }
    }
    tokenClient.requestAccessToken()
  })
}

/* === Leer eventos del calendario "primary" en el rango de semana visible === */
async function fetchGoogleEvents(timeMinDate, timeMaxDate){
  const resp = await window.gapi.client.calendar.events.list({
    calendarId: 'primary',
    timeMin: timeMinDate.toISOString(),
    timeMax: timeMaxDate.toISOString(),
    singleEvents: true,
    orderBy: 'startTime',
    showDeleted: false,
    maxResults: 2500
  })
  const items = resp.result.items || []
  const out = []
  for (const ev of items){
    if (ev.status === 'cancelled') continue
    const s = ev.start, e = ev.end
    let ds, de
    if (s?.dateTime){
      ds = new Date(s.dateTime)
      de = new Date(e?.dateTime || ds.getTime() + 60*60000)
    } else if (s?.date){ // evento de día completo
      ds = new Date(s.date + 'T00:00:00')
      de = new Date((e?.date || s.date) + 'T00:00:00') // end exclusivo
    } else continue
    if (de > ds) out.push({ start: ds, end: de })
  }
  return out
}

/* === Marcar como libres las celdas NO ocupadas por eventos === */
function applyFreeFromEvents(events){
  const BASE = 15 // ya lo usas globalmente; si lo tienes arriba, reutiliza ese
  const busy = new Set()

  // marca como "ocupados" los slices de 15 min que caen dentro de eventos
  for (const ev of events){
    let t = quantizeDateToBase(ev.start).getTime()
    const endMs = ev.end.getTime()
    while (t < endMs){
      const d = new Date(t)
      const iso = toISODate(d)
      const minute = d.getHours()*60 + d.getMinutes()
      const key = `${iso}|${quantize(minute)}`
      busy.add(key)
      t += BASE * 60000
    }
  }

  // limpia tu selección en la semana visible y marca libres
  clearCurrentWeekOwn()
  let marked = 0
  for (let di=0; di<dayLabels.value.length; di++){
    for (let si=0; si<timeSlots.value.length; si++){
      const keys = cellKeys(di, si)
      if (keys.length && keys.every(k => !busy.has(k))){
        commitOwn(next => { for (const k of keys) next.add(k) })
        marked++
      }
    }
  }
  return marked
}

/* Helpers de cuantización por fecha (si no los tienes ya definidos) */
function quantizeDateToBase(d){
  const mins = Math.floor(d.getTime() / 60000)
  const qmins = Math.floor(mins / BASE) * BASE
  return new Date(qmins * 60000)
}

async function importFromGoogle(){
  try{
    await ensureGoogleSDKs()
    await ensureGapiClient()
    const token = await ensureGoogleToken()
    if (!token) throw new Error('No token')

    importMenuOpen.value = false

    // Ventana: semana visible
    const start = new Date(startDate.value)
    const end   = new Date(startDate.value); end.setDate(end.getDate() + days.value)

    const events = await fetchGoogleEvents(start, end)
    const marked = applyFreeFromEvents(events)
    showToast(`Imported from Google: ${marked} free slots`)
  } catch (e){
    console.error(e)
    showToast('Could not connect to Google Calendar')
  }
}

</script>
