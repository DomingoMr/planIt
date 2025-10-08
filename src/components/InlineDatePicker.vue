<template>
  <div class="idp">
    <div class="idp-head">
      <button class="idp-nav" @click="prevMonth" aria-label="Previous month">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="idp-title">{{ monthLabel }}</div>
      <button class="idp-nav" @click="nextMonth" aria-label="Next month">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    </div>

    <div class="idp-grid idp-weekdays">
      <div v-for="w in weekdays" :key="w" class="idp-w">{{ w }}</div>
    </div>

    <div class="idp-grid idp-days">
      <div
        v-for="cell in cells"
        :key="cell.key"
        class="idp-d"
        :class="{
          'is-out': cell.outside,
          'is-today': cell.isToday,
          'is-selected': cell.iso === modelValue
        }"
        role="button"
        tabindex="0"
        @click="pick(cell.iso)"
        @keydown.enter.prevent="pick(cell.iso)"
        @keydown.space.prevent="pick(cell.iso)"
        :aria-label="ariaForCell(cell)"
      >
        {{ cell.day }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },     // ISO YYYY-MM-DD
  locale: { type: String, default: 'en-US' },
  weekStart: { type: Number, default: 1 }        // 1 = Monday, 0 = Sunday
})
const emit = defineEmits(['update:modelValue'])

function toISO(d){
  const y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,'0'), day=String(d.getDate()).padStart(2,'0')
  return `${y}-${m}-${day}`
}

const today = toISO(new Date())
const viewYear  = ref( new Date().getFullYear() )
const viewMonth = ref( new Date().getMonth() ) // 0..11

// sincroniza vista con valor entrante
watch(() => props.modelValue, (nv) => {
  if (!nv) return
  const d = new Date(nv + 'T00:00:00')
  if (!isNaN(d)) { viewYear.value = d.getFullYear(); viewMonth.value = d.getMonth() }
}, { immediate: true })

function daysInMonth(y, m){ return new Date(y, m+1, 0).getDate() }
function dow(y, m, d){ return new Date(y, m, d).getDay() } // 0 Sun .. 6 Sat

const monthLabel = computed(() => {
  const d = new Date(viewYear.value, viewMonth.value, 1)
  return d.toLocaleDateString(props.locale, { month: 'long', year: 'numeric' })
})

const weekdays = computed(() => {
  // nombres cortos empezando por weekStart
  const base = []
  const ref = new Date(2024, 0, 7) // domingo 7-Ene-2024
  for (let i=0;i<7;i++){
    const dd = new Date(ref.getTime() + i*86400000)
    base.push(dd.toLocaleDateString(props.locale, { weekday: 'short' }))
  }
  const start = props.weekStart % 7
  return base.slice(start).concat(base.slice(0, start))
})

const cells = computed(() => {
  const y = viewYear.value, m = viewMonth.value
  const firstDow = dow(y, m, 1) // 0..6
  const shift = (firstDow - props.weekStart + 7) % 7
  const total = 42 // 6 semanas * 7 días (rejilla estable)
  const daysPrev = shift
  const dim = daysInMonth(y, m)
  const dimPrev = daysInMonth(y, (m+11)%12 === 11 ? y-1 : y, (m+11)%12)

  const arr = []
  // días del mes anterior
  for (let i=daysPrev; i>0; i--){
    const d = dimPrev - i + 1
    const date = new Date(y, m-1, d)
    arr.push(makeCell(date, true))
  }
  // días del mes actual
  for (let d=1; d<=dim; d++){
    const date = new Date(y, m, d)
    arr.push(makeCell(date, false))
  }
  // siguientes hasta completar 42
  while (arr.length < total){
    const idx = arr.length - (daysPrev + dim) + 1
    const date = new Date(y, m+1, idx)
    arr.push(makeCell(date, true))
  }
  return arr
})

function makeCell(date, outside){
  const iso = toISO(date)
  return {
    key: iso,
    iso,
    day: date.getDate(),
    isToday: iso === today,
    outside
  }
}

function prevMonth(){
  const m = viewMonth.value - 1
  if (m < 0) { viewMonth.value = 11; viewYear.value -= 1 } else viewMonth.value = m
}
function nextMonth(){
  const m = viewMonth.value + 1
  if (m > 11) { viewMonth.value = 0; viewYear.value += 1 } else viewMonth.value = m
}
function pick(iso){ emit('update:modelValue', iso) }

function ariaForCell(c){
  const d = new Date(c.iso + 'T00:00:00')
  const label = d.toLocaleDateString(props.locale, { weekday:'long', day:'numeric', month:'long', year:'numeric' })
  return `${label}${c.iso===props.modelValue?' selected':''}`
}
</script>

<style scoped>
.idp{
  background: rgba(10,16,28,.6);
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 16px;
  padding: 12px;
}
.idp-head{
  display:flex; align-items:center; justify-content:space-between;
  margin-bottom:8px;
}
.idp-title{ font-weight:700; letter-spacing:.2px; }
.idp-nav{
  display:grid; place-items:center;
  width:32px; height:32px; border-radius:10px;
  background: rgba(255,255,255,.04);
  border:1px solid rgba(255,255,255,.12);
  color:#fff; cursor:pointer;
}
.idp-nav:hover{ background: rgba(255,255,255,.08); }

.idp-grid{
  display:grid; grid-template-columns: repeat(7, 1fr); gap:6px;
}
.idp-weekdays .idp-w{
  text-align:center; opacity:.75; font-weight:700; font-size:12px;
  padding:4px 0;
}
.idp-days .idp-d{
  text-align:center; padding:10px 0;
  border-radius:10px; cursor:pointer;
  border:1px solid transparent;
  background: rgba(255,255,255,.03);
  transition: background .15s ease, border-color .15s ease, transform .08s ease;
}
.idp-days .idp-d:hover{
  background: rgba(255,255,255,.08);
  border-color: rgba(255,255,255,.12);
  transform: translateY(-1px);
}
.idp-days .idp-d.is-out{ opacity:.45 }
.idp-days .idp-d.is-today{ outline: 1px dashed rgba(255,255,255,.35); outline-offset: 2px; }
.idp-days .idp-d.is-selected{
  background: linear-gradient(180deg, rgba(60,140,255,.22), rgba(60,140,255,.10));
  border-color: rgba(102,170,255,.6);
  box-shadow: 0 6px 20px rgba(60,140,255,.25) inset, 0 2px 12px rgba(60,140,255,.18);
}
</style>
