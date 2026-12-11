import { classify, labels, step, visibilityThreshold, visible } from './pose.mjs'

const get = id => document.getElementById(id)
const video = get('video')
const clip = get('clip')
const analyze = get('analyze')
const status = get('status')
const results = get('results')
const frame = get('frame')
const preview = get('preview')
const observation = get('observation')
const timeline = get('timeline')
const context = preview.getContext('2d')
let clipUrl
let model
let samples = []
let renderVersion = 0

async function loadModel() {
  const base = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21'
  const { FilesetResolver, PoseLandmarker } = await import(base + '/vision_bundle.mjs')
  const vision = await FilesetResolver.forVisionTasks(base + '/wasm')
  return PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'
    },
    runningMode: 'IMAGE',
    numPoses: 1
  })
}

function seek(media, time) {
  if (media.readyState >= 2 && !media.seeking && media.currentTime === time) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(fail, 7000)
    function cleanup() {
      clearTimeout(timeout)
      media.removeEventListener('seeked', done)
      media.removeEventListener('error', fail)
    }
    function done() { cleanup(); resolve() }
    function fail() { cleanup(); reject(new Error('A video frame could not be read.')) }
    media.addEventListener('seeked', done)
    media.addEventListener('error', fail)
    media.currentTime = time
  })
}

clip.addEventListener('change', () => {
  renderVersion++
  results.hidden = true
  timeline.replaceChildren()
  analyze.disabled = true
  video.pause()
  if (clipUrl) URL.revokeObjectURL(clipUrl)
  video.removeAttribute('src')
  const file = clip.files[0]
  if (!file) {
    status.textContent = 'Ready to select a clip.'
    return
  }
  status.textContent = 'Opening clip …'
  clipUrl = URL.createObjectURL(file)
  video.src = clipUrl
})

video.addEventListener('loadeddata', () => {
  const valid = Number.isFinite(video.duration) && video.duration > 0 && video.duration <= 20
  analyze.disabled = !valid
  status.textContent = valid ? 'Clip ready.' : 'Choose a clip no longer than 20 seconds.'
})
video.addEventListener('error', () => {
  analyze.disabled = true
  status.textContent = 'The browser could not open this clip. Try an H.264 MP4 file.'
})

function draw(sample) {
  const { points } = sample
  context.drawImage(video, 0, 0, preview.width, preview.height)
  context.strokeStyle = '#46ffba'
  context.fillStyle = '#46ffba'
  context.lineWidth = 3
  for (const [from, to] of [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16]]) {
    if (!visible(points[from]) || !visible(points[to])) continue
    context.beginPath()
    context.moveTo(points[from].x * preview.width, points[from].y * preview.height)
    context.lineTo(points[to].x * preview.width, points[to].y * preview.height)
    context.stroke()
  }
  for (const index of [11, 12, 13, 14, 15, 16]) {
    const point = points[index]
    if (!visible(point)) continue
    context.beginPath()
    context.arc(point.x * preview.width, point.y * preview.height, 5, 0, Math.PI * 2)
    context.fill()
  }
  observation.textContent = sample.time.toFixed(2) + ' s · ' + labels[sample.state]
}

function highlightMarker(activeIndex) {
  for (const marker of timeline.children) {
    marker.classList.toggle('active', Number(marker.dataset.index) === activeIndex)
  }
}

function renderTimeline() {
  timeline.replaceChildren()
  const totalDuration = Number.isFinite(video.duration) && video.duration > 0
    ? video.duration
    : (samples.length > 0 ? samples[samples.length - 1].time : 0)
  samples.forEach((sample, index) => {
    const marker = document.createElement('button')
    marker.type = 'button'
    marker.className = 'timeline-marker state-' + sample.state
    marker.dataset.index = String(index)
    const percent = totalDuration > 0 ? Math.min(100, Math.max(0, (sample.time / totalDuration) * 100)) : 0
    marker.style.left = percent + '%'
    const text = sample.time.toFixed(2) + ' s · ' + labels[sample.state]
    marker.title = text
    marker.setAttribute('aria-label', text)
    marker.addEventListener('click', () => {
      frame.value = String(index)
      showFrame()
    })
    timeline.appendChild(marker)
  })
}

async function showFrame() {
  const version = ++renderVersion
  const index = Number(frame.value)
  highlightMarker(index)
  const sample = samples[index]
  video.pause()
  try {
    await seek(video, sample.time)
    if (version === renderVersion) draw(sample)
  } catch (error) {
    if (version === renderVersion) observation.textContent = error.message
  }
}

analyze.addEventListener('click', async () => {
  renderVersion++
  clip.disabled = true
  analyze.disabled = true
  results.hidden = true
  video.pause()
  video.controls = false
  samples = []
  try {
    status.textContent = 'Loading MediaPipe …'
    model ??= await loadModel()
    preview.width = Math.min(960, video.videoWidth)
    preview.height = Math.round(preview.width * video.videoHeight / video.videoWidth)
    for (let time = 0; time < video.duration; time += step) {
      status.textContent = 'Analyzing ' + time.toFixed(2) + ' s of ' + video.duration.toFixed(2) + ' s …'
      await seek(video, time)
      const points = model.detect(video).landmarks[0] ?? []
      samples.push({ time, state: classify(points), points })
      await new Promise(resolve => setTimeout(resolve, 0))
    }
    frame.max = samples.length - 1
    frame.value = 0
    renderTimeline()
    get('counts').textContent = Object.entries(labels).map(([state, label]) =>
      samples.filter(sample => sample.state === state).length + ' × ' + label
    ).join(' · ')
    status.textContent = samples.length + ' frames analyzed.'
    results.hidden = false
    await showFrame()
  } catch (error) {
    status.textContent = 'Analysis failed. Check your internet connection and video format. ' + error.message
  } finally {
    clip.disabled = false
    analyze.disabled = Boolean(video.error)
    video.controls = true
  }
})

frame.addEventListener('input', showFrame)
get('download').addEventListener('click', () => {
  const report = {
    samplingIntervalSeconds: step,
    visibilityThreshold,
    labels,
    observations: samples.map(({time, state}) => ({timeSeconds: time, state}))
  }
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], {type:'application/json'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'training-observations.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
})
