<template>
  <div class="tc-wrap" ref="wrap">
    <input
      ref="input"
      class="ml-input tc-input"
      :placeholder="placeholder"
      :value="val"
      @input="onInput"
      @blur="onBlur"
      @keydown="keydown"
    />
    <button class="tc-btn" type="button" @click="toggle" aria-label="Abrir lista de horas">
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
    <div v-if="open" class="tc-menu">
      <button v-for="h in hours" :key="h" class="tc-item" @click="pick(h)">{{ h }}</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const val = ref(props.modelValue || '')
const open = ref(false)
const wrap = ref(null)
const input = ref(null)

const hours = computed(() => {
  const out = []
  for (let h=0; h<24; h++) out.push(`${String(h).padStart(2,'0')}:00`)
  return out
})

function pick(hhmm){
  val.value = hhmm
  emit('update:modelValue', hhmm)
  open.value = false
  input.value?.focus()
}
function onInput(e){
  val.value = e.target.value
  emit('update:modelValue', e.target.value)
}
function onBlur(){
  const n = normalizeTime(val.value)
  val.value = n
  emit('update:modelValue', n)
}
function toggle(){ open.value = !open.value }
function keydown(e){
  if (e.key === 'ArrowDown') { e.preventDefault(); open.value = true }
  if (e.key === 'Escape')    { open.value = false }
  if (e.key === 'Enter')     { onBlur(); open.value = false }
}

// cerrar al hacer click fuera
function handleDocClick(ev){
  if (!wrap.value) return
  if (wrap.value === ev.target || wrap.value.contains(ev.target)) return
  open.value = false
}
onMounted(() => document.addEventListener('click', handleDocClick, true))
onBeforeUnmount(() => document.removeEventListener('click', handleDocClick, true))

watch(() => props.modelValue, (nv) => {
  if (nv !== val.value) val.value = nv || ''
})

// helpers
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
</script>

<style scoped>
.tc-wrap{ position: relative; display:flex; align-items:center; }
.tc-input{ padding-right:36px; min-width:140px; }
.tc-btn{
  position:absolute; right:6px; height:28px; width:28px; display:grid; place-items:center;
  border-radius:8px; border:1px solid rgba(255,255,255,.1);
  background: rgba(255,255,255,.04); color:#fff; cursor:pointer;
  transition: transform .12s ease, background .2s ease, border-color .2s ease;
}
.tc-btn:hover{ background: rgba(255,255,255,.08); border-color: rgba(255,255,255,.2); transform: translateY(-1px); }
.tc-menu{
  position:absolute; top:calc(100% + 6px); left:0; width:180px; max-height:240px; overflow:auto;
  background: rgba(10,16,28,.96); backdrop-filter: blur(6px);
  border:1px solid rgba(255,255,255,.12); box-shadow: 0 10px 30px rgba(0,0,0,.35);
  border-radius:14px; padding:6px; z-index:30;
}
.tc-item{
  width:100%; text-align:left; padding:8px 10px; border-radius:10px; border:1px solid transparent;
  background:transparent; color:#fff; cursor:pointer; font-size:14px;
}
.tc-item:hover{ background: rgba(255,255,255,.06); border-color: rgba(255,255,255,.12); }
</style>
