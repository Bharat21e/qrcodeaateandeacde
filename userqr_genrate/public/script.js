const qrCodeContainer = document.getElementById('qrCode');
const generateQrButton = document.getElementById('generateQr');
const container = document.querySelector('.container');
const btn = document.querySelector('.btn');

generateQrButton.addEventListener('click', async () => {
    const form = document.getElementById('employeeForm');
    const formData = new FormData(form);

    try {
        const response = await fetch('/save', {
            method: 'POST',
            body: formData,
        });

        const result = await response.json();

        if (result.success) {
            qrCodeContainer.innerHTML = "";

            const canvas = document.createElement('canvas');
            qrCodeContainer.appendChild(canvas);

            // Generate QR code with unique code
            QRCode.toCanvas(
                canvas,
                result.code, 
                function (error) {
                    if (error) {
                        console.error(error);
                        alert('Failed to generate QR code.');
                    } else {
                        alert(`Unique Code: ${result.code}\nQR Code generated successfully!\nFile saved at: ${result.filePath}`);
                    }
                }
            );
        } else {
            alert('Error saving data!');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred while saving data or generating the QR code.');
    }
    showQr();
});

function showQr() {
    container.style.display = 'none';
    
  
    btn.style.display = 'block';
}
