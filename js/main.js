// GRAM VIKAS PORTAL - INTERACTIVE JAVASCRIPT
// Handles sidebar navigation, weather simulation, mock OTP verification, and notification animations.

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initSidebarLinks();
  initWeatherSimulation();
  initNotifications();
  initMobileMenu();
});

// 1. Smooth scroll and active navbar highlight
function initNavbarScroll() {
  const navItems = document.querySelectorAll('.nav-item');
  
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

function scrollToSection(id) {
  const element = document.getElementById(id);
  if (element) {
    const offset = 100; // offset for sticky header
    const bodyRect = document.body.getBoundingClientRect().top;
    const elementRect = element.getBoundingClientRect().top;
    const elementPosition = elementRect - bodyRect;
    const offsetPosition = elementPosition - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  }
}

// 2. Sidebar Link Highlights & Actions
function initSidebarLinks() {
  const sidebarItems = document.querySelectorAll('.sidebar-menu-item');
  
  sidebarItems.forEach(item => {
    item.addEventListener('click', (e) => {
      sidebarItems.forEach(sib => sib.classList.remove('active'));
      item.classList.add('active');
      
      // If clicking weather, scroll to weather widget on mobile
      if (item.id === 'link-weather') {
        e.preventDefault();
        scrollToSection('weather-widget');
      } else if (item.id === 'link-crop' || item.id === 'link-market') {
        e.preventDefault();
        scrollToSection('services');
      } else if (item.id === 'link-helpline') {
        e.preventDefault();
        scrollToSection('footer');
      }
    });
  });
}

// 3. Dynamic Weather Simulation (Feels alive and real)
function initWeatherSimulation() {
  const tempElement = document.getElementById('temp-val');
  if (!tempElement) return;

  // Let's simulate minor temperature shifts every 12 seconds
  setInterval(() => {
    const currentTemp = parseInt(tempElement.textContent);
    const variation = Math.random() > 0.5 ? 1 : -1;
    let newTemp = currentTemp + variation;
    
    // Keep temperature between 28 and 36 for realism in Suryapura
    if (newTemp < 28) newTemp = 28;
    if (newTemp > 36) newTemp = 36;
    
    // Add subtle fade out/in effect using CSS style
    tempElement.style.opacity = '0.5';
    setTimeout(() => {
      tempElement.textContent = `${newTemp}°C`;
      tempElement.style.opacity = '1';
    }, 300);
  }, 12000);
}

// 4. Mock OTP Request & Interactive Form
let otpSent = false;
let resendTimer = 30;
let timerInterval;

function handleOTPSubmit(event) {
  event.preventDefault();
  
  const phoneInput = document.getElementById('phone');
  const submitBtn = document.getElementById('otp-submit-btn');
  const statusMsg = document.getElementById('otp-status-msg');
  const formRow = phoneInput.closest('.form-row');
  
  if (!phoneInput || !submitBtn || !statusMsg) return;
  
  const phoneNumber = phoneInput.value.trim();
  if (phoneNumber.length !== 10 || isNaN(phoneNumber)) {
    showStatus('कृपया एक सही 10-अंकीय मोबाइल नंबर दर्ज करें।', 'error');
    return;
  }

  if (!otpSent) {
    // Phase 1: Sending OTP
    phoneInput.disabled = true;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>भेजा जा रहा है...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;
    showStatus('ओटीपी अनुरोध भेजा जा रहा है...', 'info');

    setTimeout(() => {
      otpSent = true;
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<span>सत्यापित करें</span> <i class="fa-solid fa-check"></i>`;
      
      // Create and inject an OTP code verification input dynamically
      const otpGroup = document.createElement('div');
      otpGroup.className = 'form-group';
      otpGroup.id = 'otp-code-group';
      otpGroup.style.marginTop = '16px';
      otpGroup.style.opacity = '0';
      otpGroup.style.transition = 'all 0.4s ease';
      
      otpGroup.innerHTML = `
        <label class="form-label" for="otp-code">ओटीपी कोड दर्ज करें (4-अंक)</label>
        <div class="form-row">
          <input class="input-mobile" type="text" id="otp-code" placeholder="xxxx" maxlength="4" style="text-align: center; letter-spacing: 4px;" required>
          <span id="timer-label" style="align-self: center; font-size: 14px; font-weight: 600; color: var(--accent-orange); width: 80px; text-align: center;">00:30</span>
        </div>
      `;
      
      document.getElementById('otp-form').insertBefore(otpGroup, statusMsg);
      
      // Trigger smooth opacity animation
      setTimeout(() => {
        otpGroup.style.opacity = '1';
      }, 50);
      
      showStatus(`ओटीपी सफलतापूर्वक +91 ******${phoneNumber.slice(-4)} पर भेजा गया।`, 'success');
      
      // Start Countdown Timer
      startTimer();
    }, 1800);

  } else {
    // Phase 2: Verifying OTP
    const otpCodeInput = document.getElementById('otp-code');
    if (!otpCodeInput) return;
    
    const otpVal = otpCodeInput.value.trim();
    if (otpVal.length !== 4 || isNaN(otpVal)) {
      showStatus('कृपया 4-अंकीय ओटीपी दर्ज करें।', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>सत्यापन जारी है...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;
    
    setTimeout(() => {
      clearInterval(timerInterval);
      const otpCodeGroup = document.getElementById('otp-code-group');
      if (otpCodeGroup) otpCodeGroup.remove();
      
      phoneInput.disabled = false;
      phoneInput.value = '';
      otpSent = false;
      
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<span>ओटीपी प्राप्त करें</span> <i class="fa-solid fa-arrow-right"></i>`;
      
      showStatus('बधाई हो! आपका मोबाइल नंबर सत्यापित हो गया है। ग्राम पंचायत विभाग जल्द ही आपसे संपर्क करेगा।', 'success-bold');
    }, 1500);
  }
}

function startTimer() {
  resendTimer = 30;
  const timerLabel = document.getElementById('timer-label');
  
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    resendTimer--;
    if (timerLabel) {
      timerLabel.textContent = `00:${resendTimer < 10 ? '0' + resendTimer : resendTimer}`;
    }
    
    if (resendTimer <= 0) {
      clearInterval(timerInterval);
      if (timerLabel) {
        timerLabel.innerHTML = `<a href="javascript:void(0)" onclick="resendOTP()" style="color: var(--primary); text-decoration: underline;">पुनः भेजें</a>`;
      }
    }
  }, 1000);
}

