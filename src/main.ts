import './style.css'
import { App } from './ui/app.ts'

const app = new App(document.querySelector<HTMLCanvasElement>('#game')!, 'lanterntrail')
app.start()
