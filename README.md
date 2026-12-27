StudyVault 📚

A secure PDF document management application built using the MERN stack.

StudyVault allows users to register, log in, upload PDF documents, and manage their personal document library.

🚀 Live Application

"Open StudyVault" (https://studyvault-nu-five.vercel.app/)

✨ Features

- User registration and login.
- Secure authentication using JWT.
- Password hashing using bcrypt.
- Upload, open and delete PDF documents.
- User-specific document access.
- PDF storage using MongoDB GridFS.
- File type validation.
- Maximum upload size of 10 MB.
- Protected API routes.

🛠️ Tech Stack

Layer| Technology
Frontend| React.js, Vite
Backend| Node.js, Express.js
Database| MongoDB Atlas
ODM| Mongoose
Authentication| JWT, bcryptjs
File Storage| MongoDB GridFS
Frontend Deployment| Vercel
Backend Deployment| Render

🏗️ Architecture

StudyVault follows a client-server architecture.

1. React provides the user interface.
2. Express and Node.js handle API requests.
3. JWT authenticates users and protects routes.
4. MongoDB Atlas stores user information and document metadata.
5. GridFS stores uploaded PDF file data in MongoDB.

🔐 Security

- Passwords are hashed before storage.
- Protected routes require a valid JWT.
- Document operations verify document ownership.
- Only PDF files are accepted.
- File uploads are limited to 10 MB.
- CORS is restricted to the configured frontend origin and local development.

💾 Database Design

Main MongoDB collections:

- "users" – user account information.
- "documents" – document metadata and ownership.
- "uploads.files" – GridFS file metadata.
- "uploads.chunks" – actual PDF file data.

⚙️ Run Locally

Prerequisites

- Node.js and npm
- MongoDB Atlas account

1. Clone the repository

git clone https://github.com/lasya6986-bit/studyvault.git
cd studyvault

2. Install backend dependencies

npm install

3. Configure environment variables

Create a ".env" file in the project root.

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
FRONTEND_URL=http://localhost:5173
PORT=5000

Optional:

USE_GOOGLE_DNS=true

Never commit your ".env" file or expose your credentials.

4. Start the backend

npm run dev

Backend runs on port 5000 by default.

5. Install frontend dependencies

Open another terminal:

cd client
npm install

6. Start the frontend

npm run dev

Vite will provide the local frontend URL.

📌 Project Status

Stage 1 – Core Application: Completed

Planned Stage 2 enhancements:

- PDF text extraction.
- Text chunking.
- Embeddings.
- Semantic similarity search.
- AI-powered document question answering.
- Answers with source citations.

🌱 Future Vision

StudyVault aims to evolve from a document management application into an intelligent knowledge platform that helps users retrieve and understand information from their documents.