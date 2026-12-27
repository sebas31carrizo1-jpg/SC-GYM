import { useEffect, useMemo, useState } from 'react'
import { Activity, BarChart3, CalendarDays, ChevronRight, CircleUserRound, Dumbbell, Flame, History, Plus, Scale, Target, Timer, TrendingDown, Upload, Weight, X, ArrowLeft, Search, Save, Check, ExternalLink, Trash2 } from 'lucide-react'

type Tab = 'Inicio' | 'Rutinas' | 'Progreso' | 'Historial' | 'Perfil'
type Log = { date: string; weight: number; waist: number; abdomen: number; chest: number; neck: number; arm: number; thigh: number }
type SetEntry = { reps: string; weight: string; done: boolean };
type Exercise = { name: string; sets: number; reps: string; rest: number; focus: string; circuit?: string; entries?: SetEntry[]; imageUrl?: string; description?: string; sourceUrl?: string }
type RoutineWeek={id:string;title:string}; type RoutineMonth={id:string;title:string;weeks:RoutineWeek[]}; type WorkoutDay={title:string;subtitle:string;level:string;date?:string;monthId?:string;weekId?:string;exercises:Exercise[]}

const initialDays: WorkoutDay[] = [
  { title: 'Día 1', subtitle: 'Full body · Fuerza', level: 'INTENSIDAD MEDIA', exercises: [
    { name: 'Sentadilla goblet', sets: 3, reps: '12', rest: 60, focus: 'Piernas' },
    { name: 'Press de pecho con mancuernas', sets: 3, reps: '10', rest: 60, focus: 'Pecho' },
    { name: 'Remo con mancuerna', sets: 3, reps: '12', rest: 60, focus: 'Espalda' },
    { name: 'Peso muerto rumano', sets: 3, reps: '10', rest: 75, focus: 'Cadena posterior' },
    { name: 'Plancha', sets: 3, reps: '30 seg', rest: 45, focus: 'Core' },
  ]},
  { title: 'Día 2', subtitle: 'Funcional · Resistencia', level: 'INTENSIDAD ALTA', exercises: [
    { name: 'Thruster con mancuernas', sets: 3, reps: '12', rest: 60, focus: 'Full body' },
    { name: 'Peso muerto con barra', sets: 3, reps: '10', rest: 75, focus: 'Piernas y espalda' },
    { name: 'Press militar', sets: 3, reps: '10', rest: 60, focus: 'Hombros' },
    { name: 'Remo renegado', sets: 3, reps: '8 por lado', rest: 60, focus: 'Core y espalda' },
  ]},
  { title: 'Día 3', subtitle: 'Recuperación activa', level: 'BAJA INTENSIDAD', exercises: [
    { name: 'Caminata en cinta', sets: 1, reps: '20 min', rest: 0, focus: 'Cardio' },
    { name: 'Movilidad de cadera y hombros', sets: 2, reps: '8 min', rest: 30, focus: 'Movilidad' },
    { name: 'Dead bug', sets: 3, reps: '10 por lado', rest: 40, focus: 'Core' },
  ]},
  { title: 'Día 4', subtitle: 'Full body · Potencia', level: 'INTENSIDAD MEDIA', exercises: [
    { name: 'Peso muerto con kettlebell', sets: 3, reps: '12', rest: 60, focus: 'Piernas' },
    { name: 'Push press con barra', sets: 3, reps: '8', rest: 75, focus: 'Hombros' },
    { name: 'Jalón al pecho', sets: 3, reps: '12', rest: 60, focus: 'Espalda' },
    { name: 'Press de piso con mancuernas', sets: 3, reps: '12', rest: 60, focus: 'Pecho' },
    { name: 'Russian twist con disco', sets: 3, reps: '16', rest: 45, focus: 'Core' },
  ]},
  { title: 'Día 5', subtitle: 'Cross training · Circuito', level: 'INTENSIDAD ALTA', exercises: [
    { name: 'Swing con mancuerna', sets: 3, reps: '15', rest: 45, focus: 'Full body' },
    { name: 'Zancada atrás con mancuernas', sets: 3, reps: '10 por lado', rest: 60, focus: 'Piernas' },
    { name: 'Flexiones', sets: 3, reps: '10', rest: 45, focus: 'Pecho y brazos' },
    { name: 'Cargada colgante con mancuerna', sets: 3, reps: '8 por lado', rest: 60, focus: 'Potencia' },
  ]},
  { title: 'Día 6', subtitle: 'Full body · Volumen', level: 'INTENSIDAD MEDIA', exercises: [
    { name: 'Sentadilla con barra', sets: 3, reps: '10', rest: 75, focus: 'Piernas' },
    { name: 'Remo con barra', sets: 3, reps: '10', rest: 60, focus: 'Espalda' },
    { name: 'Press inclinado con mancuernas', sets: 3, reps: '10', rest: 60, focus: 'Pecho' },
    { name: 'Elevaciones laterales', sets: 3, reps: '12', rest: 45, focus: 'Hombros' },
    { name: 'Crunch con disco', sets: 3, reps: '15', rest: 45, focus: 'Core' },
  ]},
  { title: 'Día 7', subtitle: 'Descanso y movilidad', level: 'RECUPERACIÓN', exercises: [
    { name: 'Bicicleta suave o caminata', sets: 1, reps: '20 min', rest: 0, focus: 'Recuperación' },
    { name: 'Estiramientos generales', sets: 1, reps: '10 min', rest: 0, focus: 'Movilidad' },
  ]},
]

const initialLog: Log[] = [{ date: '2026-11-15', weight: 85, waist: 90, abdomen: 95, chest: 97, neck: 37, arm: 34, thigh: 65 }]
const read = <T,>(key: string, fallback: T): T => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback } catch { return fallback } }

