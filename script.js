const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas
file.onchange = () => {
    change();
}

async function setAudioFromUrl(input, url, filename = "music.flac") {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch audio: ${response.status}`);

  const blob = await response.blob();
  const file = new File([blob], filename, {
    type: blob.type || "audio/mpeg",
  });

  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(file);

  input.files = dataTransfer.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
}


function change() {
    if(!file.files.length) return;
    audio.src = URL.createObjectURL(file.files[0]);
    document.getElementById('file').remove();
    document.getElementById('audio').hidden = false
    document.getElementById('fps').textContent = 'Press play to start'
    document.getElementById('uploadbtn').remove();
    document.getElementById('defaultbtn').remove();
    document.getElementById('selectfiletxt').remove();
    audio.play();
}

document.getElementById('defaultbtn').addEventListener("click", (e) => {
const audio = document.getElementById('file');
setAudioFromUrl(audio, 'music.flac', 'music.flac')
change();
});


let audioCtx;
let analyzer;
let data;
let frames = 0;
let secs = 0;

audio.onplay = () => { // upon playing the song
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio 
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 128; // scary fast fourier transform, the math that lets this happen

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        draw();
    }

    audioCtx.resume();
};

function draw() { // define a function called 'draw'
    frames++
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height); // clear any other rectangles

    const barWidth = canvas.width / data.length; // define a bar width
    ctx.fillStyle = "green";
    for (let i = 0; i < data.length*2; i++) { // loop through all frequencies in our data
        const height = (data[i] / 255) * canvas.height;
        ctx.fillStyle = `hsl(${i / data.length * 360 + 5}, 80%, 60%)`;
        analyzer.fftSize = 1024;
        analyzer.smoothingTimeConstant = 0.975;
        ctx.fillRect(
            i * barWidth,
            canvas.height - height,
            barWidth - 1,
            height
        ); // create one bar!
    }
    requestAnimationFrame(draw)
}

const fpstimeout = 100
setInterval(async function (){
    if (!audioCtx) return;
    let startFs = Date.now();
    let endFs = 0;
    let fps = 0;
    let diff = 0;
    setTimeout(await function() {
        endFs = Date.now();
    diff = parseInt(endFs-startFs);
    // console.log(buildFPS(diff, startFs, endFs, frames))
    fps = ((frames*1000)/diff)
    fps = Math.round((fps) * 100) / 100;
    frames = 0;
    document.getElementById('fps').textContent = `FPS: ${fps.toFixed(2)}`
    }, fpstimeout)
}, fpstimeout)

function buildFPS(diff, start, end, frames) {
    return {diff, start, end, frames}
}