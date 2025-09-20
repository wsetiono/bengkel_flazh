// Reservation page specific JavaScript

let currentStep = 1;
let selectedServices = [];
let selectedTime = "";
let reservationData = {};

// Service prices
const reservationServicePrices = {
  "servis-berkala": 150000,
  "ganti-oli": 80000,
  "tune-up": 200000,
  "perbaikan-mesin": 500000,
  "body-repair": 300000,
  "ac-service": 120000,
};

// Function to show notification
function showNotification(message, type) {
  console.log(`Notification (${type}): ${message}`);
  // Implement actual notification logic here
}

// Initialize reservation page
document.addEventListener("DOMContentLoaded", () => {
  initializeReservation();
  populateYearOptions();
  setMinDate();
  setupServiceSelection();
  setupTimeSlotSelection();
  setupFormValidation();
});

function initializeReservation() {
  // Check if service is pre-selected from URL
  const urlParams = new URLSearchParams(window.location.search);
  const preSelectedService = urlParams.get("service");

  if (preSelectedService && reservationServicePrices[preSelectedService]) {
    setTimeout(() => {
      const serviceCheckbox = document.getElementById(preSelectedService);
      if (serviceCheckbox) {
        serviceCheckbox.checked = true;
        updateSelectedServices();
      }
    }, 100);
  }
}

function populateYearOptions() {
  const yearSelect = document.getElementById("vehicleYear");
  const currentYear = new Date().getFullYear();

  for (let year = currentYear; year >= 1990; year--) {
    const option = document.createElement("option");
    option.value = year;
    option.textContent = year;
    yearSelect.appendChild(option);
  }
}

function setMinDate() {
  const dateInput = document.getElementById("reservationDate");
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  dateInput.min = tomorrow.toISOString().split("T")[0];

  // Set max date to 30 days from now
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 30);
  dateInput.max = maxDate.toISOString().split("T")[0];
}

function setupServiceSelection() {
  const serviceCheckboxes = document.querySelectorAll('input[name="services"]');
  serviceCheckboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", updateSelectedServices);
  });
}

function setupTimeSlotSelection() {
  const timeSlots = document.querySelectorAll(".time-slot");
  timeSlots.forEach((slot) => {
    slot.addEventListener("click", function () {
      // Remove active class from all slots
      timeSlots.forEach((s) => s.classList.remove("active"));

      // Add active class to clicked slot
      this.classList.add("active");
      selectedTime = this.dataset.time;

      validateStep3();
    });
  });
}

function setupFormValidation() {
  // Real-time validation for required fields
  const requiredFields = document.querySelectorAll("[required]");
  requiredFields.forEach((field) => {
    field.addEventListener("input", () => {
      validateCurrentStep();
    });
    field.addEventListener("change", () => {
      validateCurrentStep();
    });
  });
}

function filterReservationServices(category) {
  const serviceOptions = document.querySelectorAll(".service-option");
  const categoryButtons = document.querySelectorAll(".category-btn");

  // Update active button
  categoryButtons.forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");

  // Filter service options
  serviceOptions.forEach((option) => {
    if (category === "all" || option.dataset.category === category) {
      option.style.display = "block";
    } else {
      option.style.display = "none";
    }
  });
}

function updateSelectedServices() {
  const checkboxes = document.querySelectorAll(
    'input[name="services"]:checked'
  );
  selectedServices = [];
  let total = 0;

  const selectedList = document.getElementById("selectedServicesList");
  selectedList.innerHTML = "";

  checkboxes.forEach((checkbox) => {
    const serviceId = checkbox.value;
    const serviceOption = checkbox.closest(".service-option");
    const serviceName = serviceOption.querySelector("h4").textContent;
    const servicePrice = Number.parseInt(serviceOption.dataset.price);

    selectedServices.push({
      id: serviceId,
      name: serviceName,
      price: servicePrice,
    });

    total += servicePrice;

    // Add to selected list
    const serviceItem = document.createElement("div");
    serviceItem.className = "selected-service-item";
    serviceItem.innerHTML = `
            <span>${serviceName}</span>
            <span>${formatCurrency(servicePrice)}</span>
        `;
    selectedList.appendChild(serviceItem);
  });

  document.getElementById("totalPrice").textContent = formatCurrency(total);

  // Enable/disable next button
  const nextButton = document.getElementById("step1Next");
  nextButton.disabled = selectedServices.length === 0;
}

