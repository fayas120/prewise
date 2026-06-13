// Aura Luxury Villas - Admin CMS Logic

// Admin state variables
window.adminEditingActive = false;
let activeEditingImageTarget = null;
let activeEditingImageId = null;
let activeEditingImageField = "heroImage";

// DOM Elements
const adminLoginTrigger = document.getElementById("adminLoginTrigger");
const adminLoginModal = document.getElementById("adminLoginModal");
const adminLoginCloseBtn = document.getElementById("adminLoginCloseBtn");
const adminLoginForm = document.getElementById("adminLoginForm");

const adminControlBar = document.getElementById("adminControlBar");
const adminSaveBtn = document.getElementById("adminSaveBtn");
const adminAddBtn = document.getElementById("adminAddBtn");
const adminExportBtn = document.getElementById("adminExportBtn");
const adminResetBtn = document.getElementById("adminResetBtn");
const adminLogoutBtn = document.getElementById("adminLogoutBtn");

// Add Villa Modal Elements
const adminAddVillaModal = document.getElementById("adminAddVillaModal");
const adminAddVillaCloseBtn = document.getElementById("adminAddVillaCloseBtn");
const adminAddVillaForm = document.getElementById("adminAddVillaForm");

// Image Editor Elements
const imgEditDialog = document.getElementById("imgEditDialog");
const imgEditInput = document.getElementById("imgEditInput");
const imgEditCancelBtn = document.getElementById("imgEditCancelBtn");
const imgEditSaveBtn = document.getElementById("imgEditSaveBtn");

const adminToast = document.getElementById("adminToast");
const toastMsg = document.getElementById("toastMsg");

// Initialization
document.addEventListener("DOMContentLoaded", () => {
  setupAdminEvents();
  checkPersistedLogin();
});

// Setup admin panel triggers
function setupAdminEvents() {
  if (adminLoginTrigger) {
    adminLoginTrigger.addEventListener("click", () => {
      adminLoginModal.classList.add("active");
    });
  }

  if (adminLoginCloseBtn) {
    adminLoginCloseBtn.addEventListener("click", () => {
      adminLoginModal.classList.remove("active");
    });
  }

  // Handle Admin Authentication
  if (adminLoginForm) {
    adminLoginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const user = document.getElementById("adminUsername").value.trim();
      const pass = document.getElementById("adminPassword").value.trim();

      // Default Admin Credentials
      if (user === "admin" && pass === "luxuryvilla2026") {
        loginAdmin();
      } else {
        showToast("Invalid administrator credentials.", true);
      }
    });
  }

  // Admin control actions
  if (adminSaveBtn) {
    adminSaveBtn.addEventListener("click", () => {
      saveStateToLocalStorage();
      showToast("All changes saved successfully!");
    });
  }

  if (adminAddBtn) {
    adminAddBtn.addEventListener("click", () => {
      adminAddVillaModal.classList.add("active");
    });
  }

  if (adminAddVillaCloseBtn) {
    adminAddVillaCloseBtn.addEventListener("click", () => {
      adminAddVillaModal.classList.remove("active");
    });
  }

  // Add New Property Listing Form
  if (adminAddVillaForm) {
    adminAddVillaForm.addEventListener("submit", (e) => {
      e.preventDefault();
      addNewVillaFromForm();
    });
  }

  if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener("click", logoutAdmin);
  }

  if (adminResetBtn) {
    adminResetBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to reset the site back to the original default seed data? All custom edits will be lost.")) {
        localStorage.removeItem("aura_villas_state");
        sessionStorage.removeItem("aura_admin_logged_in");
        location.reload();
      }
    });
  }

  // Export current configuration file (makes hosting on GitHub pages / static hosting 100% editable)
  if (adminExportBtn) {
    adminExportBtn.addEventListener("click", exportConfigurationFile);
  }

  // Setup Image edit dialog events
  if (imgEditCancelBtn) {
    imgEditCancelBtn.addEventListener("click", closeImageDialog);
  }

  if (imgEditSaveBtn) {
    imgEditSaveBtn.addEventListener("click", applyImageUpdate);
  }
}

// Check if user session was already logged in
function checkPersistedLogin() {
  if (sessionStorage.getItem("aura_admin_logged_in") === "true") {
    loginAdmin(true); // login without toast trigger
  }
}

