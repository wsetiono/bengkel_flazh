// Loyalty page specific JavaScript

let currentUser = null;
let loyaltyData = {
  points: 0,
  tier: "Silver",
  totalEarned: 0,
  totalRedeemed: 0,
  totalTransactions: 0,
  history: [],
  memberSince: new Date().getFullYear(),
};

// Initialize loyalty page
document.addEventListener("DOMContentLoaded", () => {
  checkLoginStatus();
  initializeLoyaltyPage();
});

function initializeLoyaltyPage() {
  // Check if user is already logged in
  const savedUser = localStorage.getItem("flazh-loyalty-user");
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    loadUserData();
    showMemberDashboard();
  }
}

function checkLoginStatus() {
  const savedUser = localStorage.getItem("flazh-loyalty-user");
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    showMemberDashboard();
  }
}

function showAuthTab(tab) {
  const tabs = document.querySelectorAll(".auth-tab");
  const forms = document.querySelectorAll(".auth-form");

  tabs.forEach((t) => t.classList.remove("active"));
  forms.forEach((f) => (f.style.display = "none"));

  document
    .querySelector(`[onclick="showAuthTab('${tab}')"]`)
    .classList.add("active");
  document.getElementById(`${tab}Form`).style.display = "block";
}

function handleLogin(event) {
  event.preventDefault();

  const phone = document.getElementById("loginPhone").value;
  const password = document.getElementById("loginPassword").value;

  // Simple validation (in real app, this would be server-side)
  const users = JSON.parse(localStorage.getItem("flazh-loyalty-users") || "{}");
  const user = users[phone];

  if (user && user.password === password) {
    currentUser = user;
    localStorage.setItem("flazh-loyalty-user", JSON.stringify(user));
    loadUserData();
    showMemberDashboard();
    showNotification("Login berhasil! Selamat datang kembali.", "success");
  } else {
    showNotification("Nomor telepon atau password salah.", "error");
  }
}

function handleRegister(event) {
  event.preventDefault();

  const name = document.getElementById("registerName").value;
  const phone = document.getElementById("registerPhone").value;
  const email = document.getElementById("registerEmail").value;
  const password = document.getElementById("registerPassword").value;

  // Check if user already exists
  const users = JSON.parse(localStorage.getItem("flazh-loyalty-users") || "{}");
  if (users[phone]) {
    showNotification("Nomor telepon sudah terdaftar.", "error");
    return;
  }

  // Create new user
  const newUser = {
    name: name,
    phone: phone,
    email: email,
    password: password,
    points: 100, // Welcome bonus
    tier: "Silver",
    totalEarned: 100,
    totalRedeemed: 0,
    totalTransactions: 0,
    memberSince: new Date().getFullYear(),
    history: [
      {
        id: "WELCOME",
        type: "earned",
        points: 100,
        description: "Bonus selamat datang",
        date: new Date().toISOString(),
      },
    ],
  };

  users[phone] = newUser;
  localStorage.setItem("flazh-loyalty-users", JSON.stringify(users));

  currentUser = newUser;
  localStorage.setItem("flazh-loyalty-user", JSON.stringify(newUser));

  loadUserData();
  showMemberDashboard();
  showNotification(
    "Pendaftaran berhasil! Anda mendapat 100 poin bonus.",
    "success"
  );
}

function showMemberDashboard() {
  document.getElementById("authSection").style.display = "none";
  document.getElementById("memberDashboard").style.display = "block";

  updateDashboardData();
}

function loadUserData() {
  if (!currentUser) return;

  loyaltyData = {
    points: currentUser.points || 0,
    tier: currentUser.tier || "Silver",
    totalEarned: currentUser.totalEarned || 0,
    totalRedeemed: currentUser.totalRedeemed || 0,
    totalTransactions: currentUser.totalTransactions || 0,
    history: currentUser.history || [],
    memberSince: currentUser.memberSince || new Date().getFullYear(),
  };
}

