document.addEventListener('DOMContentLoaded', () => {
    const imageUpload = document.getElementById('image-upload');
    const fileNameSpan = document.getElementById('file-name');

    const fontSizeInput = document.getElementById('font-size');
    const fontColorInput = document.getElementById('font-color');
    const outlineColorInput = document.getElementById('outline-color');
    const fontFamilySelect = document.getElementById('font-family');
    const fontWeightSelect = document.getElementById('font-weight');
    const subtitleTextInput = document.getElementById('subtitle-text');
    const generateBtn = document.getElementById('generate-btn');
    const saveBtn = document.getElementById('save-btn');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    const successToast = document.getElementById('success-toast');
    const offscreenCanvas = document.createElement('canvas');
    const offscreenCtx = offscreenCanvas.getContext('2d');

    let image = null;

    const draw = (isFinal = false) => {
        if (!image) return;

        const text = subtitleTextInput.value;
        const lines = text.split('\n').filter(line => line.trim() !== '');
        
        const originalWidth = image.naturalWidth;
        const originalHeight = image.naturalHeight;

        const fontSize = parseInt(fontSizeInput.value);
        const fontLineHeight = fontSize * 1.5;

        const totalHeight = originalHeight + (lines.length > 1 ? (lines.length - 1) * fontLineHeight : 0);

        let scale = 1;
        const previewArea = document.querySelector('.preview-area');
        if (!isFinal) {
            scale = previewArea.clientWidth / originalWidth;
        }
        
        canvas.width = originalWidth * scale;
        canvas.height = totalHeight * scale;

        // Use an offscreen canvas to get a clean background slice
        offscreenCanvas.width = canvas.width;
        offscreenCanvas.height = canvas.height;
        offscreenCtx.drawImage(image, 0, 0, originalWidth * scale, originalHeight * scale);

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, originalWidth * scale, originalHeight * scale);

        if (lines.length === 0) return;

        const fontFamily = fontFamilySelect.value;
        const fontWeight = fontWeightSelect.value;
        const fontColor = fontColorInput.value;
        const outlineColor = outlineColorInput.value;
        ctx.font = `${fontWeight} ${fontSize * scale}px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 2 * scale;
        ctx.strokeStyle = outlineColor;

        const firstLineY = (originalHeight - fontLineHeight / 2) * scale;
        const backgroundSliceY = (originalHeight - fontLineHeight) * scale;
        const sliceHeight = fontLineHeight * scale;

        // Get the clean slice from the offscreen canvas
        const backgroundSlice = offscreenCtx.getImageData(0, backgroundSliceY, canvas.width, sliceHeight);

        // Draw first line on the main canvas
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, backgroundSliceY, canvas.width, sliceHeight);
        ctx.fillStyle = fontColor;
        ctx.strokeText(lines[0], canvas.width / 2, firstLineY);
        ctx.fillText(lines[0], canvas.width / 2, firstLineY);

        // Draw subsequent lines
        for (let i = 1; i < lines.length; i++) {
            const currentY = (originalHeight + (i - 1) * fontLineHeight) * scale;
            ctx.putImageData(backgroundSlice, 0, currentY);

            // Draw shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(0, currentY, canvas.width, sliceHeight);

            // Draw text
            const textY = currentY + sliceHeight / 2;
            ctx.fillStyle = fontColor;
            ctx.strokeText(lines[i], canvas.width / 2, textY);
            ctx.fillText(lines[i], canvas.width / 2, textY);
        }
    };

    imageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            fileNameSpan.textContent = file.name;
            const reader = new FileReader();
            reader.onload = (event) => {
                image = new Image();
                image.onload = () => {
                    draw();
                };
                image.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    const redrawOnChange = () => {
        if (image) {
            draw();
        }
    };

    [fontSizeInput, fontColorInput, outlineColorInput, fontFamilySelect, fontWeightSelect, subtitleTextInput].forEach(el => {
        el.addEventListener('input', redrawOnChange);
    });

    generateBtn.addEventListener('click', () => {
        if (!image) {
            alert('请先上传一张图片！');
            return;
        }
        draw(true);
        saveBtn.disabled = false;
        successToast.classList.add('show');
        setTimeout(() => {
            successToast.classList.remove('show');
            draw(false); // Redraw for preview after a delay
        }, 2000);
    });

    saveBtn.addEventListener('click', () => {
        if (saveBtn.disabled) return;
        const link = document.createElement('a');
        link.download = 'subtitle-image.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    });
});