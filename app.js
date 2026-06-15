// Variables de elementos HTML
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const btnCapturar = document.getElementById('btn-capturar');
const btnSumar = document.getElementById('btn-sumar');
const btnRestar = document.getElementById('btn-restar');
const btnReset = document.getElementById('btn-reset');
const txtDetectado = document.getElementById('numero-detectado');
const txtAcumulado = document.getElementById('valor-acumulado');

// Variables de estado del negocio
let valorAcumulado = 0;
let ultimoNumeroDetectado = null;

// 1. Encender la cámara automáticamente al cargar la página
navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
    .then(stream => {
        video.srcObject = stream;
    })
    .catch(err => {
        console.error("Error al acceder a la cámara: ", err);
        alert("No se pudo acceder a la cámara. Asegúrate de dar permisos.");
    });

// 2. Evento para capturar la fotografía y procesar OCR
btnCapturar.addEventListener('click', async () => {
    btnCapturar.disabled = true;
    txtDetectado.innerText = "Procesando imagen (Espere)...";
    
    // Configurar tamaño del canvas igual al video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    
    // Dibujar el frame actual del video en el canvas (foto invisible)
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Obtener la imagen en formato Base64
    const dataURL = canvas.toDataURL('image/jpeg');

    try {
        // Ejecutar Tesseract.js enfocado solo en números (whitelist)
        const result = await Tesseract.recognize(dataURL, 'eng', {
            tessedit_char_whitelist: '0123456789' 
        });

        // Limpiar el texto para asegurarnos que solo queden números
        const textoLimpio = result.data.text.replace(/[^0-9]/g, '');

        if (textoLimpio) {
            ultimoNumeroDetectado = parseInt(textoLimpio, 10);
            txtDetectado.innerText = ultimoNumeroDetectado;
            // Activar botones de operación
            btnSumar.disabled = false;
            btnRestar.disabled = false;
        } else {
            txtDetectado.innerText = "No se detectaron números.";
            ultimoNumeroDetectado = null;
        }
    } catch (error) {
        console.error(error);
        txtDetectado.innerText = "Error en el escaneo.";
    } finally {
        btnCapturar.disabled = false;
    }
});

// 3. Lógica matemática de los botones
btnSumar.addEventListener('click', () => {
    if (ultimoNumeroDetectado !== null) {
        valorAcumulado += ultimoNumeroDetectado;
        actualizarInterfaz();
    }
});

btnRestar.addEventListener('click', () => {
    if (ultimoNumeroDetectado !== null) {
        valorAcumulado -= ultimoNumeroDetectado;
        actualizarInterfaz();
    }
});

btnReset.addEventListener('click', () => {
    valorAcumulado = 0;
    ultimoNumeroDetectado = null;
    txtDetectado.innerText = "---";
    actualizarInterfaz();
});

function actualizarInterfaz() {
    txtAcumulado.innerText = valorAcumulado;
    // Deshabilitar botones hasta que se tome una nueva foto
    btnSumar.disabled = true;
    btnRestar.disabled = true;
}