function updateDashboardData() {
  if (!currentUser) return;

  document.getElementById("memberName").textContent = currentUser.name;
  document.getElementById("pointsBalance").textContent =
    loyaltyData.points.toLocaleString();
  document.getElementById("pointsValue").textContent = formatCurrency(
    loyaltyData.points * 1000
  ); // 1 point = Rp 1000
  document.getElementById(
    "memberTier"
  ).textContent = `${loyaltyData.tier} Member`;
  document.getElementById("memberSince").textContent = loyaltyData.memberSince;

  // Update profile form
  document.getElementById("profileName").value = currentUser.name || "";
  document.getElementById("profilePhone").value = currentUser.phone || "";
  document.getElementById("profileEmail").value = currentUser.email || "";
  document.getElementById("profileBirthdate").value =
    currentUser.birthdate || "";

  // Update stats
  document.getElementById("totalEarned").textContent =
    loyaltyData.totalEarned.toLocaleString();
  document.getElementById("totalRedeemed").textContent =
    loyaltyData.totalRedeemed.toLocaleString();
  document.getElementById("totalTransactions").textContent =
    loyaltyData.totalTransactions.toLocaleString();
  document.getElementById("currentTier").textContent = loyaltyData.tier;

  updateHistoryList();
}

function showSection(section) {
  // Hide all sections
  const sections = document.querySelectorAll(".loyalty-section");
  sections.forEach((s) => (s.style.display = "none"));

  // Show selected section
  const targetSection = document.getElementById(`${section}Section`);
  if (targetSection) {
    targetSection.style.display = "block";
  }

  // Scroll to section
  targetSection.scrollIntoView({ behavior: "smooth" });
}

function redeemReward(rewardId, pointsCost) {
  if (!currentUser) {
    showNotification("Silakan login terlebih dahulu.", "error");
    return;
  }

  if (loyaltyData.points < pointsCost) {
    showNotification("Poin Anda tidak mencukupi.", "error");
    return;
  }

  if (
    confirm(
      `Apakah Anda yakin ingin menukar ${pointsCost} poin untuk reward ini?`
    )
  ) {
    // Deduct points
    loyaltyData.points -= pointsCost;
    loyaltyData.totalRedeemed += pointsCost;

    // Add to history
    const rewardNames = {
      discount10: "Diskon 10%",
      discount20: "Diskon 20%",
      "free-wash": "Cuci Mobil Gratis",
      "free-oil": "Ganti Oli Gratis",
      merchandise: "Merchandise Flazh",
      "premium-service": "Servis Premium",
    };

    loyaltyData.history.unshift({
      id: `REDEEM_${Date.now()}`,
      type: "redeemed",
      points: pointsCost,
      description: `Tukar ${rewardNames[rewardId]}`,
      date: new Date().toISOString(),
    });

    // Update user data
    currentUser.points = loyaltyData.points;
    currentUser.totalRedeemed = loyaltyData.totalRedeemed;
    currentUser.history = loyaltyData.history;

    // Save to localStorage
    const users = JSON.parse(
      localStorage.getItem("flazh-loyalty-users") || "{}"
    );
    users[currentUser.phone] = currentUser;
    localStorage.setItem("flazh-loyalty-users", JSON.stringify(users));
    localStorage.setItem("flazh-loyalty-user", JSON.stringify(currentUser));

    updateDashboardData();
    showNotification(
      `Berhasil menukar ${rewardNames[rewardId]}! Kode voucher akan dikirim via WhatsApp.`,
      "success"
    );
  }
}

function updateHistoryList() {
  const historyList = document.getElementById("historyList");
  if (!historyList) return;

  historyList.innerHTML = "";

  if (loyaltyData.history.length === 0) {
    historyList.innerHTML =
      '<p class="no-history">Belum ada riwayat transaksi.</p>';
    return;
  }

  loyaltyData.history.forEach((item) => {
    const historyItem = document.createElement("div");
    historyItem.className = `history-item ${item.type}`;
    historyItem.innerHTML = `
            <div class="history-info">
                <div class="history-description">${item.description}</div>
                <div class="history-date">${formatDate(
                  new Date(item.date)
                )}</div>
            </div>
            <div class="history-points ${item.type}">
                ${item.type === "earned" ? "+" : "-"}${item.points} poin
            </div>
        `;
    historyList.appendChild(historyItem);
  });
}

function filterHistory(type) {
  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");

  const historyItems = document.querySelectorAll(".history-item");
  historyItems.forEach((item) => {
    if (type === "all" || item.classList.contains(type)) {
      item.style.display = "flex";
    } else {
      item.style.display = "none";
    }
  });
}

