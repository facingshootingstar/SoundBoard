// SoundBoard — Ambient Sound Mixer using Web Audio API oscillators
const SOUNDS = [
    {name:'Rain',icon:'🌧️',freq:200,type:'brownNoise'},
    {name:'Wind',icon:'💨',freq:300,type:'pinkNoise'},
    {name:'Ocean',icon:'🌊',freq:150,type:'brownNoise'},
    {name:'Thunder',icon:'⛈️',freq:80,type:'brownNoise'},
    {name:'Birds',icon:'🐦',freq:2000,type:'sine'},
    {name:'Fire',icon:'🔥',freq:250,type:'pinkNoise'},
    {name:'Stream',icon:'💧',freq:400,type:'pinkNoise'},
    {name:'Café',icon:'☕',freq:500,type:'pinkNoise'},
    {name:'Train',icon:'🚂',freq:120,type:'brownNoise'},
    {name:'Night',icon:'🌙',freq:180,type:'brownNoise'},
    {name:'Fan',icon:'🌀',freq:220,type:'pinkNoise'},
    {name:'Piano',icon:'🎹',freq:440,type:'sine'},
];

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let masterGain = audioCtx.createGain();
masterGain.connect(audioCtx.destination);
masterGain.gain.value = 0.8;

let sources = {};

function createNoise(type) {
    const bufferSize = 2 * audioCtx.sampleRate;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'brownNoise') { output[i] = (lastOut + (0.02 * white)) / 1.02; lastOut = output[i]; output[i] *= 3.5; }
        else { output[i] = (lastOut * 0.98 + white * 0.11); lastOut = output[i]; }
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    return src;
}

function toggleSound(idx) {
    if (sources[idx]) { sources[idx].source.stop(); sources[idx].gain.disconnect(); delete sources[idx]; }
    else {
        const s = SOUNDS[idx];
        const gain = audioCtx.createGain();
        gain.gain.value = 0.5;
        gain.connect(masterGain);
        let source;
        if (s.type === 'sine') {
            source = audioCtx.createOscillator(); source.type = 'sine'; source.frequency.value = s.freq; source.connect(gain); source.start();
        } else {
            source = createNoise(s.type); source.connect(gain); source.start();
        }
        sources[idx] = {source, gain};
    }
    renderGrid();
}

function setVolume(idx, vol) {
    if (sources[idx]) sources[idx].gain.gain.value = vol / 100;
}

function setMaster() {
    masterGain.gain.value = document.getElementById('master-vol').value / 100;
}

function renderGrid() {
    document.getElementById('grid').innerHTML = SOUNDS.map((s, i) => {
        const active = !!sources[i];
        return `<div class="sound-card ${active ? 'active' : ''}" onclick="toggleSound(${i})">
            <span class="sound-icon">${s.icon}</span>
            <div class="sound-name">${s.name}</div>
            <input type="range" class="sound-slider" min="0" max="100" value="${active ? Math.round(sources[i].gain.gain.value * 100) : 50}" onclick="event.stopPropagation()" oninput="setVolume(${i}, this.value)">
            <div class="sound-vol">${active ? 'Playing' : 'Click to play'}</div>
        </div>`;
    }).join('');
}

document.addEventListener('DOMContentLoaded', renderGrid);
