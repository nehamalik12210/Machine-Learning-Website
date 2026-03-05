/* ============================================
   ML Learning Platform - JavaScript
   ============================================ */

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initMobileMenu();
    initScrollAnimations();
    initSmoothScroll();
});

// Navbar scroll effect
function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Mobile menu toggle
function initMobileMenu() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');

    if (!menuBtn || !navLinks) return;

    menuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        menuBtn.classList.toggle('active');
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            menuBtn.classList.remove('active');
        });
    });
}

// Scroll animations using Intersection Observer
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right');

    if (animatedElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(el => observer.observe(el));
}

// Smooth scroll for anchor links
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const navHeight = document.getElementById('navbar')?.offsetHeight || 80;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ============================================
// Visualization Utilities
// ============================================

// Gradient Descent Visualization
class GradientDescentViz {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.width = options.width || 600;
        this.height = options.height || 400;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        this.learningRate = options.learningRate || 0.1;
        this.currentX = options.startX || 4;
        this.history = [this.currentX];
        this.isRunning = false;

        this.draw();
    }

    // Quadratic function f(x) = x^2
    f(x) {
        return x * x;
    }

    // Derivative f'(x) = 2x
    df(x) {
        return 2 * x;
    }

    // Convert coordinates to canvas
    toCanvasX(x) {
        return (x + 5) * (this.width / 10);
    }

    toCanvasY(y) {
        return this.height - (y + 1) * (this.height / 26);
    }

    draw() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        // Draw background grid
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 10; i++) {
            const x = i * (this.width / 10);
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.height);
            ctx.stroke();
        }
        for (let i = 0; i <= 10; i++) {
            const y = i * (this.height / 10);
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.width, y);
            ctx.stroke();
        }

        // Draw function curve
        ctx.strokeStyle = '#8b5cf6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = -5; x <= 5; x += 0.1) {
            const canvasX = this.toCanvasX(x);
            const canvasY = this.toCanvasY(this.f(x));
            if (x === -5) {
                ctx.moveTo(canvasX, canvasY);
            } else {
                ctx.lineTo(canvasX, canvasY);
            }
        }
        ctx.stroke();

        // Draw path history
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < this.history.length; i++) {
            const x = this.history[i];
            const canvasX = this.toCanvasX(x);
            const canvasY = this.toCanvasY(this.f(x));
            if (i === 0) {
                ctx.moveTo(canvasX, canvasY);
            } else {
                ctx.lineTo(canvasX, canvasY);
            }
        }
        ctx.stroke();

        // Draw current point
        const canvasX = this.toCanvasX(this.currentX);
        const canvasY = this.toCanvasY(this.f(this.currentX));

        // Glow effect
        const gradient = ctx.createRadialGradient(canvasX, canvasY, 0, canvasX, canvasY, 20);
        gradient.addColorStop(0, 'rgba(6, 182, 212, 0.8)');
        gradient.addColorStop(1, 'rgba(6, 182, 212, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(canvasX, canvasY, 20, 0, Math.PI * 2);
        ctx.fill();

        // Main point
        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.arc(canvasX, canvasY, 8, 0, Math.PI * 2);
        ctx.fill();

        // Draw labels
        ctx.fillStyle = '#94a3b8';
        ctx.font = '14px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`x = ${this.currentX.toFixed(3)}`, canvasX, canvasY - 25);
        ctx.fillText(`f(x) = ${this.f(this.currentX).toFixed(3)}`, canvasX, canvasY - 45);
    }

    step() {
        const gradient = this.df(this.currentX);
        this.currentX = this.currentX - this.learningRate * gradient;
        this.history.push(this.currentX);
        this.draw();
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;

        const animate = () => {
            if (!this.isRunning) return;
            if (Math.abs(this.currentX) > 0.001) {
                this.step();
                setTimeout(() => requestAnimationFrame(animate), 100);
            } else {
                this.isRunning = false;
            }
        };
        animate();
    }

    reset(startX = 4) {
        this.isRunning = false;
        this.currentX = startX;
        this.history = [startX];
        this.draw();
    }
}

