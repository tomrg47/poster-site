const canvas = document.getElementById('posterCanvas');
const ctx = canvas.getContext('2d');
const zoomInBtn = document.getElementById('zoomInBtn');
const zoomOutBtn = document.getElementById('zoomOutBtn');

const posterImg = new Image();
// IMPORTANT: Replace with your actual image filename
posterImg.src = 'assets/architecture.png'; 

// State variables for pan and zoom
let currentScale = 1;
let minScale = 0.1;
let maxScale = 5;
let offsetX = 0;
let offsetY = 0;

// Dragging state
let isDragging = false;
let startX = 0;
let startY = 0;

// Touch state for pinch zoom
let initialPinchDistance = null;

posterImg.onload = () => {
    initCanvas();
};

window.addEventListener('resize', initCanvas);

function initCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    // Calculate initial scale to fit image in view
    minScale = Math.min(canvas.width / posterImg.width, canvas.height / posterImg.height);
    currentScale = minScale;

    // Center the image
    offsetX = (canvas.width - posterImg.width * currentScale) / 2;
    offsetY = (canvas.height - posterImg.height * currentScale) / 2;

    draw();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.save();
    // Apply pan and zoom transformations
    ctx.translate(offsetX, offsetY);
    ctx.scale(currentScale, currentScale);
    
    // Draw the image at the origin (0,0) of the transformed canvas
    ctx.drawImage(posterImg, 0, 0);
    ctx.restore();
}

function updateZoom(newScale, pointerX, pointerY) {
    const oldScale = currentScale;
    currentScale = Math.max(minScale, Math.min(newScale, maxScale));

    // Adjust offsets so the zoom centers on the pointer
    offsetX = pointerX - (pointerX - offsetX) * (currentScale / oldScale);
    offsetY = pointerY - (pointerY - offsetY) * (currentScale / oldScale);

    draw();
}

// --- Mouse Events (Desktop Panning) ---
canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX - offsetX;
    startY = e.clientY - offsetY;
    canvas.style.cursor = 'grabbing';
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    offsetX = e.clientX - startX;
    offsetY = e.clientY - startY;
    draw();
});

window.addEventListener('mouseup', () => {
    isDragging = false;
    canvas.style.cursor = 'grab';
});

// --- Wheel Event (Desktop Zooming) ---
canvas.addEventListener('wheel', (e) => {
    e.preventDefault(); // Prevent page scrolling
    const zoomDirection = e.deltaY < 0 ? 1.1 : 0.9;
    const newScale = currentScale * zoomDirection;
    
    // Get pointer position relative to canvas
    const rect = canvas.getBoundingClientRect();
    const pointerX = e.clientX - rect.left;
    const pointerY = e.clientY - rect.top;

    updateZoom(newScale, pointerX, pointerY);
}, { passive: false });

// --- Touch Events (Mobile Panning and Pinch Zoom) ---
canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
        // Single touch: Pan
        isDragging = true;
        startX = e.touches[0].clientX - offsetX;
        startY = e.touches[0].clientY - offsetY;
    } else if (e.touches.length === 2) {
        // Double touch: Pinch zoom setup
        isDragging = false;
        initialPinchDistance = getPinchDistance(e.touches);
    }
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault(); // Prevent default mobile scrolling/refreshing while interacting

    if (isDragging && e.touches.length === 1) {
        offsetX = e.touches[0].clientX - startX;
        offsetY = e.touches[0].clientY - startY;
        draw();
    } else if (e.touches.length === 2 && initialPinchDistance) {
        const currentDistance = getPinchDistance(e.touches);
        const zoomFactor = currentDistance / initialPinchDistance;
        const newScale = currentScale * zoomFactor;

        // Calculate center point between the two touches
        const rect = canvas.getBoundingClientRect();
        const centerX = ((e.touches[0].clientX + e.touches[1].clientX) / 2) - rect.left;
        const centerY = ((e.touches[0].clientY + e.touches[1].clientY) / 2) - rect.top;

        updateZoom(newScale, centerX, centerY);
        initialPinchDistance = currentDistance; // Update for continuous smooth zooming
    }
}, { passive: false });

canvas.addEventListener('touchend', () => {
    isDragging = false;
    initialPinchDistance = null;
});

function getPinchDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
}

// --- Button Events ---
zoomInBtn.addEventListener('click', () => {
    // Zoom toward the center of the canvas
    updateZoom(currentScale * 1.2, canvas.width / 2, canvas.height / 2);
});

zoomOutBtn.addEventListener('click', () => {
    updateZoom(currentScale / 1.2, canvas.width / 2, canvas.height / 2);
});