import './style.css'
import { App } from './ui/app.ts'

const app = new App('lanterntrail')
const el = document.querySelector<HTMLDivElement>('#app')!
el.innerHTML = `<h1>LanternTrail</h1><p>Core loaded. Seed: ${app.state.seed}</p>`
console.log('LanternTrail core ready', app.state.ruin.rooms.length, 'rooms')