// Neural Network Visualization
class NeuralNetworkViz {
    constructor(canvasId, layers = [3, 4, 4, 2]) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.layers = layers;
        this.width = 600;
        this.height = 400;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        this.neurons = this.createNeurons();
        this.animationFrame = 0;
        this.draw();
    }

    createNeurons() {
        const neurons = [];
        const layerSpacing = this.width / (this.layers.length + 1);

        this.layers.forEach((count, layerIndex) => {
            const layer = [];
            const neuronSpacing = this.height / (count + 1);

            for (let i = 0; i < count; i++) {
                layer.push({
                    x: layerSpacing * (layerIndex + 1),
                    y: neuronSpacing * (i + 1),
                    activation: Math.random()
                });
            }
            neurons.push(layer);
        });

        return neurons;
    }

    draw() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        // Draw connections
        for (let i = 0; i < this.neurons.length - 1; i++) {
            const currentLayer = this.neurons[i];
            const nextLayer = this.neurons[i + 1];

            currentLayer.forEach(neuron1 => {
                nextLayer.forEach(neuron2 => {
                    const weight = Math.random();
                    const alpha = 0.1 + weight * 0.3;
                    ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
                    ctx.lineWidth = 1 + weight;
                    ctx.beginPath();
                    ctx.moveTo(neuron1.x, neuron1.y);
                    ctx.lineTo(neuron2.x, neuron2.y);
                    ctx.stroke();
                });
            });
        }

        // Draw neurons
        this.neurons.forEach((layer, layerIndex) => {
            layer.forEach(neuron => {
                // Glow
                const gradient = ctx.createRadialGradient(
                    neuron.x, neuron.y, 0,
                    neuron.x, neuron.y, 25
                );
                const activation = neuron.activation;
                gradient.addColorStop(0, `rgba(139, 92, 246, ${activation * 0.5})`);
                gradient.addColorStop(1, 'rgba(139, 92, 246, 0)');
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(neuron.x, neuron.y, 25, 0, Math.PI * 2);
                ctx.fill();

                // Neuron circle
                ctx.fillStyle = `rgba(139, 92, 246, ${0.3 + activation * 0.7})`;
                ctx.strokeStyle = '#8b5cf6';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(neuron.x, neuron.y, 15, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            });
        });

        // Draw layer labels
        ctx.fillStyle = '#64748b';
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'center';
        const layerLabels = ['Input', ...Array(this.layers.length - 2).fill('Hidden'), 'Output'];
        this.neurons.forEach((layer, i) => {
            ctx.fillText(layerLabels[i], layer[0].x, this.height - 20);
        });
    }

    animate() {
        this.neurons.forEach(layer => {
            layer.forEach(neuron => {
                neuron.activation = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(this.animationFrame * 0.05 + neuron.x * 0.01 + neuron.y * 0.01));
            });
        });
        this.animationFrame++;
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// K-Means Clustering Visualization
class KMeansViz {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.width = 600;
        this.height = 400;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        this.k = 3;
        this.points = this.generatePoints(100);
        this.centroids = this.initCentroids();
        this.colors = ['#8b5cf6', '#06b6d4', '#ec4899', '#10b981', '#f59e0b'];

        this.draw();
    }

    generatePoints(n) {
        const points = [];
        const clusters = [
            { cx: 150, cy: 120, spread: 50 },
            { cx: 450, cy: 100, spread: 60 },
            { cx: 300, cy: 300, spread: 70 }
        ];

        for (let i = 0; i < n; i++) {
            const cluster = clusters[i % 3];
            points.push({
                x: cluster.cx + (Math.random() - 0.5) * cluster.spread * 2,
                y: cluster.cy + (Math.random() - 0.5) * cluster.spread * 2,
                cluster: -1
            });
        }
        return points;
    }

    initCentroids() {
        return [
            { x: 100, y: 100 },
            { x: 500, y: 100 },
            { x: 300, y: 350 }
        ];
    }

    assignClusters() {
        this.points.forEach(point => {
            let minDist = Infinity;
            let cluster = 0;

            this.centroids.forEach((centroid, i) => {
                const dist = Math.hypot(point.x - centroid.x, point.y - centroid.y);
                if (dist < minDist) {
                    minDist = dist;
                    cluster = i;
                }
            });

            point.cluster = cluster;
        });
    }

    updateCentroids() {
        this.centroids.forEach((centroid, i) => {
            const clusterPoints = this.points.filter(p => p.cluster === i);
            if (clusterPoints.length > 0) {
                centroid.x = clusterPoints.reduce((sum, p) => sum + p.x, 0) / clusterPoints.length;
                centroid.y = clusterPoints.reduce((sum, p) => sum + p.y, 0) / clusterPoints.length;
            }
        });
    }

    step() {
        this.assignClusters();
        this.updateCentroids();
        this.draw();
    }

    draw() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        // Draw points
        this.points.forEach(point => {
            const color = point.cluster >= 0 ? this.colors[point.cluster] : '#64748b';
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.7;
            ctx.beginPath();
            ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw centroids
        ctx.globalAlpha = 1;
        this.centroids.forEach((centroid, i) => {
            // Glow
            const gradient = ctx.createRadialGradient(
                centroid.x, centroid.y, 0,
                centroid.x, centroid.y, 30
            );
            gradient.addColorStop(0, this.colors[i]);
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(centroid.x, centroid.y, 30, 0, Math.PI * 2);
            ctx.fill();

            // Center cross
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(centroid.x - 10, centroid.y);
            ctx.lineTo(centroid.x + 10, centroid.y);
            ctx.moveTo(centroid.x, centroid.y - 10);
            ctx.lineTo(centroid.x, centroid.y + 10);
            ctx.stroke();
        });
    }

    reset() {
        this.points = this.generatePoints(100);
        this.centroids = this.initCentroids();
        this.draw();
    }
}

// Export for use in pages
window.MLVisualizations = {
    GradientDescentViz,
    NeuralNetworkViz,
    KMeansViz
};