function nextStep(step) {
  if (!validateCurrentStep()) {
    return;
  }

  // Hide current step
  document.getElementById(`step${currentStep}`).style.display = "none";

  // Show next step
  document.getElementById(`step${step}`).style.display = "block";

  // Update step indicator
  document
    .querySelector(`.step[data-step="${currentStep}"]`)
    .classList.remove("active");
  document.querySelector(`.step[data-step="${step}"]`).classList.add("active");

  currentStep = step;

  // Populate confirmation if going to step 4
  if (step === 4) {
    populateConfirmation();
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function prevStep(step) {
  // Hide current step
  document.getElementById(`step${currentStep}`).style.display = "none";

  // Show previous step
  document.getElementById(`step${step}`).style.display = "block";

  // Update step indicator
  document
    .querySelector(`.step[data-step="${currentStep}"]`)
    .classList.remove("active");
  document.querySelector(`.step[data-step="${step}"]`).classList.add("active");

  currentStep = step;

  // Scroll to top
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function validateCurrentStep() {
  switch (currentStep) {
    case 1:
      return validateStep1();
    case 2:
      return validateStep2();
    case 3:
      return validateStep3();
    default:
      return true;
  }
}

function validateStep1() {
  const isValid = selectedServices.length > 0;
  document.getElementById("step1Next").disabled = !isValid;
  return isValid;
}

function validateStep2() {
  const requiredFields = [
    "vehicleBrand",
    "vehicleModel",
    "vehicleYear",
    "vehiclePlate",
  ];
  let isValid = true;

  requiredFields.forEach((fieldId) => {
    const field = document.getElementById(fieldId);
    if (!field.value.trim()) {
      isValid = false;
    }
  });

  document.getElementById("step2Next").disabled = !isValid;
  return isValid;
}

function validateStep3() {
  const date = document.getElementById("reservationDate").value;
  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();

  const isValid = date && selectedTime && name && phone;
  document.getElementById("step3Next").disabled = !isValid;
  return isValid;
}

function populateConfirmation() {
  // Services
  const servicesHtml = selectedServices
    .map(
      (service) =>
        `<div class="confirm-item">
            <span>${service.name}</span>
            <span>${formatCurrency(service.price)}</span>
        </div>`
    )
    .join("");
  document.getElementById("confirmServices").innerHTML = servicesHtml;

  // Vehicle
  const vehicleHtml = `
        <div class="confirm-item">
            <span>Kendaraan:</span>
            <span>${document.getElementById("vehicleBrand").value} ${
    document.getElementById("vehicleModel").value
  } (${document.getElementById("vehicleYear").value})</span>
        </div>
        <div class="confirm-item">
            <span>Nomor Polisi:</span>
            <span>${document.getElementById("vehiclePlate").value}</span>
        </div>
        ${
          document.getElementById("vehicleColor").value
            ? `
        <div class="confirm-item">
            <span>Warna:</span>
            <span>${document.getElementById("vehicleColor").value}</span>
        </div>`
            : ""
        }
        ${
          document.getElementById("vehicleNotes").value
            ? `
        <div class="confirm-item">
            <span>Catatan:</span>
            <span>${document.getElementById("vehicleNotes").value}</span>
        </div>`
            : ""
        }
    `;
  document.getElementById("confirmVehicle").innerHTML = vehicleHtml;

  // Schedule
  const date = new Date(document.getElementById("reservationDate").value);
  const scheduleHtml = `
        <div class="confirm-item">
            <span>Tanggal:</span>
            <span>${formatDate(date)}</span>
        </div>
        <div class="confirm-item">
            <span>Waktu:</span>
            <span>${selectedTime} WIB</span>
        </div>
    `;
  document.getElementById("confirmSchedule").innerHTML = scheduleHtml;

  // Customer
  const customerHtml = `
        <div class="confirm-item">
            <span>Nama:</span>
            <span>${document.getElementById("customerName").value}</span>
        </div>
        <div class="confirm-item">
            <span>Telepon:</span>
            <span>${document.getElementById("customerPhone").value}</span>
        </div>
        ${
          document.getElementById("customerEmail").value
            ? `
        <div class="confirm-item">
            <span>Email:</span>
            <span>${document.getElementById("customerEmail").value}</span>
        </div>`
            : ""
        }
    `;
  document.getElementById("confirmCustomer").innerHTML = customerHtml;

  // Calculate totals
  const subtotal = selectedServices.reduce(
    (sum, service) => sum + service.price,
    0
  );
  const discount = Math.floor(subtotal * 0.2); // 20% discount
  const total = subtotal - discount;

  document.getElementById("confirmSubtotal").textContent =
    formatCurrency(subtotal);
  document.getElementById("confirmDiscount").textContent =
    formatCurrency(discount);
  document.getElementById("confirmTotal").textContent = formatCurrency(total);
}

function submitReservation() {
  // Collect all reservation data
  reservationData = {
    services: selectedServices,
    vehicle: {
      brand: document.getElementById("vehicleBrand").value,
      model: document.getElementById("vehicleModel").value,
      year: document.getElementById("vehicleYear").value,
      plate: document.getElementById("vehiclePlate").value,
      color: document.getElementById("vehicleColor").value,
      km: document.getElementById("vehicleKm").value,
      notes: document.getElementById("vehicleNotes").value,
    },
    schedule: {
      date: document.getElementById("reservationDate").value,
      time: selectedTime,
    },
    customer: {
      name: document.getElementById("customerName").value,
      phone: document.getElementById("customerPhone").value,
      email: document.getElementById("customerEmail").value,
    },
    pricing: {
      subtotal: selectedServices.reduce(
        (sum, service) => sum + service.price,
        0
      ),
      discount: Math.floor(
        selectedServices.reduce((sum, service) => sum + service.price, 0) * 0.2
      ),
      total:
        selectedServices.reduce((sum, service) => sum + service.price, 0) -
        Math.floor(
          selectedServices.reduce((sum, service) => sum + service.price, 0) *
            0.2
        ),
    },
    timestamp: new Date().toISOString(),
  };

  // Save to localStorage (in real app, this would be sent to server)
  const reservations = JSON.parse(
    localStorage.getItem("flazh-reservations") || "[]"
  );
  reservationData.id = "RES" + Date.now();
  reservations.push(reservationData);
  localStorage.setItem("flazh-reservations", JSON.stringify(reservations));

  // Show success message
  showNotification(
    "Reservasi berhasil dibuat! Kami akan menghubungi Anda untuk konfirmasi.",
    "success"
  );

  // Redirect to success page or reset form
  setTimeout(() => {
    if (
      confirm("Reservasi berhasil! Apakah Anda ingin membuat reservasi baru?")
    ) {
      location.reload();
    } else {
      window.location.href = "index.html";
    }
  }, 2000);
}

// Utility function to format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

// Utility function to format date
function formatDate(date) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

// Add CSS styles for reservation page
const reservationStyles = document.createElement("style");
reservationStyles.textContent = `
    .reservation-steps {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 2rem;
        margin-bottom: 3rem;
        flex-wrap: wrap;
    }
    
    .step {
        display: flex;
        flex-direction: column;
        align-items: center;
        opacity: 0.5;
        transition: opacity 0.3s ease;
    }
    
    .step.active {
        opacity: 1;
    }
    
    .step-number {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--muted);
        color: var(--muted-foreground);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        margin-bottom: 0.5rem;
        transition: all 0.3s ease;
    }
    
    .step.active .step-number {
        background: var(--primary);
        color: var(--primary-foreground);
    }
    
    .step-title {
        font-size: 0.9rem;
        font-weight: 600;
        text-align: center;
    }
    
    .reservation-container {
        max-width: 800px;
        margin: 0 auto;
    }
    
    .service-categories-horizontal {
        display: flex;
        gap: 1rem;
        margin-bottom: 2rem;
        flex-wrap: wrap;
        justify-content: center;
    }
    
    .services-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
    }
    
    .service-option {
        position: relative;
    }
    
    .service-option input[type="checkbox"] {
        position: absolute;
        opacity: 0;
        pointer-events: none;
    }
    
    .service-option label {
        display: block;
        padding: 1rem;
        border: 2px solid var(--border);
        border-radius: var(--radius);
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .service-option input[type="checkbox"]:checked + label {
        border-color: var(--primary);
        background: var(--primary);
        color: var(--primary-foreground);
    }
    
    .service-info h4 {
        margin-bottom: 0.5rem;
    }
    
    .service-info p {
        margin-bottom: 0.5rem;
        opacity: 0.8;
    }
    
    .service-info .price {
        font-weight: 700;
        font-size: 1.1rem;
    }
    
    .selected-services {
        background: var(--muted);
        padding: 1.5rem;
        border-radius: var(--radius);
        margin-top: 2rem;
    }
    
    .selected-service-item {
        display: flex;
        justify-content: space-between;
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--border);
    }
    
    .total-price {
        margin-top: 1rem;
        padding-top: 1rem;
        border-top: 2px solid var(--primary);
        font-size: 1.2rem;
    }
    
    .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
    }
    
    .time-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
        gap: 1rem;
        margin-top: 1rem;
    }
    
    .time-slot {
        padding: 1rem;
        text-align: center;
        border: 2px solid var(--border);
        border-radius: var(--radius);
        cursor: pointer;
        transition: all 0.3s ease;
        font-weight: 600;
    }
    
    .time-slot:hover {
        border-color: var(--primary);
    }
    
    .time-slot.active {
        background: var(--primary);
        color: var(--primary-foreground);
        border-color: var(--primary);
    }
    
    .time-slot.disabled {
        opacity: 0.5;
        cursor: not-allowed;
        background: var(--muted);
    }
    
    .customer-info {
        margin-top: 2rem;
        padding-top: 2rem;
        border-top: 1px solid var(--border);
    }
    
    .confirmation-section {
        margin-bottom: 2rem;
        padding: 1rem;
        background: var(--muted);
        border-radius: var(--radius);
    }
    
    .confirmation-section h4 {
        margin-bottom: 1rem;
        color: var(--primary);
    }
    
    .confirm-item {
        display: flex;
        justify-content: space-between;
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--border);
    }
    
    .confirm-item:last-child {
        border-bottom: none;
    }
    
    .total-summary {
        background: var(--card);
        padding: 1.5rem;
        border-radius: var(--radius);
        border: 2px solid var(--primary);
        margin-top: 2rem;
    }
    
    .summary-row {
        display: flex;
        justify-content: space-between;
        padding: 0.5rem 0;
    }
    
    .summary-row.discount {
        color: var(--secondary);
    }
    
    .summary-row.total {
        font-size: 1.2rem;
        font-weight: 700;
        border-top: 2px solid var(--primary);
        padding-top: 1rem;
        margin-top: 1rem;
    }
    
    .step-actions {
        display: flex;
        justify-content: space-between;
        margin-top: 3rem;
        gap: 1rem;
    }
    
    .step-actions .btn {
        flex: 1;
        max-width: 200px;
    }
    
    @media (max-width: 768px) {
        .reservation-steps {
            gap: 1rem;
        }
        
        .step-title {
            font-size: 0.8rem;
        }
        
        .form-row {
            grid-template-columns: 1fr;
        }
        
        .services-grid {
            grid-template-columns: 1fr;
        }
        
        .time-grid {
            grid-template-columns: repeat(2, 1fr);
        }
        
        .step-actions {
            flex-direction: column;
        }
        
        .step-actions .btn {
            max-width: none;
        }
    }
`;
document.head.appendChild(reservationStyles);
