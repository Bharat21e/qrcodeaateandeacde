const video = document.getElementById('qr-video');
const resultDisplay = document.getElementById('result');
const Audio = document.getElementById("audio");
const imageDiv = document.querySelector('.Image');
const line = document.querySelector(".line");
const img = document.querySelector(".img")
navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
    .then(stream => {
        video.srcObject = stream;
        video.play();
        requestAnimationFrame(scanQRCode);
    })
    .catch(err => console.error('Error accessing webcam:', err));

function scanQRCode() {
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imageData.data, canvas.width, canvas.height);

        if (decoded) {
            sendScannedData(decoded.data);
            return;
        }
    }
    requestAnimationFrame(scanQRCode);
}

function sendScannedData(data) {
    fetch('http://localhost:3000/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
    })
    .then(response => response.json())
    .then(result => {
        Audio.play();
        // img.innerHTML = `<img src="${result.imagePath}" style="max-width: 80% ;">`;
        img.src =result.imagePath
        resultDisplay.innerHTML = `NAME: ${result.name}<br>INCOMING TIME: ${result.incoming_time}<br>EXIT TIME: ${result.exit_time}`;
        video.style.display = 'none';          // Hides the video
        imageDiv.style.display = 'block'; 
        line.style.display = 'none';
             // Shows the image container
        refrese();
    });

    function refrese() {
        setTimeout(() => {
             location.reload();
         }, 1000);    }
}
