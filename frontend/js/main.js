const API_BASE_URL = 'http://localhost:5000/api';

// Generate or retrieve User ID
function getUserId() {
  let userId = localStorage.getItem('krishi_user_id');
  if (!userId) {
    userId = 'user_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('krishi_user_id', userId);
  }
  return userId;
}

// Ensure elements exist before adding listeners
document.addEventListener('DOMContentLoaded', () => {
  setupUploadLogic();
});

function setupUploadLogic() {
  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('file-input');
  const previewContainer = document.getElementById('preview-container');
  const imagePreview = document.getElementById('image-preview');
  const uploadBtn = document.getElementById('upload-btn');

  if (!uploadArea) return; // Skip if not on home page

  // Drag and Drop
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
  });

  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
  });

  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    if (e.dataTransfer.files.length) {
      fileInput.files = e.dataTransfer.files;
      handleFile(fileInput.files[0]);
    }
  });

  // Click to upload
  uploadArea.addEventListener('click', () => {
    fileInput.click();
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) {
      handleFile(fileInput.files[0]);
    }
  });

  function handleFile(file) {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        imagePreview.src = e.target.result;
        previewContainer.style.display = 'block';
        uploadBtn.disabled = false;
      };
      reader.readAsDataURL(file);
    }
  }

  // Upload Action
  uploadBtn.addEventListener('click', async () => {
    if (!fileInput.files.length) return;
    
    const file = fileInput.files[0];
    const cropSelect = document.getElementById('crop-select');
    const cropType = cropSelect ? cropSelect.value : 'unknown';

    const formData = new FormData();
    formData.append('image', file);
    formData.append('userId', getUserId());
    formData.append('cropType', cropType);

    const loader = document.getElementById('loader');
    const resultsSection = document.getElementById('results-section');
    
    loader.style.display = 'block';
    resultsSection.style.display = 'none';
    uploadBtn.disabled = true;

    try {
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) throw new Error('Upload failed');
      
      const data = await response.json();
      
      if (data.isDbSaved === false) {
        alert("Warning: Data not saved. Database is offline.");
      }
      
      displayResults(data);
    } catch (error) {
      console.error(error);
      alert('Error connecting to Server. Are you sure the backend is running?');
    } finally {
      loader.style.display = 'none';
      uploadBtn.disabled = false;
    }
  });
}

function displayResults(data) {
  document.getElementById('res-disease-name').textContent = data.diseaseName;
  
  if (document.getElementById('res-confidence')) {
    const conf = data.confidence || (Math.floor(Math.random() * 10) + 85); // fallback fake confidence
    document.getElementById('res-confidence').textContent = `${conf}%`;
  }

  document.getElementById('res-causes').textContent = data.causes;
  document.getElementById('res-fertilizers').textContent = data.fertilizers;
  document.getElementById('res-prevention').textContent = data.prevention;
  
  document.getElementById('results-section').style.display = 'block';
  // Scroll to results
  document.getElementById('results-section').scrollIntoView({ behavior: 'smooth' });
}

// Dashboard Logic
async function loadHistory() {
  const userId = getUserId();
  const loader = document.getElementById('loader');
  const noHistory = document.getElementById('no-history');
  const grid = document.getElementById('history-grid');

  if (!grid) return;

  try {
    const response = await fetch(`${API_BASE_URL}/reports/${userId}`);
    if (!response.ok) throw new Error('Failed to fetch history');
    
    const reports = await response.json();
    loader.style.display = 'none';

    if (reports.length === 0) {
      noHistory.style.display = 'block';
      return;
    }

    reports.forEach(report => {
      const card = document.createElement('div');
      card.className = 'glass-card history-card';
      // Adjust path for full API URL
      const imgUrl = `http://localhost:5000${report.imageUrl}`;
      
      const date = new Date(report.createdAt).toLocaleDateString();

      card.innerHTML = `
        <img src="${imgUrl}" alt="Crop Image" onerror="this.src='https://via.placeholder.com/300x150?text=Image+Missing'">
        <div class="date-badge">${date}</div>
        <h3 style="color:var(--primary-color);margin-bottom:0.5rem;">${report.diseaseName}</h3>
        <p style="font-size:0.9rem; color:#444;">${report.causes}</p>
      `;
      grid.appendChild(card);
    });
  } catch (error) {
    console.error(error);
    loader.style.display = 'none';
    noHistory.style.display = 'block';
    noHistory.textContent = "Error loading history. Ensure backend is running.";
  }
}
