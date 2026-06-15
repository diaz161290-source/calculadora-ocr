const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const btnCapturar = document.getElementById('btn-capturar');
const btnGuardar = document.getElementById('btn-guardar');
const inputAnterior = document.getElementById('lectura-anterior');
const inputActual = document.getElementById('lectura-actual');
const txtConsumo = document.getElementById('consumo-total');
const historialContenedor = document.getElementById('historial');

// Mostrar fecha actual
document.getElementById('fecha-actual').innerText = new Date().toLocaleDateString('es-ES', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
});

// 1. Inicializar Cámara
navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
    .then(stream => video.srcObject = stream)
    .catch(err => alert("Error de cámara: " + err));

// 2. Proceso de Captura y OCR
btnCapturar.addEventListener('click', async () => {
    btnCapturar.disabled = true;
    btnCapturar.innerText = "⚡ PROCESANDO...";
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    try {
        const dataURL = canvas.toDataURL('image/jpeg');
        const result = await Tesseract.recognize(dataURL, 'eng', {
            tessedit_char_whitelist: '0123456789'
        });

        const numeroLimpio = result.data.text.replace(/[^0-9]/g, '');
        
        if (numeroLimpio) {
            inputActual.value = parseInt(numeroLimpio, 10);
            calcularConsumo();
        } else {
            alert("No se pudo leer el número. Intente de nuevo o escriba manualmente.");
        }
    } catch (error) {
        console.error(error);
    } finally {
        btnCapturar.disabled = false;
        btnCapturar.innerText = "📸 ESCANEAR MEDIDOR";
    }
});

// 3. Lógica de Cálculo
function calcularConsumo() {
    const anterior = parseFloat(inputAnterior.value) || 0;
    const actual = parseFloat(inputActual.value) || 0;
    const consumo = actual - anterior;

    txtConsumo.innerText = consumo;

    if (consumo < 0) {
        txtConsumo.classList.add('text-red-500');
        btnGuardar.disabled = true;
    } else {
        txtConsumo.classList.remove('text-red-500');
        btnGuardar.disabled = actual <= 0;
    }
}

// Escuchar cambios manuales
inputActual.addEventListener('input', calcularConsumo);
inputAnterior.addEventListener('input', calcularConsumo);

// 4. Guardar Registro
btnGuardar.addEventListener('click', () => {
    const registro = {
        fecha: new Date().toLocaleTimeString(),
        anterior: inputAnterior.value,
        actual: inputActual.value,
        consumo: txtConsumo.innerText
    };

    agregarAlHistorial(registro);
    
    // Preparar para la siguiente lectura
    inputAnterior.value = inputActual.value;
    inputActual.value = "";
    txtConsumo.innerText = "0";
    btnGuardar.disabled = true;
});

function agregarAlHistorial(reg) {
    const item = document.createElement('div');
    item.className = "bg-slate-800 p-3 rounded-lg flex justify-between border-l-4 border-green-500";
    item.innerHTML = `
        <span>${reg.fecha}</span>
        <span class="font-mono">Ant: ${reg.anterior} | Act: ${reg.actual}</span>
        <span class="font-bold text-blue-400">${reg.consumo} m³</span>
    `;
    historialContenedor.prepend(item);
}