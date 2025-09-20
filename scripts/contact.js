// Contact page specific JavaScript

// Initialize contact page
document.addEventListener("DOMContentLoaded", () => {
  initializeContactPage();
  setupFormValidation();
  setupContactAnimations();
});

function initializeContactPage() {
  // Pre-fill form if coming from other pages with parameters
  const urlParams = new URLSearchParams(window.location.search);
  const subject = urlParams.get("subject");
  const message = urlParams.get("message");

  if (subject) {
    const subjectSelect = document.getElementById("contactSubject");
    if (subjectSelect) {
      subjectSelect.value = subject;
    }
  }

  if (message) {
    const messageTextarea = document.getElementById("contactMessage");
    if (messageTextarea) {
      messageTextarea.value = decodeURIComponent(message);
    }
  }
}

function setupFormValidation() {
  const form = document.getElementById("contactForm");
  const inputs = form.querySelectorAll("input, select, textarea");

  inputs.forEach((input) => {
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => clearFieldError(input));
  });

  // Phone number formatting
  const phoneInput = document.getElementById("contactPhone");
  if (phoneInput) {
    phoneInput.addEventListener("input", formatPhoneNumber);
  }
}

function validateField(field) {
  const value = field.value.trim();
  let isValid = true;
  let errorMessage = "";

  // Remove existing error styling
  field.classList.remove("error");
  const existingError = field.parentNode.querySelector(".field-error");
  if (existingError) {
    existingError.remove();
  }

  // Required field validation
  if (field.hasAttribute("required") && !value) {
    isValid = false;
    errorMessage = "Field ini wajib diisi";
  }

  // Email validation
  if (field.type === "email" && value && !validateEmail(value)) {
    isValid = false;
    errorMessage = "Format email tidak valid";
  }

  // Phone validation
  if (field.type === "tel" && value && !validatePhone(value)) {
    isValid = false;
    errorMessage = "Format nomor telepon tidak valid";
  }

  // Show error if validation fails
  if (!isValid) {
    field.classList.add("error");
    const errorElement = document.createElement("div");
    errorElement.className = "field-error";
    errorElement.textContent = errorMessage;
    field.parentNode.appendChild(errorElement);
  }

  return isValid;
}

function clearFieldError(field) {
  field.classList.remove("error");
  const existingError = field.parentNode.querySelector(".field-error");
  if (existingError) {
    existingError.remove();
  }
}

function formatPhoneNumber(event) {
  let value = event.target.value.replace(/\D/g, "");

  // Ensure it starts with 08 or 62
  if (value.length > 0 && !value.startsWith("08") && !value.startsWith("62")) {
    if (value.startsWith("8")) {
      value = "0" + value;
    }
  }

  // Limit length
  if (value.length > 13) {
    value = value.substring(0, 13);
  }

  event.target.value = value;
}

function handleContactForm(event) {
  event.preventDefault();

  // Validate all fields
  const form = event.target;
  const inputs = form.querySelectorAll(
    "input[required], select[required], textarea[required]"
  );
  let isFormValid = true;

  inputs.forEach((input) => {
    if (!validateField(input)) {
      isFormValid = false;
    }
  });

  if (!isFormValid) {
    showNotification("Mohon lengkapi semua field yang wajib diisi", "error");
    return;
  }

  // Collect form data
  const formData = {
    name: document.getElementById("contactName").value,
    phone: document.getElementById("contactPhone").value,
    email: document.getElementById("contactEmail").value,
    subject: document.getElementById("contactSubject").value,
    vehicleInfo: document.getElementById("vehicleInfo").value,
    message: document.getElementById("contactMessage").value,
    consent: document.getElementById("contactConsent").checked,
    timestamp: new Date().toISOString(),
  };

  // Save to localStorage (in real app, this would be sent to server)
  const contacts = JSON.parse(localStorage.getItem("flazh-contacts") || "[]");
  formData.id = "CONTACT_" + Date.now();
  contacts.push(formData);
  localStorage.setItem("flazh-contacts", JSON.stringify(contacts));

  // Show success message
  showNotification(
    "Pesan berhasil dikirim! Kami akan menghubungi Anda segera.",
    "success"
  );

  // Reset form
  form.reset();

  // Optional: Send to WhatsApp
  setTimeout(() => {
    if (confirm("Apakah Anda ingin melanjutkan percakapan via WhatsApp?")) {
      const whatsappMessage = `Halo Flazh, saya ${formData.name}. ${formData.message}`;
      const whatsappUrl = `https://wa.me/6281234567890?text=${encodeURIComponent(
        whatsappMessage
      )}`;
      window.open(whatsappUrl, "_blank");
    }
  }, 2000);
}