// Log admin in and activate Visual CMS Editor
function loginAdmin(silent = false) {
  window.adminEditingActive = true;
  sessionStorage.setItem("aura_admin_logged_in", "true");
  
  // Display admin floating panel
  if (adminControlBar) adminControlBar.classList.add("active");
  document.body.classList.add("edit-active");
  
  // Close login modal if open
  if (adminLoginModal) adminLoginModal.classList.remove("active");
  if (adminLoginForm) adminLoginForm.reset();

  enableVisualEditing();
  
  if (!silent) {
    showToast("Signed in as Administrator. Visual Editor Active.");
  }
}

// Log admin out and disable Visual CMS Editor
function logoutAdmin() {
  window.adminEditingActive = false;
  sessionStorage.removeItem("aura_admin_logged_in");

  if (adminControlBar) adminControlBar.classList.remove("active");
  document.body.classList.remove("edit-active");

  disableVisualEditing();
  showToast("Administrator signed out successfully.");
}

// Helper to display a glowing premium toast notification
window.showToast = function(msg, isError = false) {
  if (!adminToast) return;
  toastMsg.textContent = msg;
  
  if (isError) {
    adminToast.style.borderLeftColor = "#ef4444";
  } else {
    adminToast.style.borderLeftColor = "var(--color-gold)";
  }
  
  adminToast.classList.add("show");
  setTimeout(() => {
    adminToast.classList.remove("show");
  }, 4000);
};

// Enable contenteditable on page elements
window.enableVisualEditing = function() {
  // Global strings in Hero Section
  if (heroTitle) {
    heroTitle.setAttribute("contenteditable", "true");
    heroTitle.addEventListener("blur", saveGlobalTextEdit);
  }
  if (heroTagline) {
    heroTagline.setAttribute("contenteditable", "true");
    heroTagline.addEventListener("blur", saveGlobalTextEdit);
  }

  // Bind edit events to the dynamic grid elements in index.html
  document.querySelectorAll("[data-field]").forEach(el => {
    // Only bind if it has a data-id or is hero
    if (el.getAttribute("data-id") || el.id === "heroTitle" || el.id === "heroTagline") {
      el.setAttribute("contenteditable", "true");
      el.addEventListener("blur", saveInlineTextEdit);
    }
  });
};

// Disable contenteditable on page elements
function disableVisualEditing() {
  if (heroTitle) {
    heroTitle.removeAttribute("contenteditable");
    heroTitle.removeEventListener("blur", saveGlobalTextEdit);
  }
  if (heroTagline) {
    heroTagline.removeAttribute("contenteditable");
    heroTagline.removeEventListener("blur", saveGlobalTextEdit);
  }

  document.querySelectorAll("[data-field]").forEach(el => {
    el.removeAttribute("contenteditable");
    el.removeEventListener("blur", saveInlineTextEdit);
  });
  
  // Close any open visual widgets
  closeImageDialog();
}

// Save global header variables (Site Name, Tagline)
function saveGlobalTextEdit(e) {
  const el = e.target;
  const field = el.getAttribute("data-field");
  const value = el.textContent.trim();

  if (field && window.villasState) {
    window.villasState[field] = value;
    saveStateToLocalStorage();
  }
}

// Save individual villa text specifications dynamically (inline text content edits)
function saveInlineTextEdit(e) {
  const el = e.target;
  saveInlineEdit(el);
}

// Save dynamic content edit to the memory state and sync storage
window.saveInlineEdit = function(el) {
  const id = el.getAttribute("data-id");
  const field = el.getAttribute("data-field");
  let value = el.textContent.trim();

  if (!id || !field || !window.villasState) return;

  const villa = window.villasState.villas.find(v => v.id === id);
  if (villa) {
    // Cast fields to correct types
    if (field === "bedrooms" || field === "bathrooms" || field === "guests") {
      villa[field] = Number(value) || 0;
    } else {
      villa[field] = value;
    }
    saveStateToLocalStorage();
    
    // Quick status indicator
    showToast(`Property details saved locally.`);
  }
};

// Sync global state to localStorage
function saveStateToLocalStorage() {
  localStorage.setItem("aura_villas_state", JSON.stringify(window.villasState));
}

