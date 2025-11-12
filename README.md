# 🌾 AgriAssist - AI-Powered Agricultural Platform

AgriAssist is a full-stack web application designed to connect farmers with agricultural officers through an AI-powered platform. Farmers can submit queries with text, voice, and images, while officers can manage and respond to these queries efficiently.

## Features

### For Farmers:
- Multi-language support (6 Indian languages)
- Voice recording & image upload
- AI chatbot with audio responses
- Real-time notifications
- Query history, weather widget, market prices

### For Officers:
- Analytics dashboard
- Query management with priority filtering
- Performance metrics and exportable reports

### AI Features:
- GPT-3.5 or Gemini for intelligent responses
- Text-to-speech in 6 languages
- Weather and crop price integration
- Smart context-aware search

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript, Bootstrap 5
- **Backend**: Node.js, Express.js
- **Database**: In-memory storage (file-based persistence)
- **AI Services**: Integration-ready with OpenAI GPT and Google Gemini
- **Deployment**: Render.com

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd farmsathi1
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:3000`

### Deployment to Render

1. Create a GitHub repository and push your code:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repository-url>
   git push -u origin main
   ```

2. Sign up at [render.com](https://render.com) and connect your GitHub account

3. Create a new Web Service:
   - Click "New+" and select "Web Service"
   - Connect to your GitHub repository
   - Configure the service:
     - Name: agriassist
     - Environment: Node
     - Build command: `npm install`
     - Start command: `npm start`
   - Click "Create Web Service"

4. Your application will be deployed automatically

## Project Structure

```
farmsathi1/
├── frontend/
│   ├── index.html          # Farmer interface
│   ├── dashboard.html      # Officer dashboard
│   ├── login.html          # Authentication page
│   ├── style.css           # Styling
│   ├── *.js                # JavaScript modules
├── server.js               # Backend server
├── package.json            # Project dependencies
└── README.md               # This file
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Queries
- `POST /api/queries/submit` - Submit a new query
- `GET /api/queries/history` - Get query history
- `GET /api/queries/:id` - Get specific query
- `PUT /api/queries/:id/assign` - Assign query to officer
- `PUT /api/queries/:id/reply` - Reply to query

### Statistics
- `GET /api/queries/statistics/overview` - Get dashboard statistics

### Utilities
- `POST /api/upload/image` - Upload image
- `POST /api/upload/voice` - Upload voice recording
- `GET /api/weather` - Get weather information
- `GET /api/market-prices` - Get crop market prices

### AI Services
- `POST /api/ai-analysis` - Get AI analysis of query
- `POST /api/chat/message` - Send chat message
- `GET /api/chat/history` - Get chat history
- `POST /api/chat/quick-question` - Get quick AI answer

## Development

### Running Locally

```bash
npm install
npm run dev
```

The application will be available at `http://localhost:3000`

### Testing

The application includes sample data for testing purposes. You can log in as:
- Farmer: Any phone number
- Officer: Use code `OFFICER123`, `AGRI2024`, or `SUPPORT567`

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email support@agriassist.example.com or open an issue in the repository.
