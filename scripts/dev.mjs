import { spawn } from 'node:child_process'
const children = ['backend', 'frontend'].map((directory) => spawn('npm', ['--prefix', directory, 'run', 'dev'], { stdio: 'inherit', env: process.env }))
let stopping = false
function stop(signal = 'SIGTERM') { if (stopping) return; stopping = true; children.forEach((child) => child.kill(signal)) }
process.on('SIGINT', () => stop('SIGINT')); process.on('SIGTERM', () => stop())
children.forEach((child) => child.on('exit', (code) => { stop(); process.exitCode = code ?? 0 }))
