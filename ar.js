export class ARViewer {
    constructor(videoId, canvasId) {
        this.video = document.getElementById(videoId);
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.isRunning = false;
        this.design = null;
    }
    
    async start() {
        if (this.isRunning) return;
        
        try {
            // Get video stream
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });
            
            this.video.srcObject = stream;
            await this.video.play();
            
            // Set canvas size to match video
            this.canvas.width = this.video.videoWidth;
            this.canvas.height = this.video.videoHeight;
            
            this.isRunning = true;
            this.processFrame();
            
        } catch (error) {
            console.error('AR failed to start:', error);
            alert('Could not access camera. Please ensure you have granted permission.');
        }
    }
    
    stop() {
        this.isRunning = false;
        
        if (this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
            this.video.srcObject = null;
        }
    }
    
    processFrame() {
        if (!this.isRunning) return;
        
        // Draw video frame to canvas
        this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
        
        // If we have a design, render it in AR
        if (this.design) {
            this.renderDesignInAR();
        }
        
        // Continue processing frames
        requestAnimationFrame(() => this.processFrame());
    }
    
    renderDesignInAR() {
        // In a real implementation, this would:
        // 1. Detect surfaces/planes in the video feed
        // 2. Position the design appropriately
        // 3. Render the design with proper perspective
        
        // For this demo, we'll just draw simple rectangles
        this.ctx.strokeStyle = '#ff0000';
        this.ctx.lineWidth = 3;
        
        this.design.shapes.forEach(shape => {
            // Map design coordinates to screen coordinates
            const screenX = this.canvas.width * 0.5 + shape.position.x * 50;
            const screenY = this.canvas.height * 0.5 + shape.position.y * 50;
            const width = shape.size.width * 50;
            const height = shape.size.height * 50;
            
            this.ctx.strokeRect(
                screenX - width/2,
                screenY - height/2,
                width,
                height
            );
            
            // Label the shape
            this.ctx.fillStyle = '#ff0000';
            this.ctx.font = '16px Arial';
            this.ctx.fillText(
                shape.type,
                screenX - width/2,
                screenY - height/2 - 5
            );
        });
    }
    
    setDesign(design) {
        this.design = design;
    }
}