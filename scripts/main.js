// Flazh Bengkel - Main JavaScript

// Mobile Menu Toggle
function toggleMobileMenu() {
  const navMenu = document.getElementById("navMenu");
  navMenu.classList.toggle("active");
}

// Close mobile menu when clicking outside
document.addEventListener("click", (event) => {
  const navMenu = document.getElementById("navMenu");
  const toggleButton = document.querySelector(".mobile-menu-toggle");

  if (!navMenu.contains(event.target) && !toggleButton.contains(event.target)) {
    navMenu.classList.remove("active");
  }
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  });
});

// Active navigation link highlighting
function setActiveNavLink() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach((link) => {
    link.classList.remove("active");
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
    }
  });
}

// Form validation helper
function validateForm(formId) {
  const form = document.getElementById(formId);
  if (!form) return false;

  const requiredFields = form.querySelectorAll("[required]");
  let isValid = true;

  requiredFields.forEach((field) => {
    if (!field.value.trim()) {
      field.style.borderColor = "var(--destructive)";
      isValid = false;
    } else {
      field.style.borderColor = "var(--border)";
    }
  });

  return isValid;
}

// Email validation
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Phone validation (Indonesian format)
function validatePhone(phone) {
  const phoneRegex = /^(\+62|62|0)[0-9]{9,13}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
}

// Show notification
function showNotification(message, type = "success") {
  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.textContent = message;
  notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${
          type === "success" ? "var(--primary)" : "var(--destructive)"
        };
        color: white;
        padding: 1rem 2rem;
        border-radius: var(--radius);
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 1001;
        animation: slideIn 0.3s ease;
    `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease";
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement("style");
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  setActiveNavLink();

  // Add loading animation to buttons
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      if (this.type === "submit") {
        this.style.opacity = "0.7";
        this.textContent = "Memproses...";
      }
    });
  });
});

// Loyalty Points Calculator
function calculateLoyaltyPoints(amount) {
  // 1 point for every 10,000 IDR spent
  return Math.floor(amount / 10000);
}

// Service price calculator
const servicePrices = {
  "servis-berkala": 150000,
  "ganti-oli": 80000,
  "tune-up": 200000,
  "perbaikan-mesin": 500000,
  "body-repair": 300000,
  "ganti-ban": 400000,
  "ac-service": 120000,
  "brake-service": 180000,
};

function calculateServicePrice(services) {
  let total = 0;
  services.forEach((service) => {
    if (servicePrices[service]) {
      total += servicePrices[service];
    }
  });
  return total;
}

// Format currency to Indonesian Rupiah
function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

// Date formatting for Indonesian locale
function formatDate(date) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}