function logout() {
  if (confirm("Apakah Anda yakin ingin keluar?")) {
    localStorage.removeItem("flazh-loyalty-user");
    currentUser = null;
    loyaltyData = {
      points: 0,
      tier: "Silver",
      totalEarned: 0,
      totalRedeemed: 0,
      totalTransactions: 0,
      history: [],
      memberSince: new Date().getFullYear(),
    };

    document.getElementById("authSection").style.display = "block";
    document.getElementById("memberDashboard").style.display = "none";

    // Hide all sections
    const sections = document.querySelectorAll(".loyalty-section");
    sections.forEach((s) => (s.style.display = "none"));

    showNotification("Anda telah keluar dari akun.", "success");
  }
}

function toggleFaq(element) {
  const faqItem = element.parentElement;
  const answer = faqItem.querySelector(".faq-answer");
  const toggle = element.querySelector(".faq-toggle");

  if (answer.style.display === "block") {
    answer.style.display = "none";
    toggle.textContent = "+";
  } else {
    // Close all other FAQs
    document
      .querySelectorAll(".faq-answer")
      .forEach((a) => (a.style.display = "none"));
    document
      .querySelectorAll(".faq-toggle")
      .forEach((t) => (t.textContent = "+"));

    answer.style.display = "block";
    toggle.textContent = "-";
  }
}

// Profile form submission
document.addEventListener("DOMContentLoaded", () => {
  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    profileForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!currentUser) return;

      // Update user data
      currentUser.name = document.getElementById("profileName").value;
      currentUser.email = document.getElementById("profileEmail").value;
      currentUser.birthdate = document.getElementById("profileBirthdate").value;

      // Save to localStorage
      const users = JSON.parse(
        localStorage.getItem("flazh-loyalty-users") || "{}"
      );
      users[currentUser.phone] = currentUser;
      localStorage.setItem("flazh-loyalty-users", JSON.stringify(users));
      localStorage.setItem("flazh-loyalty-user", JSON.stringify(currentUser));

      updateDashboardData();
      showNotification("Profil berhasil diperbarui!", "success");
    });
  }
});

