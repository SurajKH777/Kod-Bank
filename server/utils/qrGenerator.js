const QRCode = require('qrcode');

/**
 * Generate a QR code as a Base64 Data URL for a given username
 */
async function generateQRCode(username) {
    const payload = JSON.stringify({
        app: 'KodBank',
        payTo: username,
        timestamp: new Date().toISOString(),
    });

    const dataURL = await QRCode.toDataURL(payload, {
        errorCorrectionLevel: 'H',
        type: 'image/png',
        quality: 1,
        margin: 2,
        color: {
            dark: '#0f172a',
            light: '#ffffff',
        },
        width: 300,
    });

    return dataURL;
}

module.exports = { generateQRCode };