export default function App() {
  const [tab, setTab] = useState<Tab>('Inicio')
  const [days, setDays] = useState<WorkoutDay[]>(() => { const saved=read<WorkoutDay[]>('scgym-days',initialDays);const valid=Array.isArray(saved)&&saved.every(d=>d&&Array.isArray(d.exercises))?saved:initialDays;return valid.map((d,i)=>({...d,monthId:d.monthId||'month-1',weekId:d.weekId||(i<5?'month-1-week-1':'month-1-week-2')})) })
  const [months,setMonths]=useState<RoutineMonth[]>(()=>read<RoutineMonth[]>('scgym-months',[{id:'month-1',title:'Mes 1 · Diciembre',weeks:[{id:'month-1-week-1',title:'Semana 1'},{id:'month-1-week-2',title:'Semana 2'},{id:'month-1-week-3',title:'Semana 3'},{id:'month-1-week-4',title:'Semana 4'}]},{id:'month-2',title:'Mes 2 · Enero',weeks:[{id:'month-2-week-1',title:'Semana 1'},{id:'month-2-week-2',title:'Semana 2'},{id:'month-2-week-3',title:'Semana 3'},{id:'month-2-week-4',title:'Semana 4'}]}]))
  const [routineLevel,setRoutineLevel]=useState<'months'|'weeks'|'days'>('months')
  const [selectedMonthId,setSelectedMonthId]=useState('month-1')
  const [selectedWeekId,setSelectedWeekId]=useState('month-1-week-1')
  const [monthModal,setMonthModal]=useState(false)
  const [weekModal,setWeekModal]=useState(false)
  const [monthTitle,setMonthTitle]=useState('')
  const [weekTitle,setWeekTitle]=useState('')
  const [logs, setLogs] = useState<Log[]>(() => { const saved = read<Log[]>('scgym-logs', initialLog); return Array.isArray(saved) && saved.length && saved.every(l => l && Number.isFinite(Number(l.weight))) ? saved : initialLog })
  const [selectedDay, setSelectedDay] = useState(0)
  const [selectedExercise, setSelectedExercise] = useState<number | null>(null)
  const [exerciseLookup, setExerciseLookup] = useState<{image?:string; description?:string; source?:string; loading:boolean}>({loading:false})
  const [modal, setModal] = useState(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [goalModal, setGoalModal] = useState(false)
  const [goalWeight, setGoalWeight] = useState('')
  const [goalDate, setGoalDate] = useState('')
  const [shortGoal, setShortGoal] = useState<{weight:number; date:string} | null>(() => read('scgym-short-goal', null))
  const [measurementDate, setMeasurementDate] = useState(new Date().toISOString().slice(0,10))
  const [weight, setWeight] = useState('')
  const [waist, setWaist] = useState('')
  const [abdomen, setAbdomen] = useState('')
  const [chest, setChest] = useState('')
  const [neck, setNeck] = useState('')
  const [arm, setArm] = useState('')
  const [thigh, setThigh] = useState('')
  const [done, setDone] = useState<string[]>(() => read('scgym-done', []))
  const [csvMessage, setCsvMessage] = useState('')
  const [dayModal,setDayModal] = useState(false)
  const [dayToDelete,setDayToDelete] = useState<number|null>(null)
  const [dayTitle,setDayTitle] = useState('')
  const [daySubtitle,setDaySubtitle] = useState('')
  const [dayDate,setDayDate] = useState(new Date().toISOString().slice(0,10))
  const [exerciseModal,setExerciseModal] = useState(false)
  const [manualExercise,setManualExercise] = useState({name:'',focus:'General',sets:'3',reps:'10',rest:'60'})
  const latest = logs[logs.length - 1] ?? initialLog[0]
  const startWeight = logs[0]?.weight ?? 85
  const delta = latest.weight - startWeight
  const bmiValue = latest.weight / (1.68 * 1.68)
  const bmi = bmiValue.toFixed(1)
  const selectedGoalDays = goalDate ? Math.max(1, Math.ceil((new Date(goalDate+'T12:00:00').getTime()-Date.now())/86400000)) : 30
  const suggestedTarget = Math.max(40, latest.weight - latest.weight * 0.005 * selectedGoalDays / 7)
  const progress = Math.min(100, Math.max(0, ((85 - latest.weight) / 10) * 100))
  const saveLogs = (next: Log[]) => { setLogs(next); localStorage.setItem('scgym-logs', JSON.stringify(next)) }
  const saveDays = (next: WorkoutDay[]) => { setDays(next); localStorage.setItem('scgym-days', JSON.stringify(next)) }
  const saveMonths=(next:RoutineMonth[])=>{setMonths(next);localStorage.setItem('scgym-months',JSON.stringify(next))}
  const currentMonth=months.find(m=>m.id===selectedMonthId)||months[0]
  const currentWeek=currentMonth?.weeks.find(w=>w.id===selectedWeekId)||currentMonth?.weeks[0]
  const visibleDayIndexes=days.map((d,i)=>({d,i})).filter(x=>x.d.monthId===currentMonth?.id&&x.d.weekId===currentWeek?.id)
  const completedCount = done.length
  const dayGroups = Array.from({length:Math.ceil(days.length/7)},(_,groupIndex)=>({title:groupIndex===0?'Días 1–7':`Días ${groupIndex*7+1}–${Math.min(days.length,groupIndex*7+7)}`,items:days.slice(groupIndex*7,groupIndex*7+7)}))
  const workoutProgress = days.map((day,index)=>{
    const totalSets=day.exercises.reduce((sum,exercise)=>sum+Math.max(1,exercise.sets||1),0);
    const completedSets=day.exercises.reduce((sum,exercise)=>sum+(exercise.entries||[]).filter(entry=>entry.done).length,0);
    const percent=done.includes(day.title)?100:totalSets?Math.round(completedSets/totalSets*100):0;
    return {title:day.title,subtitle:day.subtitle,done:percent===100,percent,index:index+1,totalSets,completedSets};
  });
  const weeklyProgress = dayGroups.map(group=>{
    const items=workoutProgress.slice(group.items.length?days.indexOf(group.items[0]):0,group.items.length?days.indexOf(group.items[0])+group.items.length:0);
    const totalSets=items.reduce((sum,item)=>sum+item.totalSets,0);
    const completedSets=items.reduce((sum,item)=>sum+(item.done?item.totalSets:item.completedSets),0);
    return {title:group.title,total:items.length,completed:items.filter(item=>item.percent===100).length,percent:totalSets?Math.round(completedSets/totalSets*100):0};
  });
  const groupedExercises = (items:Exercise[]) => items.reduce<{label:string;items:Exercise[]}[]>((groups,exercise)=>{
    const label=(exercise.circuit||'Circuito 1 · General').trim()||'Circuito 1 · General';
    const last=groups[groups.length-1];
    if(last && last.label.toLowerCase()===label.toLowerCase()) last.items.push(exercise);
    else groups.push({label,items:[exercise]});
    return groups;
  },[]);
  const toggleDayDone = (title:string) => { const next = done.includes(title) ? done.filter(x=>x!==title) : [...done,title]; setDone(next); localStorage.setItem('scgym-done',JSON.stringify(next)) }
  const deleteMeasurement = (index:number) => { if (!window.confirm('¿Querés borrar esta medición? Esta acción no se puede deshacer.')) return; const next=logs.filter((_,i)=>i!==index); saveLogs(next) }
  const current = days[selectedDay] ?? days[0] ?? initialDays[0]
  const activeExercise = selectedExercise === null ? null : current?.exercises[selectedExercise] ?? null

  useEffect(() => {
    if (!activeExercise) { setExerciseLookup({loading:false}); return }
    const controller = new AbortController()
    const query = activeExercise.name.trim()
    if (!query) return
    setExerciseLookup({loading:true})
    const timer = window.setTimeout(async () => {
      try {
        // Buscar por nombre en la API pública de wger, sin depender del endpoint antiguo /exercise/search.
        const normalize = (value:string) => value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\\s+/g,' ').trim()
        const wanted = normalize(query)
        const aliases:Record<string,string[]> = {
          'caminata del granjero con mancuernas':['farmers walk','farmer walk','dumbbell farmers walk'],
          'sentadilla goblet':['goblet squat'],
          'press de pecho con mancuernas':['dumbbell bench press','dumbbell chest press'],
          'remo con mancuerna':['one arm dumbbell row','dumbbell row'],
          'peso muerto rumano':['romanian deadlift'],
          'plancha':['plank'],
          'press militar':['military press','shoulder press'],
          'thruster con mancuernas':['dumbbell thruster']
        }
        const terms=[query,...(aliases[wanted]||[])]
        let records:any[]=[]
        for(const term of terms){
          const params=new URLSearchParams({name__search:term,limit:'30',format:'json'})
          const response=await fetch('https://wger.de/api/v2/exerciseinfo/?'+params.toString(),{signal:controller.signal,headers:{Accept:'application/json'}})
          if(!response.ok) continue
          const payload=await response.json()
          records=payload.results||[]
          if(records.length) break
        }
        const scored=records.map((item:any)=>{
          const translations=Array.isArray(item.translations)?item.translations:[]
          const names=translations.map((t:any)=>normalize(String(t.name||''))).filter(Boolean)
          const best=Math.max(0,...names.map((name:string)=>wanted===name?100:name.includes(wanted)||wanted.includes(name)?65:0))
          return {item,score:best}
        }).sort((a:any,b:any)=>b.score-a.score)
        const match=scored[0]?.item
        const image=match?.images?.find((img:any)=>img.is_main)?.image||match?.images?.[0]?.image
        const translation=(match?.translations||[]).find((t:any)=>t.language===2)||(match?.translations||[])[0]
        const info={image:image||undefined,description:String(translation?.description||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').trim(),source:match?.id?'https://wger.de/exercise/'+match.id+'/view-base':undefined,loading:false}
        setExerciseLookup(info)
        if(match && image) updateExercise(selectedExercise!,{imageUrl:image,description:info.description,sourceUrl:info.source})
      } catch(error) { if(!controller.signal.aborted) setExerciseLookup({loading:false}) }
    },450)
    return () => { window.clearTimeout(timer); controller.abort() }
  }, [activeExercise?.name, selectedExercise, selectedDay]);

  function updateExercise(index:number, patch:Partial<Exercise>) {
    const next = days.map((day,i) => i === selectedDay ? {...day, exercises:day.exercises.map((ex,j) => j === index ? {...ex,...patch} : ex)} : day)
    saveDays(next)
  }
  function updateSet(index:number, field:keyof SetEntry, value:string|boolean) {
    if (selectedExercise === null || !activeExercise) return
    const entries = Array.from({length:activeExercise.sets},(_,i)=>activeExercise.entries?.[i] || {reps:activeExercise.reps,weight:'',done:false})
    entries[index] = {...entries[index], [field]:value}
    updateExercise(selectedExercise,{entries})
  }
  function addSet() { if (selectedExercise !== null && activeExercise) updateExercise(selectedExercise,{sets:activeExercise.sets+1,entries:[...(activeExercise.entries || []),{reps:activeExercise.reps,weight:'',done:false}]}) }
  const weekVolume = useMemo(() => days.reduce((n, d) => n + d.exercises.length, 0), [days])

  function openMeasurement(index?:number) {
    setEditingIndex(index ?? null)
    const item = index === undefined ? null : logs[index]
    setMeasurementDate(item?.date ?? new Date().toISOString().slice(0,10))
    setWeight(item ? String(item.weight) : '')
    setWaist(item?.waist ? String(item.waist) : '')
    setAbdomen(item?.abdomen ? String(item.abdomen) : '')
    setChest(item?.chest ? String(item.chest) : '')
    setNeck(item?.neck ? String(item.neck) : '')
    setArm(item?.arm ? String(item.arm) : '')
    setThigh(item?.thigh ? String(item.thigh) : '')
    setModal(true)
  }

  function addMeasurement(e: React.FormEvent) {
    e.preventDefault()
    const entry: Log = { date: measurementDate, weight: Number(weight), waist: Number(waist), abdomen: Number(abdomen), chest: Number(chest), neck: Number(neck), arm: Number(arm), thigh: Number(thigh) }
    if (!entry.weight) return
    const cleanEntry: Log = { ...entry, waist: entry.waist || 0, abdomen: entry.abdomen || 0, chest: entry.chest || 0, neck: entry.neck || 0, arm: entry.arm || 0, thigh: entry.thigh || 0 }
    const next = editingIndex === null ? [...logs, cleanEntry] : logs.map((item,i)=>i===editingIndex?{...item,...cleanEntry, waist:cleanEntry.waist || item.waist, abdomen:cleanEntry.abdomen || item.abdomen, chest:cleanEntry.chest || item.chest, neck:cleanEntry.neck || item.neck, arm:cleanEntry.arm || item.arm, thigh:cleanEntry.thigh || item.thigh}:item)
    saveLogs(next.sort((a,b) => a.date.localeCompare(b.date)))
    setModal(false); setEditingIndex(null); setWeight(''); setWaist(''); setAbdomen(''); setChest(''); setNeck(''); setArm(''); setThigh('')
  }

  function saveShortGoal(e: React.FormEvent) {
    e.preventDefault()
    const target = Number(goalWeight)
    if (!target || target >= latest.weight || !goalDate) return
    const goal = {weight:target,date:goalDate}
    setShortGoal(goal); localStorage.setItem('scgym-short-goal',JSON.stringify(goal)); setGoalModal(false)
  }

  function createManualDay(e:React.FormEvent) {
    e.preventDefault()
    const title=dayTitle.trim()
    if(!title || !dayDate) return
    const next=[...days,{title,subtitle:daySubtitle.trim()||'Entrenamiento personalizado',level:'PERSONALIZADA',date:dayDate,monthId:currentMonth?.id||'month-1',weekId:currentWeek?.id||'month-1-week-1',exercises:[]}]
    saveDays(next);setSelectedDay(next.length-1);setDayModal(false);setDayTitle('');setDaySubtitle('');setDayDate(new Date().toISOString().slice(0,10));setCsvMessage('Día creado. Ahora podés agregar ejercicios manualmente.')
  }
  function createMonth(e:React.FormEvent){e.preventDefault();const id='month-'+Date.now();const title=monthTitle.trim()||'Mes '+(months.length+1);const weeks=[1,2,3,4].map(n=>({id:id+'-week-'+n,title:'Semana '+n}));saveMonths([...months,{id,title,weeks}]);setSelectedMonthId(id);setSelectedWeekId(weeks[0].id);setRoutineLevel('weeks');setMonthTitle('');setMonthModal(false)}
  function createWeek(e:React.FormEvent){e.preventDefault();if(!currentMonth)return;const id=currentMonth.id+'-week-'+Date.now();const week={id,title:weekTitle.trim()||'Semana '+(currentMonth.weeks.length+1)};saveMonths(months.map(m=>m.id===currentMonth.id?{...m,weeks:[...m.weeks,week]}:m));setSelectedWeekId(id);setRoutineLevel('days');setWeekTitle('');setWeekModal(false)}
  function removeDay(index:number) {
    const next=days.filter((_,i)=>i!==index)
    saveDays(next);setSelectedDay(Math.max(0,Math.min(index,next.length-1)));setSelectedExercise(null);setDayToDelete(null)
    setCsvMessage('Día eliminado correctamente.')
  }
  function addManualExercise(e:React.FormEvent) {
    e.preventDefault()
    if(!manualExercise.name.trim()) return
    const next=days.map((day,i)=>i===selectedDay?{...day,exercises:[...day.exercises,{name:manualExercise.name.trim(),focus:manualExercise.focus.trim()||'General',sets:Math.max(1,Number(manualExercise.sets)||3),reps:manualExercise.reps||'10',rest:Math.max(0,Number(manualExercise.rest)||0)}]}:day)
    saveDays(next);setExerciseModal(false);setManualExercise({name:'',focus:'General',sets:'3',reps:'10',rest:'60'});setCsvMessage('Ejercicio agregado a '+current.title+'.')
  }

  function importCsv(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const source=String(reader.result||'').replace(/^\uFEFF/,'')
      const parseLine=(line:string) => {
        const cells:string[]=[];let value='';let quoted=false
        for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'){if(quoted&&line[i+1]==='"'){value+='"';i++}else quoted=!quoted}else if(ch===','&&!quoted){cells.push(value.trim());value=''}else value+=ch}
        cells.push(value.trim());return cells
      }
      const lines=source.split(/\r?\n/).filter(line=>line.trim())
      if(lines.length<2){setCsvMessage('El CSV no contiene ejercicios.');return}
      const headers=parseLine(lines[0]).map(h=>h.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,''))
      const col=(names:string[],fallback:number) => {const idx=headers.findIndex(h=>names.includes(h));return idx>=0?idx:fallback}
      const dayCol=col(['dia','dia_entrenamiento','day'],0)
      const circuitCol=col(['circuito','circuit','bloque','nombre_circuito'],1)
      const exerciseCol=col(['ejercicio','nombre_ejercicio','exercise'],2)
      const setsCol=col(['series','sets'],3)
      const repsCol=col(['repeticiones','reps'],4)
      const restCol=col(['descanso_segundos','descanso','rest','rest_seconds'],5)
      const focusCol=col(['grupo_muscular','musculo','foco','focus'],6)
      const parsed=lines.slice(1).map(parseLine)
      const next=[...days]
      const importedByDay=new Map<string,WorkoutDay>()
      let added=0
      parsed.forEach(row=>{
        const name=(row[exerciseCol]||'').trim()
        if(!name)return
        const dayName=(row[dayCol]||'Día nuevo').trim()
        const circuit=(row[circuitCol]||'Circuito 1 · General').trim()
        const focus=(row[focusCol]||'General').trim()
        let day=importedByDay.get(dayName.toLowerCase())
        if(!day){
          const existing=next.find(d=>d.title.toLowerCase()===dayName.toLowerCase()&&d.monthId===(currentMonth?.id||'month-1')&&d.weekId===(currentWeek?.id||'month-1-week-1'))
          day=existing?{...existing,exercises:[]}: {title:dayName,subtitle:'Rutina importada',level:'PERSONALIZADA',monthId:currentMonth?.id||'month-1',weekId:currentWeek?.id||'month-1-week-1',exercises:[]}
          importedByDay.set(dayName.toLowerCase(),day)
        }
        day.exercises.push({name,sets:Number(row[setsCol])||3,reps:row[repsCol]||'10',rest:Number(row[restCol])||60,focus,circuit})
        added++
      })
      importedByDay.forEach(day=>{
        const idx=next.findIndex(d=>d.title.toLowerCase()===day.title.toLowerCase()&&d.monthId===day.monthId&&d.weekId===day.weekId)
        if(idx>=0)next[idx]={...day,monthId:day.monthId||currentMonth?.id,weekId:day.weekId||currentWeek?.id};else next.push(day)
      })
      saveDays(next)
      setSelectedDay(Math.max(0,next.findIndex(d=>d.title.toLowerCase()===(importedByDay.keys().next().value||'').toLowerCase())))
      setSelectedExercise(null)
      setCsvMessage(added?`Se importaron ${added} ejercicios organizados por circuito. Los días del archivo se actualizaron sin duplicar ejercicios.`:'No se encontraron filas válidas. Revisá las columnas Día, Circuito, Ejercicio, Series y Repeticiones.')
    }
    reader.readAsText(file)
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">SC</div><div><strong>SC-GYM</strong><span>YOUR EVOLUTION</span></div></div>
      <div className="side-label">MENÚ PRINCIPAL</div>
      <nav>{(['Inicio','Rutinas','Progreso','Historial','Perfil'] as Tab[]).map((item, i) => {
        const Icon = [Activity, Dumbbell, BarChart3, History, CircleUserRound][i]
        return <button key={item} className={tab === item ? 'nav-item active' : 'nav-item'} onClick={() => setTab(item)}><Icon size={18}/>{item}</button>
      })}</nav>
      <div className="sidebar-bottom"><div className="goal-mini"><Target size={18}/><span>PRIMER OBJETIVO</span><b>75 kg</b><div className="progress-track"><i style={{width: progress + '%'}}/></div><small>{Math.max(0, latest.weight - 75).toFixed(1)} kg restantes</small></div><span className="version">SC-GYM · BETA 0.1</span></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="mobile-brand"><div className="brand-mark">SC</div><b>SC-GYM</b></div><div className="top-date"><span className="live-dot"/> TU ESPACIO DE ENTRENAMIENTO</div><button className="avatar" onClick={() => setTab('Perfil')}>S</button></header>
      <div className="page-content">
        {tab === 'Inicio' && <>
          <div className="welcome-row home-welcome"><div><h1>Hola, Sebas<span className="lime">.</span></h1></div><button className="primary-btn" onClick={() => setTab('Rutinas')}><Dumbbell size={17}/> Ver entrenamiento <ChevronRight size={16}/></button></div>
          <div className="hero-grid home-metrics">
            <section className="hero-card"><div className="hero-top"><span className="card-kicker">TU PESO ACTUAL</span><span className="tag"><TrendingDown size={13}/> OBJETIVO 75 KG</span></div><div className="weight-number">{latest.weight.toFixed(1)}<small>kg</small></div><div className="weight-foot"><span>Último registro · {new Date(latest.date + 'T12:00:00').toLocaleDateString('es-AR')}</span><span className="lime">{delta > 0 ? '+' : ''}{delta.toFixed(1)} kg desde inicio</span></div><div className="hero-progress"><div><span>CAMINO A TU OBJETIVO</span><b>{progress.toFixed(0)}%</b></div><div className="progress-track"><i style={{width: progress + '%'}}/></div><small>Meta inicial: 75 kg · {Math.max(0, latest.weight - 75).toFixed(1)} kg por delante</small></div></section>
            <section className="hero-card bmi-hero-card"><div className="hero-top"><span className="card-kicker">ÍNDICE DE MASA CORPORAL</span><Scale size={20}/></div><div className="weight-number">{bmi}<small>IMC</small></div><p>Calculado con tu altura de 1,68 m.</p><span className="bmi-note">{bmiValue < 18.5 ? 'Por debajo del rango de referencia' : bmiValue < 25 ? 'Rango de referencia' : bmiValue < 30 ? 'Por encima del rango de referencia' : 'Rango alto · indicador orientativo'}</span></section>
          </div>
          <div className="section-heading"><div><div className="eyebrow">PROGRESO DE RUTINAS</div><h2>Tu plan de entrenamiento</h2></div><button className="text-btn" onClick={()=>setTab('Rutinas')}>Abrir rutinas <ChevronRight size={15}/></button></div>
          <div className="plan-progress-groups">{dayGroups.map((group,gi)=><section className="plan-progress-group" key={group.title}><div className="plan-progress-heading"><b>{gi===0?'PRIMER BLOQUE':'SIGUIENTE BLOQUE'}</b><span>{group.title}</span></div><div className="plan-day-grid">{group.items.map((d,i)=><button key={d.title+i} onClick={()=>toggleDayDone(d.title)} className={done.includes(d.title)?'plan-day-card completed':'plan-day-card'}><span className="plan-day-number">{gi*7+i+1}</span><span className="plan-day-copy"><b>{d.title}</b><small>{d.subtitle}</small></span><span className="plan-day-check">{done.includes(d.title)?'✓':'○'}</span></button>)}</div></section>)}</div>
          <div className="section-heading"><div><div className="eyebrow">TUS INDICADORES</div><h2>Estado actual</h2></div><button className="text-btn" onClick={() => setTab('Progreso')}>Ver estadísticas <ChevronRight size={15}/></button></div>
          <div className="stats-grid">
            <Stat icon={<Scale/>} label="PECHO" value={latest.chest || '—'} unit="cm" note="Última medición"/>
            <Stat icon={<Weight/>} label="CINTURA" value={latest.waist} unit="cm" note="Última medición"/>
            <Stat icon={<Activity/>} label="ABDOMEN" value={latest.abdomen} unit="cm" note="Última medición"/>
            <Stat icon={<CalendarDays/>} label="EJERCICIOS" value={weekVolume} unit="en la semana" note="Plan de 7 días"/>
          </div>
          <div className="section-heading"><div><div className="eyebrow">SIGUIENTE PASO</div><h2>Tu entrenamiento</h2></div><button className="text-btn" onClick={() => setTab('Rutinas')}>Ver los 7 días <ChevronRight size={15}/></button></div>
          <div className="next-workout"><div className="next-icon"><Dumbbell/></div><div className="next-copy"><span className="card-kicker">PLAN SEMANAL · DÍA 1</span><b>{days[0]?.subtitle ?? 'Rutina personalizada'}</b><small>{days[0]?.exercises.length ?? 0} ejercicios · Full body</small></div><button className="circle-arrow" onClick={() => setTab('Rutinas')}><ChevronRight/></button></div>
        </>}
        {tab === 'Rutinas' && <><div className="eyebrow">PLANIFICACIÓN <span>/</span> ENTRENAMIENTO</div><div className="welcome-row"><div><h1>Mis rutinas<span className="lime">.</span></h1><p>Un plan de siete días con cargas e intensidades variables.</p></div><label className="secondary-btn upload-btn"><Upload size={16}/> Importar CSV<input type="file" accept=".csv,text/csv" onChange={e => importCsv(e.target.files?.[0])}/></label></div>{csvMessage && <div className="notice">{csvMessage}</div>}{selectedExercise !== null && activeExercise ? <section className="exercise-detail-screen"><button className="back-link" onClick={() => setSelectedExercise(null)}><ArrowLeft size={18}/> Volver a {current.title}</button><div className="exercise-detail-hero">{exerciseLookup.image || activeExercise.imageUrl ? <img src={exerciseLookup.image || activeExercise.imageUrl} alt={activeExercise.name}/> : <div className="exercise-image-placeholder"><Dumbbell size={46}/><span>{exerciseLookup.loading ? 'Buscando imagen del ejercicio…' : 'Imagen ilustrativa no disponible'}</span></div>}<div className="exercise-photo-caption">{exerciseLookup.loading ? 'Buscando ejercicio en la biblioteca…' : exerciseLookup.source ? <a href={exerciseLookup.source} target="_blank" rel="noreferrer">Fuente: wger <ExternalLink size={12}/></a> : 'Biblioteca de ejercicios'}</div></div><div className="exercise-detail-title"><div><span className="tag">{activeExercise.focus}</span><h2>Detalle del ejercicio</h2><p>Registrá cada serie y guardá tus cargas.</p></div><button className="icon-action" title="Editar nombre" onClick={() => document.getElementById('exercise-name')?.focus()}><Search size={18}/></button></div><label className="edit-exercise-label">NOMBRE DEL EJERCICIO<input id="exercise-name" value={activeExercise.name} onChange={e => updateExercise(selectedExercise,{name:e.target.value,imageUrl:'',description:'',sourceUrl:''})} placeholder="Ej. Press de banca"/></label>{activeExercise.description && <div className="exercise-instructions"><b>Cómo se realiza</b><p>{activeExercise.description}</p></div>}<div className="sets-heading"><div><h3>Registro de series</h3><small>Ingresá repeticiones y peso utilizado.</small></div><span>{activeExercise.entries?.filter(x=>x.done).length || 0}/{activeExercise.sets}</span></div><div className="set-table"><div className="set-table-head"><span>SERIE</span><span>REPETICIONES</span><span>PESO (KG)</span><span>OK</span></div>{Array.from({length:activeExercise.sets},(_,i)=>{const entry=activeExercise.entries?.[i] || {reps:activeExercise.reps,weight:'',done:false};return <div className="set-row" key={i}><b>{String(i+1).padStart(2,'0')}</b><input aria-label={'Repeticiones serie '+(i+1)} type="number" min="0" value={entry.reps} onChange={e=>updateSet(i,'reps',e.target.value)}/><input aria-label={'Peso serie '+(i+1)} type="number" min="0" step="0.5" placeholder="0" value={entry.weight} onChange={e=>updateSet(i,'weight',e.target.value)}/><button className={entry.done?'set-done active':'set-done'} onClick={()=>updateSet(i,'done',!entry.done)}>{entry.done?<Check size={17}/>: '○'}</button></div>})}</div><button className="add-set-btn" onClick={addSet}><Plus size={16}/> Agregar serie</button><div className="exercise-detail-actions"><button className="secondary-btn" onClick={()=>setSelectedExercise(null)}>Volver a la rutina</button><button className="primary-btn" onClick={()=>{setSelectedExercise(null);setCsvMessage('Registro de '+activeExercise.name+' guardado en este dispositivo.')}}><Save size={16}/> Guardar ejercicio</button></div></section> : days.length === 0 ? <section className="empty-routines"><div className="empty-routines-icon"><Dumbbell size={30}/></div><span className="tag">PLAN VACÍO</span><h2>Todavía no tenés días cargados</h2><p>Creá tu primer día manual o importá una rutina CSV para empezar.</p><button className="primary-btn" onClick={()=>setDayModal(true)}><Plus size={17}/> Crear primer día</button></section> : <><div className="routine-layout"><div className="routine-organizer">{routineLevel!=='months'&&<button className="routine-back-btn" onClick={()=>setRoutineLevel(routineLevel==='days'?'weeks':'months')}><ArrowLeft size={16}/> Volver a {routineLevel==='days'?'semanas':'meses'}</button>}{routineLevel==='months'&&<><div className="routine-level-heading"><span className="eyebrow">PLANIFICACIÓN</span><h2>Elegí tu mes</h2><p>Organizá tu entrenamiento mes a mes.</p></div><div className="month-card-grid">{months.map(month=><button key={month.id} className="month-card" onClick={()=>{setSelectedMonthId(month.id);setSelectedWeekId(month.weeks[0]?.id||'');setRoutineLevel('weeks')}}><span className="month-card-icon"><CalendarDays size={22}/></span><b>{month.title}</b><small>{month.weeks.length} semanas programadas</small><ChevronRight size={19}/></button>)}</div><button className="add-month-btn" onClick={()=>setMonthModal(true)}><Plus size={17}/> Agregar otro mes</button></>}{routineLevel==='weeks'&&<><section className="month-progress-card"><div className="month-progress-top"><div><span className="eyebrow">PROGRESO DEL MES</span><b>{days.filter(d=>d.monthId===currentMonth?.id&&done.includes(d.title)).length} días completados</b></div><strong>{(()=>{const md=days.filter(d=>d.monthId===currentMonth?.id);return md.length?Math.round(md.filter(d=>done.includes(d.title)).length/md.length*100):0})()}%</strong></div><div className="month-progress-track"><i style={{width:(()=>{const md=days.filter(d=>d.monthId===currentMonth?.id);return md.length?Math.round(md.filter(d=>done.includes(d.title)).length/md.length*100):0})()+'%'}}/></div><small>{days.filter(d=>d.monthId===currentMonth?.id).length} días cargados en este mes</small></section><div className="routine-level-heading"><span className="eyebrow">{currentMonth?.title}</span><h2>Semanas de entrenamiento</h2><p>Elegí la semana que querés organizar.</p></div><div className="week-card-grid">{(currentMonth?.weeks||[]).map(week=><button key={week.id} className="week-card" onClick={()=>{setSelectedWeekId(week.id);setRoutineLevel('days')}}><span className="week-card-number"><CalendarDays size={19}/></span><div><b>{week.title}</b><small>{days.filter(d=>d.monthId===currentMonth?.id&&d.weekId===week.id).length} días cargados</small></div><ChevronRight size={19}/></button>)}</div><button className="add-week-btn" onClick={()=>setWeekModal(true)}><Plus size={16}/> Agregar semana</button><label className="month-csv-upload"><Upload size={17}/> Importar CSV para este mes<input type="file" accept=".csv,text/csv" onChange={e=>{importCsv(e.target.files?.[0]);e.currentTarget.value=''}}/></label>{csvMessage&&<div className="notice">{csvMessage}</div>}</>}{routineLevel==='days'&&<><div className="routine-level-heading"><span className="eyebrow">{currentMonth?.title} / {currentWeek?.title}</span><h2>Días de entrenamiento</h2><p>Seleccioná un día para ver sus ejercicios y circuitos.</p></div><section className="week-progress-card"><div><span className="eyebrow">PROGRESO DE LA SEMANA</span><b>{visibleDayIndexes.filter(x=>done.includes(x.d.title)).length} de {visibleDayIndexes.length} días completados</b></div><strong>{visibleDayIndexes.length?Math.round(visibleDayIndexes.filter(x=>done.includes(x.d.title)).length/visibleDayIndexes.length*100):0}%</strong><div className="week-progress-track"><i style={{width:(visibleDayIndexes.length?Math.round(visibleDayIndexes.filter(x=>done.includes(x.d.title)).length/visibleDayIndexes.length*100):0)+'%'}}/></div></section><div className="day-list">{visibleDayIndexes.map(({d,i},position)=><div className={selectedDay===i?'day-select-wrap selected':'day-select-wrap'} key={d.title+i}><button onClick={()=>{setSelectedDay(i);setSelectedExercise(null)}} className={selectedDay===i?'day-select selected':'day-select'}><span>{String(position+1).padStart(2,'0')}</span><div><b>{d.title}</b><small>{d.subtitle}</small>{d.date&&<small className="day-date-label">{new Date(d.date+'T12:00:00').toLocaleDateString('es-AR')}</small>}</div><ChevronRight size={16}/></button><button className="day-delete-btn" onClick={()=>setDayToDelete(i)} aria-label={'Eliminar '+d.title}><Trash2 size={15}/></button></div>)}{visibleDayIndexes.length===0&&<div className="week-empty"><b>Esta semana todavía no tiene días.</b><small>Agregá días manualmente o importá el CSV para cargar tu rutina.</small></div>}<button className="add-day-btn" onClick={()=>setDayModal(true)}><Plus size={17}/> Agregar día a esta semana</button><label className="csv-upload-btn"><Upload size={17}/> Importar CSV<input type="file" accept=".csv,text/csv" onChange={e=>importCsv(e.target.files?.[0])}/></label></div></>}</div>{routineLevel==='days'&&visibleDayIndexes.some(x=>x.i===selectedDay)&&<section className="routine-detail" style={{display:days.length ? undefined : "none"}}><div className="routine-head"><div><span className="tag">{current.level}</span><h2>{current.title} · {current.subtitle}</h2><label className="routine-date-editor"><CalendarDays size={15}/><span>Fecha del entrenamiento</span><input type="date" aria-label="Fecha del entrenamiento" value={current.date||''} onChange={e=>{const next=days.map((day,i)=>i===selectedDay?{...day,date:e.target.value}:day);saveDays(next)}}/></label><p>{current.exercises.length} ejercicios programados</p></div><div className="routine-icon"><Dumbbell size={24}/></div></div><div className="circuit-stack">{groupedExercises(current.exercises).map((group,groupIndex)=><section className="circuit-card" key={group.label+groupIndex}><header className="circuit-card-head"><div><span className="circuit-kicker">BLOQUE {String(groupIndex+1).padStart(2,"0")}</span><h3>{group.label}</h3></div><span className="circuit-count">{group.items.length} {group.items.length===1?'ejercicio':'ejercicios'}</span></header><div className="exercise-list">{group.items.map((ex,localIndex)=>{const i=current.exercises.indexOf(ex);return <button className="exercise-card" key={ex.name+i} onClick={()=>setSelectedExercise(i)}><div className="exercise-thumb">{ex.imageUrl?<img src={ex.imageUrl} alt={ex.name}/>:<Dumbbell size={22}/>}</div><div className="exercise-info"><b>{ex.name}</b><small>{ex.sets} series × {ex.reps} · descanso {ex.rest}s</small><span className="exercise-card-meta">{ex.entries?.filter(x=>x.done).length||0}/{ex.sets} series completadas</span></div><ChevronRight size={19}/></button>})}</div></section>)}</div><button className="add-exercise-btn" onClick={()=>setExerciseModal(true)}><Plus size={16}/> Agregar ejercicio manualmente</button><button className="primary-btn full-btn" onClick={() => { toggleDayDone(current.title); setCsvMessage(current.title + ' marcado como completado. ¡Buen trabajo!') }}> <Activity size={17}/> Finalizar entrenamiento</button><div className="csv-hint">CSV: <code>dia,circuito,ejercicio,series,repeticiones,descanso_segundos</code></div></section>}</div></>}</>}
        {tab === 'Progreso' && <><div className="eyebrow">EVOLUCIÓN <span>/</span> MÉTRICAS</div><div className="welcome-row"><div><h1>Tu progreso<span className="lime">.</span></h1><p>Medí tus cambios y compará tus registros en el tiempo.</p></div><button className="primary-btn" onClick={() => openMeasurement()}><Plus size={17}/> Nueva medición</button></div><div className="progress-overview"><div className="progress-tile"><span className="card-kicker">PESO ACTUAL</span><b>{latest.weight.toFixed(1)} kg</b><small>Última carga · cada 5 días</small></div><div className="progress-tile"><span className="card-kicker">IMC ESTIMADO</span><b>{bmi}</b><small>{bmiValue < 18.5 ? 'Por debajo del rango de referencia' : bmiValue < 25 ? 'Rango de referencia' : bmiValue < 30 ? 'Por encima del rango de referencia' : 'Rango alto · indicador orientativo'}</small></div><div className="progress-tile"><span className="card-kicker">CAMBIO REGISTRADO</span><b className="lime">{delta > 0 ? '+' : ''}{delta.toFixed(1)} kg</b><small>Desde el primer registro</small></div></div><section className="short-goal-card"><div><span className="card-kicker">OBJETIVO A CORTO PLAZO</span><h3>{shortGoal ? 'Meta: '+shortGoal.weight.toFixed(1)+' kg' : 'Definí tu próximo objetivo'}</h3><p>{shortGoal ? 'Fecha objetivo: '+new Date(shortGoal.date+'T12:00:00').toLocaleDateString('es-AR')+' · '+Math.abs(latest.weight-shortGoal.weight).toFixed(1)+' kg de diferencia' : 'Metas pequeñas y revisables, sin apurarte.'}</p></div><button className="secondary-btn" onClick={()=>{setGoalWeight(shortGoal?String(shortGoal.weight):suggestedTarget.toFixed(1));setGoalDate(shortGoal?.date || new Date(Date.now()+30*86400000).toISOString().slice(0,10));setGoalModal(true)}}><Target size={16}/>{shortGoal?'Editar meta':'Crear meta'}</button></section><div className="recommendation-card"><div className="recommendation-icon"><Activity size={20}/></div><div><b>Propuesta orientativa del sistema</b><p>Para un plazo de 30 días, una meta inicial moderada podría ser alrededor de {(latest.weight-latest.weight*0.005*30/7).toFixed(1)} kg. El cálculo usa un ritmo gradual aproximado de 0,5% del peso por semana; no es una predicción ni una indicación médica.</p></div></div><div className="measurement-cadence"><span><CalendarDays size={16}/> Peso: cada 5 días</span><span><CalendarDays size={16}/> Otras medidas: cada 15 días</span></div><div className="section-heading"><div><div className="eyebrow">HISTORIAL CORPORAL</div><h2>Mediciones registradas</h2></div></div><div className="table-card"><div className="table-scroll"><table><thead><tr><th>FECHA</th><th>PESO</th><th>IMC</th><th>CINTURA</th><th>ABDOMEN</th><th>PECHO</th><th>CUELLO</th><th>BRAZO</th><th>MUSLO</th><th>EDITAR</th></tr></thead><tbody>{[...logs].reverse().map((l,i)=>{const index=logs.length-1-i;return <tr key={l.date+i}><td>{new Date(l.date+'T12:00:00').toLocaleDateString('es-AR')}</td><td><b>{l.weight} kg</b></td><td>{(l.weight/(1.68*1.68)).toFixed(1)}</td><td>{l.waist ? l.waist+' cm':'—'}</td><td>{l.abdomen ? l.abdomen+' cm':'—'}</td><td>{l.chest ? l.chest+' cm':'—'}</td><td>{l.neck ? l.neck+' cm':'—'}</td><td>{l.arm ? l.arm+' cm':'—'}</td><td>{l.thigh ? l.thigh+' cm':'—'}</td><td><div className="record-actions"><button className="edit-record-btn" onClick={()=>openMeasurement(index)} aria-label="Editar medición"><Search size={15}/></button><button className="delete-record-btn" onClick={()=>deleteMeasurement(index)} aria-label="Borrar medición"><Trash2 size={15}/></button></div></td></tr>})}</tbody></table></div></div><p className="disclaimer">El IMC se calcula con la altura configurada de 1,68 m. Es orientativo: no distingue músculo, grasa ni distribución corporal.</p></>}{tab === 'Historial' && <><div className="eyebrow">ACTIVIDAD <span>/</span> REGISTROS</div><h1>Mi historial<span className="lime">.</span></h1><p className="intro">Tus mediciones y actividad quedan guardadas en este dispositivo.</p><div className="history-list">{logs.slice().reverse().map((l,i)=><div className="history-item" key={l.date+i}><div className="history-icon"><Scale/></div><div><b>Medición corporal</b><small>{new Date(l.date+'T12:00:00').toLocaleDateString('es-AR')}</small></div><strong>{l.weight} kg</strong><button className="delete-record-btn" onClick={()=>deleteMeasurement(logs.length-1-i)} aria-label="Borrar medición"><Trash2 size={16}/></button></div>)}{!logs.length && <p>No hay registros todavía.</p>}</div></>}
        {tab === 'Perfil' && <><div className="eyebrow">CONFIGURACIÓN <span>/</span> CUENTA</div><h1>Mi perfil<span className="lime">.</span></h1><p className="intro">Configuración inicial de tu espacio SC-GYM.</p><div className="profile-card"><div className="profile-avatar">S</div><div><b>Mi entrenamiento</b><small>Perfil personal · SC-GYM Beta</small></div></div><div className="profile-settings"><div><span>Altura</span><b>168 cm</b></div><div><span>Objetivo inicial</span><b>75 kg</b></div><div><span>Frecuencia de medición</span><b>Peso cada 5 días · Medidas cada 15 días</b></div><div><span>Almacenamiento</span><b>Local en este dispositivo</b></div></div><p className="disclaimer">La sincronización en la nube, registro de usuario y acceso desde varios dispositivos se conectarán en la siguiente etapa mediante Supabase.</p></>}
      </div>
      <nav className="mobile-nav">{(['Inicio','Rutinas','Progreso','Historial','Perfil'] as Tab[]).map((item,i)=>{const Icon=[Activity,Dumbbell,BarChart3,History,CircleUserRound][i];return <button key={item} className={tab===item?'active':''} onClick={()=>setTab(item)}><Icon size={19}/><span>{item}</span></button>})}</nav>
    </main>
    {dayToDelete!==null&&<div className="modal-backdrop" onClick={()=>setDayToDelete(null)}><section className="modal confirm-delete-modal" onClick={e=>e.stopPropagation()}><div className="confirm-delete-icon"><Trash2 size={24}/></div><h2>¿Eliminar este día?</h2><p>Se eliminará <b>{days[dayToDelete]?.title}</b> y todos los ejercicios cargados en él. Esta acción no se puede deshacer.</p><div className="confirm-delete-actions"><button className="secondary-btn" onClick={()=>setDayToDelete(null)}>Cancelar</button><button className="danger-btn" onClick={()=>removeDay(dayToDelete)}>Sí, eliminar día</button></div></section></div>}{dayModal&&<div className="modal-backdrop" onClick={()=>setDayModal(false)}><form className="modal" onSubmit={createManualDay} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">PLAN PERSONALIZADO</span><h2>Crear día de entrenamiento</h2><p className="modal-subtitle">Podés cargar gimnasio, funcional, spinning o cualquier actividad.</p></div><button type="button" className="close-btn" onClick={()=>setDayModal(false)}><X/></button></div><div className="manual-form-grid"><label>Nombre del día<input required value={dayTitle} onChange={e=>setDayTitle(e.target.value)} placeholder="Ej. Día extra · Spinning"/></label><label>Actividad / descripción<input value={daySubtitle} onChange={e=>setDaySubtitle(e.target.value)} placeholder="Ej. Spinning · Resistencia"/></label><label>Fecha realizada<input required type="date" value={dayDate} onChange={e=>setDayDate(e.target.value)}/></label></div><button className="primary-btn full-btn" type="submit">Crear día</button></form></div>}
    {exerciseModal&&<div className="modal-backdrop" onClick={()=>setExerciseModal(false)}><form className="modal" onSubmit={addManualExercise} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">CARGA MANUAL</span><h2>Agregar ejercicio</h2><p className="modal-subtitle">Se agregará a {current.title}.</p></div><button type="button" className="close-btn" onClick={()=>setExerciseModal(false)}><X/></button></div><div className="manual-form-grid"><label>Nombre del ejercicio<input required value={manualExercise.name} onChange={e=>setManualExercise({...manualExercise,name:e.target.value})} placeholder="Ej. Bicicleta fija"/></label><label>Tipo / grupo<input value={manualExercise.focus} onChange={e=>setManualExercise({...manualExercise,focus:e.target.value})} placeholder="Ej. Spinning"/></label><label>Series<input type="number" min="1" value={manualExercise.sets} onChange={e=>setManualExercise({...manualExercise,sets:e.target.value})}/></label><label>Repeticiones / duración<input value={manualExercise.reps} onChange={e=>setManualExercise({...manualExercise,reps:e.target.value})}/></label><label>Descanso (segundos)<input type="number" min="0" value={manualExercise.rest} onChange={e=>setManualExercise({...manualExercise,rest:e.target.value})}/></label></div><button className="primary-btn full-btn" type="submit">Guardar ejercicio</button></form></div>}
    {goalModal && <div className="modal-backdrop" onClick={()=>setGoalModal(false)}><form className="modal" onSubmit={saveShortGoal} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">OBJETIVO PERSONAL</span><h2>Meta a corto plazo</h2></div><button type="button" className="close-btn" onClick={()=>setGoalModal(false)}><X/></button></div><p className="goal-modal-intro">Elegí un peso y una fecha. SC-GYM te propone una referencia gradual según tu peso actual y el tiempo disponible.</p><div className="form-grid"><label>Peso objetivo (kg)<input type="number" min="40" max={latest.weight-0.1} step="0.1" required value={goalWeight} onChange={e=>setGoalWeight(e.target.value)}/></label><label>Fecha objetivo<input type="date" min={new Date().toISOString().slice(0,10)} required value={goalDate} onChange={e=>setGoalDate(e.target.value)}/></label></div><div className="goal-suggestion"><div className="goal-suggestion-copy"><b>Sugerencia para esta fecha</b><span>Estimación gradual, no una predicción.</span></div><strong>{suggestedTarget.toFixed(1)} kg</strong><button type="button" className="text-btn" onClick={()=>setGoalWeight(suggestedTarget.toFixed(1))}>Aplicar sugerencia</button></div><button className="primary-btn full-btn" type="submit">Guardar objetivo</button></form></div>}
    {modal && <div className="modal-backdrop" onClick={() => setModal(false)}><form className="modal" onSubmit={addMeasurement} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">{editingIndex === null ? 'NUEVO REGISTRO' : 'EDITAR REGISTRO'}</span><h2>{editingIndex === null ? 'Registrar peso' : 'Editar medición'}</h2><p className="modal-subtitle">El peso se registra cada 5 días. Las medidas corporales, cada 15 días.</p></div><button type="button" className="close-btn" onClick={() => setModal(false)}><X/></button></div><label className="date-field">Fecha de medición<input type="date" value={measurementDate} onChange={e=>setMeasurementDate(e.target.value)}/></label><div className="form-grid">{[['Peso (kg)',weight,setWeight],['Cintura (cm)',waist,setWaist],['Abdomen (cm)',abdomen,setAbdomen],['Pecho (cm)',chest,setChest],['Cuello (cm)',neck,setNeck],['Brazo (cm)',arm,setArm],['Muslo (cm)',thigh,setThigh]].map(([label,value,setter])=><label key={String(label)}>{String(label)}<input required={String(label)==='Peso (kg)'} type="number" step="0.1" value={String(value)} onChange={e=>(setter as (v:string)=>void)(e.target.value)}/></label>)}</div><p className="optional-measures-note">Las medidas de cintura, abdomen, pecho, cuello, brazo y muslo son opcionales. Completalas cuando te toque el control quincenal.</p><button className="primary-btn full-btn" type="submit">{editingIndex === null ? 'Guardar peso' : 'Actualizar registro'}</button></form></div>}
  </div>
}

function Stat({icon,label,value,unit,note}:{icon:React.ReactNode;label:string;value:string|number;unit:string;note:string}) {
  return <div className="stat-card"><div className="stat-icon">{icon}</div><span className="card-kicker">{label}</span><div className="stat-value">{value}<small>{unit}</small></div><p>{note}</p></div>
}