function loadMap() {
  const mapContainer = document.querySelector(".map-container");
  const mapPlaceholder = document.querySelector(".map-placeholder");

  // Replace placeholder with embedded map
  mapContainer.innerHTML = `
        <iframe 
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3965.7461!2d106.8456!3d-6.2088!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNsKwMTInMzEuNyJTIDEwNsKwNTAnNDQuMiJF!5e0!3m2!1sen!2sid!4v1234567890"
            width="100%" 
            height="400" 
            style="border:0; border-radius: var(--radius);" 
            allowfullscreen="" 
            loading="lazy" 
            referrerpolicy="no-referrer-when-downgrade">
        </iframe>
    `;

  showNotification("Peta berhasil dimuat", "success");
}

function toggleContactFaq(element) {
  const faqItem = element.parentElement;
  const answer = faqItem.querySelector(".faq-answer");
  const toggle = element.querySelector(".faq-toggle");

  if (answer.style.display === "block") {
    answer.style.display = "none";
    toggle.textContent = "+";
    faqItem.classList.remove("active");
  } else {
    // Close all other FAQs
    document
      .querySelectorAll(".faq-answer")
      .forEach((a) => (a.style.display = "none"));
    document
      .querySelectorAll(".faq-toggle")
      .forEach((t) => (t.textContent = "+"));
    document
      .querySelectorAll(".faq-item")
      .forEach((item) => item.classList.remove("active"));

    answer.style.display = "block";
    toggle.textContent = "-";
    faqItem.classList.add("active");
  }
}

function setupContactAnimations() {
  // Intersection Observer for animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("animate-in");
      }
    });
  }, observerOptions);

  // Observe elements for animation
  const animateElements = document.querySelectorAll(
    ".contact-method, .transport-method, .emergency-service"
  );
  animateElements.forEach((element, index) => {
    element.style.animationDelay = `${index * 0.1}s`;
    observer.observe(element);
  });
}

// Utility functions
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePhone(phone) {
  const phoneRegex = /^(08|62)[0-9]{9,12}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
}

