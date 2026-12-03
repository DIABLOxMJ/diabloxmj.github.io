const logoDefault = "../sources/img/logo.png";
// 1. Initialisation du QR Code
    const qrCode = new QRCodeStyling({
        width: 2000,
        height: 2000,
        type: "canvas",
        data: "https://example.com",
		image: logoDefault,
        dotsOptions: {
            color: "#000000",
            type: "square"
        },
        backgroundOptions: {
            color: "#ffffff",
        },
        imageOptions: {
            crossOrigin: "anonymous",
            margin: 5
        }
    });

    // Affichage initial
    qrCode.append(document.getElementById("canvas"));

    // 2. Récupération des éléments du DOM
    const textInput = document.getElementById("text-input");
    const colorDots = document.getElementById("color-dots");
    const colorBg = document.getElementById("color-bg");
    const dotsStyle = document.getElementById("dots-style");
    const logoInput = document.getElementById("logo-input");
    const downloadBtn = document.getElementById("download-btn");

    // 3. Fonction de mise à jour en temps réel
    const updateQR = () => {
        qrCode.update({
            data: textInput.value || " ",
            dotsOptions: {
                color: colorDots.value,
                type: dotsStyle.value
            },
            backgroundOptions: {
                color: colorBg.value
            }
        });
    };

    // Écouteurs d'événements
    textInput.addEventListener("input", updateQR);
    colorDots.addEventListener("input", updateQR);
    colorBg.addEventListener("input", updateQR);
    dotsStyle.addEventListener("change", updateQR);

    // Gestion de l'upload du logo
    logoInput.addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                qrCode.update({ image: reader.result });
            };
            reader.readAsDataURL(file);
        } else {
            qrCode.update({ image: logoDefault });
        }
    });

    // 4. Téléchargement
    downloadBtn.addEventListener("click", () => {
        qrCode.download({ name: "diabloxmj_qrcode", extension: "png" });
    });