// Add New Property listing logic
function addNewVillaFromForm() {
  const title = document.getElementById("addVillaTitle").value.trim();
  const locationText = document.getElementById("addVillaLocation").value.trim();
  const region = document.getElementById("addVillaRegion").value.trim();
  const price = document.getElementById("addVillaPrice").value.trim();
  const heroImg = document.getElementById("addVillaHeroImg").value.trim();
  const bedrooms = parseInt(document.getElementById("addVillaBedrooms").value);
  const bathrooms = parseInt(document.getElementById("addVillaBathrooms").value);
  const guests = parseInt(document.getElementById("addVillaGuests").value);
  const desc = document.getElementById("addVillaDesc").value.trim();
  const amenitiesStr = document.getElementById("addVillaAmenities").value.trim();

  // Validate images
  const finalHeroImg = heroImg || "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80";

  // Parse amenities split by comma
  const amenities = amenitiesStr 
    ? amenitiesStr.split(",").map(item => item.trim()).filter(item => item.length > 0)
    : ["Infinity Pool", "Private Chef", "Luxury Balcony"];

  // Generate unique URL friendly ID
  const id = "villa-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Math.floor(1000 + Math.random() * 9000);

  const newVilla = {
    id,
    title,
    location: locationText,
    region,
    price,
    heroImage: finalHeroImg,
    gallery: [finalHeroImg, finalHeroImg],
    bedrooms,
    bathrooms,
    guests,
    description: desc,
    amenities
  };

  // Add to state and save
  window.villasState.villas.push(newVilla);
  saveStateToLocalStorage();
  
  // Reload components
  window.renderFilters();
  window.renderVillas();

  // Reset form and close modal
  adminAddVillaForm.reset();
  adminAddVillaModal.classList.remove("active");
  
  showToast(`Luxury Sanctuary "${title}" published!`);
}

// Delete Property listing logic
window.deleteVilla = function(id) {
  if (!window.villasState) return;

  const index = window.villasState.villas.findIndex(v => v.id === id);
  if (index !== -1) {
    const title = window.villasState.villas[index].title;
    window.villasState.villas.splice(index, 1);
    saveStateToLocalStorage();
    
    // Refresh display elements
    window.renderFilters();
    window.renderVillas();
    
    showToast(`Sanctuary listing "${title}" removed.`);
  }
};

// Image Edit Dialog controls
window.promptImageUpdate = function(id, field, imgElement) {
  activeEditingImageId = id;
  activeEditingImageField = field;
  activeEditingImageTarget = imgElement;
  
  // Set current URL in input
  imgEditInput.value = imgElement.src;
  
  // Position the dialog near mouse or centered
  imgEditDialog.style.top = "50%";
  imgEditDialog.style.left = "50%";
  imgEditDialog.style.transform = "translate(-50%, -50%)";
  imgEditDialog.classList.add("active");
};

function applyImageUpdate() {
  const newUrl = imgEditInput.value.trim();
  if (newUrl === "") {
    showToast("Please enter a valid image URL.", true);
    return;
  }

  if (activeEditingImageId && window.villasState) {
    const villa = window.villasState.villas.find(v => v.id === activeEditingImageId);
    if (villa) {
      villa[activeEditingImageField] = newUrl;
      // Also update gallery index 0
      if (villa.gallery && villa.gallery.length > 0) {
        villa.gallery[0] = newUrl;
      }
      
      // Update element on screen
      if (activeEditingImageTarget) {
        activeEditingImageTarget.src = newUrl;
      }
      
      saveStateToLocalStorage();
      showToast("Property image link updated.");
    }
  }
  
  closeImageDialog();
}

function closeImageDialog() {
  imgEditDialog.classList.remove("active");
  activeEditingImageId = null;
  activeEditingImageField = "heroImage";
  activeEditingImageTarget = null;
  imgEditInput.value = "";
}

// Export data setup file
// Downloads a replacement "villas-data.js" containing the active state.
// Overwriting the static villas-data.js in code renders the changes permanently!
function exportConfigurationFile() {
  if (!window.villasState) return;

  // Format the output JS file code string beautifully
  const dataString = JSON.stringify(window.villasState, null, 2);
  const fileContent = `// Aura Luxury Villas - Saved Configuration File\n// Replaces villas-data.js to persist changes permanently across git commits.\n\nwindow.DEFAULT_VILLAS_DATA = ${dataString};\n`;

  // Create temporary browser anchor link download
  const blob = new Blob([fileContent], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);
  
  const tempLink = document.createElement("a");
  tempLink.href = url;
  tempLink.download = "villas-data.js";
  document.body.appendChild(tempLink);
  tempLink.click();
  
  // Clean up
  document.body.removeChild(tempLink);
  URL.revokeObjectURL(url);
  
  showToast("villas-data.js downloaded! Overwrite local file to deploy permanently.");
}
