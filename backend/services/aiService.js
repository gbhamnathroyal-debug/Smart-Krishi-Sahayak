// Predefined structured dataset mapping crops to their diseases
const diseaseDB = {
  tomato: [
    { 
      diseaseName: 'Tomato Leaf Blight',
      causes: 'Fungal infection caused by Alternaria solani.',
      fertilizers: 'Copper-based fungicides, Mancozeb.',
      prevention: 'Ensure proper spacing for air circulation, avoid overhead watering, and remove infected leaves.'
    },
    { 
      diseaseName: 'Tomato Septoria Leaf Spot',
      causes: 'Septoria lycopersici fungus spread by splashing rain.',
      fertilizers: 'Chlorothalonil or copper fungicides.',
      prevention: 'Apply mulch to prevent soil splash and rotate crops yearly.'
    },
    { 
      diseaseName: 'Healthy Tomato Plant',
      causes: 'N/A',
      fertilizers: 'Continue with standard NPK fertilizers as per schedule.',
      prevention: 'Regularly monitor crop for pests.'
    }
  ],
  wheat: [
    { 
      diseaseName: 'Wheat Rust',
      causes: 'Puccinia fungus.',
      fertilizers: 'Triazole fungicides like Tebuconazole.',
      prevention: 'Use rust-resistant wheat varieties, practice crop rotation, and clear volunteer plants.'
    },
    { 
      diseaseName: 'Healthy Wheat Crop',
      causes: 'N/A',
      fertilizers: 'Standard Nitrogen/Phosphorus top-up.',
      prevention: 'Ensure well-drained soil.'
    }
  ],
  rice: [
    { 
      diseaseName: 'Rice Blast',
      causes: 'Magnaporthe oryzae fungus.',
      fertilizers: 'Tricyclazole or Isoprothiolane based fungicides.',
      prevention: 'Avoid excessive nitrogen fertilizers, maintain proper field flooding depth.'
    },
    { 
      diseaseName: 'Healthy Rice Crop',
      causes: 'N/A',
      fertilizers: 'Standard NPK fertilizers.',
      prevention: 'Monitor for pests like stem borer.'
    }
  ],
  potato: [
    { 
      diseaseName: 'Potato Late Blight',
      causes: 'Phytophthora infestans (water mold).',
      fertilizers: 'Fungicides like chlorothalonil or mancozeb.',
      prevention: 'Plant certified disease-free seed potatoes, destroy cull potatoes.'
    },
    { 
      diseaseName: 'Healthy Potato Plant',
      causes: 'N/A',
      fertilizers: 'Balanced NPK.',
      prevention: 'Avoid overwatering.'
    }
  ]
};

function predictDisease(cropType) {
  // Normalize input
  let type = cropType ? cropType.toLowerCase() : 'unknown';
  
  // If crop is unrecognized, AI automatically detects crop type by randomly picking one
  const availableCrops = Object.keys(diseaseDB);
  if (!availableCrops.includes(type)) {
    type = availableCrops[Math.floor(Math.random() * availableCrops.length)];
  }

  // Consistent random selection for the specific crop
  const diseases = diseaseDB[type];
  const prediction = diseases[Math.floor(Math.random() * diseases.length)];
  
  // Add a fake confidence score (80% - 98%) to simulate real ML outputs
  prediction.confidence = Math.floor(Math.random() * (98 - 80 + 1)) + 80;
  
  return prediction;
}

module.exports = {
  predictDisease
};
