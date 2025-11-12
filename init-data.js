// Script to initialize sample data
const fs = require('fs').promises;
const path = require('path');

async function initializeData() {
  const data = {
    users: [],
    queries: [
      {
        "id": 1627845612345,
        "name": "Ravi Kumar",
        "phone": "9876543210",
        "location": "Warangal, Telangana",
        "cropType": "rice",
        "text": "My rice crop leaves are turning yellow. What could be the problem? I have tried fertilizer but no improvement.",
        "category": "disease",
        "createdAt": "2023-08-01T10:30:00.000Z",
        "status": "open",
        "urgency": "high",
        "assignedTo": null,
        "reply": null,
        "repliedAt": null
      },
      {
        "id": 1627845612346,
        "name": "Lakshmi Devi",
        "phone": "9876543211",
        "location": "Krishna, Andhra Pradesh",
        "cropType": "cotton",
        "text": "There are small insects on my cotton plants. They seem to be eating the leaves. Need urgent help.",
        "category": "pest",
        "createdAt": "2023-08-02T14:15:00.000Z",
        "status": "assigned",
        "urgency": "high",
        "assignedTo": "Demo Officer",
        "reply": null,
        "repliedAt": null
      },
      {
        "id": 1627845612347,
        "name": "Suresh Reddy",
        "phone": "9876543212",
        "location": "Nalgonda, Telangana",
        "cropType": "wheat",
        "text": "What is the current market price for wheat? When should I sell for best price?",
        "category": "market",
        "createdAt": "2023-08-03T09:45:00.000Z",
        "status": "resolved",
        "urgency": "normal",
        "assignedTo": "Demo Officer",
        "reply": "Current market price for wheat is ₹2,200 per quintal. Based on market trends, it's advisable to sell in the next 2-3 weeks for optimal returns.",
        "repliedAt": "2023-08-03T11:20:00.000Z"
      }
    ],
    officers: []
  };

  try {
    await fs.writeFile(path.join(__dirname, 'data.json'), JSON.stringify(data, null, 2));
    console.log('Sample data initialized successfully!');
  } catch (error) {
    console.error('Error initializing data:', error);
  }
}

// Run the initialization
initializeData();