// Utility functions
function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date) {
  return new Intl.DateTimeFormat("id-ID", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function showNotification(message, type) {
  // Create notification element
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

// Add CSS styles for loyalty page
const loyaltyStyles = document.createElement("style");
loyaltyStyles.textContent = `
    .loyalty-dashboard {
        max-width: 800px;
        margin: 0 auto;
    }
    
    .auth-section {
        background: var(--card);
        border-radius: var(--radius);
        padding: 2rem;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .auth-tabs {
        display: flex;
        margin-bottom: 2rem;
        border-bottom: 2px solid var(--border);
    }
    
    .auth-tab {
        flex: 1;
        padding: 1rem;
        background: none;
        border: none;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .auth-tab.active {
        color: var(--primary);
        border-bottom: 2px solid var(--primary);
    }
    
    .points-overview {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
        margin-bottom: 2rem;
    }
    
    .points-card {
        background: linear-gradient(135deg, var(--primary) 0%, #0f3a47 100%);
        color: var(--primary-foreground);
        padding: 2rem;
        border-radius: var(--radius);
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .points-icon {
        font-size: 3rem;
    }
    
    .points-balance {
        font-size: 2.5rem;
        font-weight: 700;
        margin: 0.5rem 0;
    }
    
    .member-info {
        background: var(--card);
        padding: 2rem;
        border-radius: var(--radius);
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .member-details {
        margin: 1rem 0;
    }
    
    .member-tier {
        display: inline-block;
        background: var(--secondary);
        color: var(--secondary-foreground);
        padding: 0.5rem 1rem;
        border-radius: var(--radius);
        font-weight: 600;
        margin-bottom: 0.5rem;
    }
    
    .quick-actions {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
        margin-top: 2rem;
    }
    
    .action-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
        padding: 1.5rem;
        background: var(--card);
        border: 2px solid var(--border);
        border-radius: var(--radius);
        cursor: pointer;
        transition: all 0.3s ease;
        text-decoration: none;
        color: var(--foreground);
    }
    
    .action-btn:hover {
        border-color: var(--primary);
        transform: translateY(-2px);
    }
    
    .action-icon {
        font-size: 2rem;
    }
    
    .earn-method {
        text-align: center;
    }
    
    .earn-icon {
        font-size: 3rem;
        margin-bottom: 1rem;
    }
    
    .earn-example {
        background: var(--muted);
        padding: 0.5rem;
        border-radius: var(--radius);
        font-size: 0.9rem;
        margin-top: 1rem;
    }
    
    .reward-item {
        text-align: center;
        position: relative;
    }
    
    .reward-image {
        font-size: 4rem;
        margin-bottom: 1rem;
    }
    
    .reward-points {
        font-size: 1.2rem;
        font-weight: 700;
        color: var(--primary);
        margin: 1rem 0;
    }
    
    .history-container {
        max-width: 600px;
        margin: 0 auto;
    }
    
    .history-filters {
        display: flex;
        gap: 1rem;
        margin-bottom: 2rem;
        justify-content: center;
    }
    
    .filter-btn {
        padding: 0.75rem 1.5rem;
        border: 2px solid var(--border);
        background: var(--card);
        border-radius: var(--radius);
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .filter-btn.active {
        background: var(--primary);
        color: var(--primary-foreground);
        border-color: var(--primary);
    }
    
    .history-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        border-bottom: 1px solid var(--border);
        background: var(--card);
        margin-bottom: 0.5rem;
        border-radius: var(--radius);
    }
    
    .history-points.earned {
        color: var(--primary);
        font-weight: 700;
    }
    
    .history-points.redeemed {
        color: var(--secondary);
        font-weight: 700;
    }
    
    .history-date {
        font-size: 0.9rem;
        color: var(--muted-foreground);
    }
    
    .profile-container {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 2rem;
    }
    
    .member-stats {
        height: fit-content;
    }
    
    .stat-item {
        display: flex;
        justify-content: space-between;
        padding: 0.75rem 0;
        border-bottom: 1px solid var(--border);
    }
    
    .stat-item:last-child {
        border-bottom: none;
    }
    
    .stat-value {
        font-weight: 700;
        color: var(--primary);
    }
    
    .tier-card {
        text-align: center;
        position: relative;
    }
    
    .tier-badge {
        position: absolute;
        top: -10px;
        left: 50%;
        transform: translateX(-50%);
        padding: 0.5rem 1rem;
        border-radius: var(--radius);
        font-weight: 700;
        font-size: 0.9rem;
    }
    
    .tier-badge.silver {
        background: #c0c0c0;
        color: #333;
    }
    
    .tier-badge.gold {
        background: #ffd700;
        color: #333;
    }
    
    .tier-badge.platinum {
        background: #e5e4e2;
        color: #333;
    }
    
    .tier-benefits {
        list-style: none;
        margin: 1rem 0;
        text-align: left;
    }
    
    .tier-benefits li {
        padding: 0.25rem 0;
    }
    
    .tier-requirement {
        background: var(--muted);
        padding: 0.75rem;
        border-radius: var(--radius);
        font-size: 0.9rem;
        margin-top: 1rem;
    }
    
    .faq-container {
        max-width: 600px;
        margin: 0 auto;
    }
    
    .faq-item {
        border: 1px solid var(--border);
        border-radius: var(--radius);
        margin-bottom: 1rem;
        overflow: hidden;
    }
    
    .faq-question {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        background: var(--card);
        cursor: pointer;
        font-weight: 600;
    }
    
    .faq-question:hover {
        background: var(--muted);
    }
    
    .faq-toggle {
        font-size: 1.5rem;
        font-weight: 700;
    }
    
    .faq-answer {
        display: none;
        padding: 1rem;
        background: var(--background);
        border-top: 1px solid var(--border);
    }
    
    .no-history {
        text-align: center;
        color: var(--muted-foreground);
        padding: 2rem;
    }
    
    @media (max-width: 768px) {
        .points-overview {
            grid-template-columns: 1fr;
        }
        
        .quick-actions {
            grid-template-columns: repeat(2, 1fr);
        }
        
        .profile-container {
            grid-template-columns: 1fr;
        }
        
        .history-filters {
            flex-wrap: wrap;
        }
        
        .filter-btn {
            flex: 1;
            min-width: 120px;
        }
    }
`;
document.head.appendChild(loyaltyStyles);