function resendOTP() {
  const statusMsg = document.getElementById('otp-status-msg');
  showStatus('नया ओटीपी भेजा जा रहा है...', 'info');
  
  setTimeout(() => {
    startTimer();
    showStatus('एक नया ओटीपी सफलतापूर्वक भेज दिया गया है।', 'success');
  }, 1000);
}

function showStatus(msg, type) {
  const statusMsg = document.getElementById('otp-status-msg');
  if (!statusMsg) return;
  
  statusMsg.style.display = 'block';
  statusMsg.textContent = msg;
  
  if (type === 'error') {
    statusMsg.style.color = '#c0392b';
  } else if (type === 'success') {
    statusMsg.style.color = '#1e6b39';
  } else if (type === 'success-bold') {
    statusMsg.style.color = '#1b5e20';
    statusMsg.style.fontWeight = 'bold';
    statusMsg.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${msg}`;
  } else if (type === 'info') {
    statusMsg.style.color = '#0a66c2';
  }
}

// 5. Header Utilities - Notification & Profile Demo Action
function initNotifications() {
  const notifBtn = document.getElementById('notif-btn');
  const profileBtn = document.getElementById('profile-btn');
  
  if (notifBtn) {
    notifBtn.addEventListener('click', () => {
      // Remove badge
      const badge = notifBtn.querySelector('.notification-badge');
      if (badge) badge.style.display = 'none';
      
      alert('नवीनतम सूचना: डिजिटल साक्षरता शिविर का स्थान बदल गया है। अधिक जानकारी के लिए प्रमुख सेवाएं देखें।');
    });
  }
  
  if (profileBtn) {
    profileBtn.addEventListener('click', () => {
      alert('सूर्यापुरा ग्राम पंचायत पोर्टल पर आपका स्वागत है। वर्तमान में आप अतिथि के रूप में लॉग इन हैं।');
    });
  }
}

// 6. Mobile Responsive Menu Toggle
function initMobileMenu() {
  const mobileToggle = document.getElementById('mobile-toggle');
  const header = document.querySelector('header');
  const navLinks = document.querySelectorAll('.nav-item a');
  
  if (mobileToggle && header) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', !isExpanded);
      header.classList.toggle('nav-open');
    });
    
    // Close menu when clicking outside of it
    document.addEventListener('click', (e) => {
      if (header.classList.contains('nav-open') && !header.contains(e.target)) {
        header.classList.remove('nav-open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Close menu when a navigation link is clicked
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        header.classList.remove('nav-open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}
