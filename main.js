/* ==========================================================================
   AMUL ANIMATED — STREAMLINED SCROLL ENGINE
   ========================================================================== */

const TOTAL_FRAMES = 210;
const images = [];
let loadedCount = 0;
let currentFrame = 1;

const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');
const preloader = document.getElementById('preloader');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');

// 1. IMAGE PRELOADER TIMELINE
function preloadImages() {
  return new Promise((resolve) => {
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      const frameNum = String(i).padStart(3, '0');
      img.src = `/frames/ezgif-frame-${frameNum}.jpg`;
      
      img.onload = () => {
        loadedCount++;
        const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
        if (progressBar) progressBar.style.width = `${pct}%`;
        if (progressText) progressText.textContent = `${pct}% (${loadedCount} / ${TOTAL_FRAMES} frames)`;
        
        // Render the frame immediately if it matches the current frame
        if (i === currentFrame) {
          drawFrame(currentFrame);
        }
        
        if (loadedCount === TOTAL_FRAMES) {
          setTimeout(() => {
            if (preloader) preloader.classList.add('fade-out');
            document.body.style.overflow = 'auto';
            resolve();
          }, 800);
        }
      };
      
      img.onerror = (e) => {
        console.error(`Failed loading image: ${img.src}`, e);
      };
      
      images.push(img);
    }
  });
}

// 2. CANVAS ASPECT RATIO DRAWING
function resizeCanvas() {
  const pixelRatio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  
  canvas.width = rect.width * pixelRatio;
  canvas.height = rect.height * pixelRatio;
  ctx.scale(pixelRatio, pixelRatio);
  
  drawFrame(currentFrame);
}

function drawFrame(index) {
  if (images.length === 0 || !images[index - 1]) return;
  const img = images[index - 1];
  
  const rect = canvas.getBoundingClientRect();
  const cWidth = rect.width;
  const cHeight = rect.height;
  
  const imgWidth = img.width;
  const imgHeight = img.height;
  
  const imgRatio = imgWidth / imgHeight;
  const canvasRatio = cWidth / cHeight;
  
  let drawWidth, drawHeight, offsetX, offsetY;
  
  // Aspect Ratio Fit: Cover
  if (canvasRatio > imgRatio) {
    drawWidth = cWidth;
    drawHeight = cWidth / imgRatio;
    offsetX = 0;
    offsetY = (cHeight - drawHeight) / 2;
  } else {
    drawWidth = cHeight * imgRatio;
    drawHeight = cHeight;
    offsetX = (cWidth - drawWidth) / 2;
    offsetY = 0;
  }
  
  ctx.clearRect(0, 0, cWidth, cHeight);
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

// 3. SCROLL BINDING
function updateScrollProgress() {
  const scrollHeight = document.getElementById('scroll-container').offsetHeight;
  const scrollTop = window.scrollY;
  const scrollRange = scrollHeight - window.innerHeight;
  
  let pct = 0;
  if (scrollRange > 0) {
    pct = Math.min(Math.max(scrollTop / scrollRange, 0), 1);
  }
  
  // Fade out hero text smoothly, disappearing completely at 30% scroll
  const heroText = document.getElementById('scroll-hero-text');
  if (heroText) {
    const opacity = Math.max(0, 1 - (pct / 0.3));
    heroText.style.opacity = opacity;
    if (opacity === 0) {
      heroText.style.display = 'none';
    } else {
      heroText.style.display = 'flex';
    }
  }
  
  const frameIndex = Math.min(
    Math.max(Math.floor(pct * (TOTAL_FRAMES - 1)) + 1, 1),
    TOTAL_FRAMES
  );
  
  if (frameIndex !== currentFrame) {
    currentFrame = frameIndex;
    requestAnimationFrame(() => {
      drawFrame(currentFrame);
    });
  }
}

// 3.5 NAVBAR SCROLL & RESPONSIVE INTERACTION
function initializeNavbar() {
  const header = document.getElementById('main-header');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenuDrawer = document.getElementById('mobile-menu-drawer');
  const mobileMenuIcon = document.getElementById('mobile-menu-icon');
  
  // Transition transparent navbar to frosted-glass glass-panel on scroll
  function handleNavbarScroll() {
    if (!header) return;
    if (window.scrollY > 20) {
      header.classList.remove('bg-transparent');
      header.classList.add('glass-panel', 'shadow-sm');
    } else {
      header.classList.add('bg-transparent');
      header.classList.remove('glass-panel', 'shadow-sm');
    }
  }
  
  window.addEventListener('scroll', handleNavbarScroll);
  handleNavbarScroll(); // Initial run on mount
  
  // Mobile Hamburger Menu Action
  if (mobileMenuBtn && mobileMenuDrawer) {
    mobileMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      mobileMenuDrawer.classList.toggle('hidden');
      const isHidden = mobileMenuDrawer.classList.contains('hidden');
      mobileMenuIcon.textContent = isHidden ? 'menu' : 'close';
    });
    
    // Close mobile menu when a navigation item is clicked
    mobileMenuDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenuDrawer.classList.add('hidden');
        mobileMenuIcon.textContent = 'menu';
      });
    });
    
    // Close mobile menu if clicked outside
    document.addEventListener('click', (e) => {
      if (!mobileMenuDrawer.classList.contains('hidden') && !header.contains(e.target)) {
        mobileMenuDrawer.classList.add('hidden');
        mobileMenuIcon.textContent = 'menu';
      }
    });
  }
}

// 4. EVENT BINDING
function initializeEvents() {
  window.addEventListener('scroll', updateScrollProgress);
  window.addEventListener('resize', resizeCanvas);
}

// 5. BOOTSTRAP INITIALIZATION
function main() {
  preloadImages();
  initializeNavbar();
  initializeEvents();
  resizeCanvas();
  updateScrollProgress();
}

window.addEventListener('DOMContentLoaded', main);