function showNotification(message, type) {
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
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// Add CSS styles for contact page
const contactStyles = document.createElement("style");
contactStyles.textContent = `
    .contact-method {
        text-align: center;
        padding: 2rem;
        transition: transform 0.3s ease;
    }
    
    .contact-method:hover {
        transform: translateY(-5px);
    }
    
    .contact-icon {
        font-size: 3rem;
        margin-bottom: 1rem;
    }
    
    .contact-method h4 {
        color: var(--primary);
        margin-bottom: 1rem;
    }
    
    .contact-method p {
        margin-bottom: 0.5rem;
    }
    
    .contact-hours {
        font-size: 0.9rem;
        color: var(--muted-foreground);
        margin-bottom: 1.5rem !important;
    }
    
    .contact-form-container {
        max-width: 800px;
        margin: 0 auto;
        background: var(--card);
        padding: 3rem;
        border-radius: var(--radius);
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .form-header {
        text-align: center;
        margin-bottom: 3rem;
    }
    
    .form-header h2 {
        color: var(--primary);
        margin-bottom: 1rem;
    }
    
    .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
    }
    
    .checkbox-label {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
        font-size: 0.9rem;
    }
    
    .checkbox-label input[type="checkbox"] {
        width: auto;
        margin: 0;
    }
    
    .btn-large {
        width: 100%;
        padding: 1rem 2rem;
        font-size: 1.1rem;
        font-weight: 600;
    }
    
    .field-error {
        color: var(--destructive);
        font-size: 0.8rem;
        margin-top: 0.25rem;
    }
    
    .form-input.error,
    .form-select.error,
    .form-textarea.error {
        border-color: var(--destructive);
    }
    
    .location-container {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 3rem;
        align-items: start;
    }
    
    .location-details h3 {
        color: var(--primary);
        margin-bottom: 2rem;
        font-size: 1.8rem;
    }
    
    .location-item {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        margin-bottom: 2rem;
    }
    
    .location-icon {
        font-size: 1.5rem;
        flex-shrink: 0;
        margin-top: 0.25rem;
    }
    
    .location-actions {
        display: flex;
        gap: 1rem;
        margin-top: 2rem;
    }
    
    .map-container {
        background: var(--muted);
        border-radius: var(--radius);
        overflow: hidden;
        min-height: 400px;
    }
    
    .map-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 400px;
        text-align: center;
        padding: 2rem;
    }
    
    .map-icon {
        font-size: 4rem;
        margin-bottom: 1rem;
        opacity: 0.7;
    }
    
    .map-placeholder h4 {
        color: var(--primary);
        margin-bottom: 1rem;
    }
    
    .transport-method {
        text-align: center;
        padding: 2rem;
    }
    
    .transport-icon {
        font-size: 3rem;
        margin-bottom: 1rem;
    }
    
    .transport-method h4 {
        color: var(--primary);
        margin-bottom: 1rem;
    }
    
    .transport-directions {
        list-style: none;
        text-align: left;
    }
    
    .transport-directions li {
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--border);
        font-size: 0.9rem;
    }
    
    .transport-directions li:last-child {
        border-bottom: none;
    }
    
    .emergency-contact {
        text-align: center;
        max-width: 1000px;
        margin: 0 auto;
    }
    
    .emergency-header {
        margin-bottom: 3rem;
    }
    
    .emergency-header h2 {
        color: var(--destructive);
        margin-bottom: 1rem;
        font-size: 2.5rem;
    }
    
    .emergency-header p {
        font-size: 1.2rem;
        color: var(--muted-foreground);
    }
    
    .emergency-services {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 2rem;
    }
    
    .emergency-service {
        background: var(--card);
        padding: 2rem;
        border-radius: var(--radius);
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        border: 2px solid var(--destructive);
        transition: transform 0.3s ease;
    }
    
    .emergency-service:hover {
        transform: translateY(-5px);
    }
    
    .emergency-icon {
        font-size: 3rem;
        margin-bottom: 1rem;
    }
    
    .emergency-service h4 {
        color: var(--destructive);
        margin-bottom: 1rem;
    }
    
    .emergency-service p {
        margin-bottom: 1.5rem;
        color: var(--muted-foreground);
    }
    
    .faq-contact {
        max-width: 800px;
        margin: 0 auto;
    }
    
    .faq-item {
        border: 1px solid var(--border);
        border-radius: var(--radius);
        margin-bottom: 1rem;
        overflow: hidden;
        transition: all 0.3s ease;
    }
    
    .faq-item.active {
        border-color: var(--primary);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }
    
    .faq-question {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.5rem;
        background: var(--card);
        cursor: pointer;
        font-weight: 600;
        transition: background-color 0.3s ease;
    }
    
    .faq-question:hover {
        background: var(--muted);
    }
    
    .faq-toggle {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--primary);
        transition: transform 0.3s ease;
    }
    
    .faq-item.active .faq-toggle {
        transform: rotate(45deg);
    }
    
    .faq-answer {
        display: none;
        padding: 1.5rem;
        background: var(--background);
        border-top: 1px solid var(--border);
        animation: fadeIn 0.3s ease;
    }
    
    .animate-in {
        animation: slideInUp 0.6s ease forwards;
    }
    
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    /* Responsive Design */
    @media (max-width: 768px) {
        .contact-form-container {
            padding: 2rem;
        }
        
        .form-row {
            grid-template-columns: 1fr;
        }
        
        .location-container {
            grid-template-columns: 1fr;
            gap: 2rem;
        }
        
        .location-actions {
            flex-direction: column;
        }
        
        .emergency-services {
            grid-template-columns: 1fr;
        }
        
        .emergency-header h2 {
            font-size: 2rem;
        }
        
        .transport-directions {
            text-align: center;
        }
    }
    
    @media (max-width: 480px) {
        .contact-form-container {
            padding: 1.5rem;
        }
        
        .emergency-service {
            padding: 1.5rem;
        }
        
        .location-item {
            flex-direction: column;
            text-align: center;
            gap: 0.5rem;
        }
        
        .location-icon {
            margin-top: 0;
        }
    }
`;
document.head.appendChild(contactStyles);
