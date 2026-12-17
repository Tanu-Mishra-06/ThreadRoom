# ThreadRoom 💬
### College discussions, without the chaos.

ThreadRoom is a college-focused discussion platform where students can connect, share ideas, ask questions, and participate in meaningful conversations around academics, technology, campus life, and career opportunities.

Think of it as a dedicated space for your college community — where discussions are organized by topics, students can share posts, and everyone can find conversations that matter to them.

🔗 **Live Website:** https://thread-room-djku6jz4w-tanu-mishra-06.vercel.app/

 **GitHub Repository:** https://github.com/Tanu-Mishra-06/ThreadRoom

---

## 📌 Table of Contents

- [About the Project](#-about-the-project)
- [Features](#-features)
- [Available Discussion Topics](#-available-discussion-topics)
- [How to Use ThreadRoom](#-how-to-use-threadroom)
- [Tech Stack](#-tech-stack)
- [Project Architecture](#-project-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Running the Project Locally](#-running-the-project-locally)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)
- [Future Improvements](#-future-improvements)
- [Contributing](#-contributing)
- [License](#-license)

---

##  About the Project

College life involves a lot of discussions — coding doubts, hackathon opportunities, internships, placement preparation, hostel experiences, and campus events.

But these conversations are often scattered across different groups and platforms.

**ThreadRoom brings these discussions together in one organized space.**

The platform is designed to make college communication more accessible, engaging, and community-driven.

Whether you're looking for help with DSA, sharing a project idea, discussing an upcoming hackathon, or simply talking about campus life, ThreadRoom gives you a place to do it.

### Why ThreadRoom?

- A dedicated platform for college discussions.
- Organized conversations through topic-based communities.
- A simple and intuitive interface.
- A space to share knowledge and learn from fellow students.
- A community-driven approach to college life.

---

##  Features

###  User Authentication

- Create an account and join the platform.
- Log in using your registered credentials.
- Secure password handling using password hashing.
- Authentication using JSON Web Tokens (JWT).

###  Discussion Posts

- Share your thoughts, questions, and ideas.
- Create posts under relevant discussion topics.
- Explore posts shared by other students.
- Participate in conversations around college-related interests.

###  Topic-Based Discussions

Discussions are organized into different categories, making it easier to find relevant content instead of scrolling through unrelated posts.

###  User Profiles

- View your profile and personal information.
- Display your username and profile details.
- Add information about yourself through the About section.
- Profile customization features are being improved.

###  Image Upload Support

ThreadRoom uses Cloudinary for image storage and management.

Image upload functionality is part of the project and is currently being improved to ensure profile photos can be uploaded and displayed reliably.

###  User Interface

- Modern, dark-themed interface.
- Clean and minimal design.
- Responsive layout for different screen sizes.
- Easy navigation between the dashboard, discussions, and profile pages.

---

##  Available Discussion Topics

ThreadRoom includes discussion categories such as:

| Topic | What you can discuss |
|---|---|
| Study Related | Coursework, DSA, coding problems, notes, and study prep |
| Confessions | Anonymous campus confessions, thoughts, and untold stories |
| Internships | Opportunities, applications, referrals, and preparation |
| Hackathons | Team formation, ideas, events, and experiences |
| College Events | Workshops, fests, and student activities |
| Placements | Interview preparation, company experiences, and career guidance |
| General Teas | Campus buzz, random thoughts, and general discussions |

---

##  How to Use ThreadRoom

### 1. Create an Account

Open the website and navigate to the signup page.

Enter the required details to create your account.

### 2. Log In

Use your registered credentials to log in to ThreadRoom.

After successful authentication, you'll be redirected to the dashboard.

### 3. Explore the Dashboard

The dashboard is the main place to discover discussions.

You can browse posts and navigate through different topic categories.

### 4. Create a Discussion

Choose the relevant topic and create a post to share a question, idea, experience, or announcement with the community.

### 5. Explore Other Users

Visit user profiles to learn more about other members of the platform and their interests.

### 6. Manage Your Profile

Open your profile to view your details and update supported profile information.

---

## 🛠️ Tech Stack

ThreadRoom is built using the MERN-style full-stack architecture.

| Technology | Purpose |
|---|---|
| React | Building the frontend UI |
| Vite | Frontend development server and build tool |
| React Router | Client-side navigation |
| Axios | Making HTTP requests to the backend |
| Node.js | Backend JavaScript runtime |
| Express.js | REST API and server-side routing |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modeling |
| JWT | User authentication |
| bcryptjs | Password hashing |
| Cloudinary | Image storage and management |
| Multer | Handling multipart file uploads |
| Render | Backend deployment |
| Vercel | Frontend deployment |

---

##  Project Architecture

ThreadRoom follows a client-server architecture.

```text
                 ┌──────────────────────┐
                 │      User / Browser │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   React + Vite       │
                 │      Frontend        │
                 │      (Vercel)        │
                 └──────────┬───────────┘
                            │
                       HTTP Requests
                            │
                            ▼
                 ┌──────────────────────┐
                 │   Node.js + Express  │
                 │      Backend API     │
                 │       (Render)       │
                 └───────┬───────┬──────┘
                         │       │
                 ┌───────▼───┐ ┌─▼──────────┐
                 │ MongoDB   │ │ Cloudinary │
                 │  Atlas    │ │   Images   │
                 └───────────┘ └────────────┘
```

### How it works

1. The user interacts with the React frontend.
2. The frontend sends requests to the Express backend.
3. The backend validates requests and handles application logic.
4. MongoDB stores application data.
5. Cloudinary stores uploaded images.
6. The backend returns the response to the frontend.

---

##  Project Structure

```text
ThreadRoom/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       └── routes/
│
├── frontend/
│   ├── package.json
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── components/
│       ├── pages/
│       └── services/
│
├── .gitignore
└── README.md
```

### Backend

The backend contains the server, API routes, controllers, database models, authentication middleware, and configuration.

### Frontend

The frontend contains the React application, pages, reusable components, and services responsible for communicating with the backend.

---

## ⚙️ Getting Started

To run ThreadRoom locally, you need:

- Node.js and npm
- Git
- A MongoDB Atlas account or a local MongoDB instance
- A Cloudinary account for image-related functionality

### 1. Clone the Repository

```bash
git clone https://github.com/Tanu-Mishra-06/ThreadRoom.git
```

Navigate into the project:

```bash
cd ThreadRoom
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

---

##  Environment Variables

The application uses environment variables to store configuration and sensitive credentials.

### Backend Environment Variables

Create a `.env` file inside the `backend` directory.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

EMAIL_WEBHOOK_URL=your_google_apps_script_web_app_url
EMAIL_WEBHOOK_SECRET=your_random_webhook_secret

# Optional local SMTP fallback (blocked on Render free tier):
EMAIL_USER=your_gmail_address@gmail.com
EMAIL_PASS=your_gmail_app_password
```

Replace the placeholder values with your actual credentials.

### Frontend Environment Variables

Create a `.env` file inside the `frontend` directory.

```env
VITE_API_URL=http://localhost:5000
```

For the deployed frontend, configure the environment variable in Vercel:

```env
VITE_API_URL=https://threadroom-api.onrender.com
```

The frontend uses this variable to communicate with the backend API.

**Important:** Never expose your MongoDB credentials, JWT secret, or Cloudinary API secret in frontend code or public repositories.

---

##  Running the Project Locally

### Start the Backend

From the `backend` directory:

```bash
npm run dev
```

The backend should run at:

```text
http://localhost:5000
```

### Start the Frontend

From the `frontend` directory:

```bash
npm run dev
```

Vite will provide a local development URL, usually:

```text
http://localhost:5173
```

Open the frontend URL in your browser to use ThreadRoom locally.

---

##  Deployment

ThreadRoom is deployed using the following services:

| Service | Purpose |
|---|---|
| Vercel | Frontend hosting |
| Render | Backend hosting |
| MongoDB Atlas | Database hosting |
| Cloudinary | Image storage |

### Frontend Deployment — Vercel

1. Import the GitHub repository into Vercel.
2. Set the frontend root directory to `frontend`.
3. Use the Vite build configuration.
4. Add the `VITE_API_URL` environment variable.
5. Deploy the project.

### Backend Deployment — Render

1. Create a Web Service on Render.
2. Connect the GitHub repository.
3. Set the backend root directory to `backend`.
4. Configure the build and start commands.
5. Add the required backend environment variables.
6. Deploy the service.

The backend is deployed at:

https://threadroom-api.onrender.com

### Automatic Deployment

When automatic deployments are enabled:

- Pushing frontend changes to the connected GitHub branch triggers a Vercel deployment.
- Pushing backend changes triggers a Render deployment.

Once deployment is complete, the live website updates automatically.

---

##  Troubleshooting

### Frontend cannot connect to the backend

Check that `VITE_API_URL` is correctly configured.

For local development:

```env
VITE_API_URL=http://localhost:5000
```

For production:

```env
VITE_API_URL=https://threadroom-api.onrender.com
```

Restart the Vite development server after changing frontend environment variables.

### MongoDB connection error

- Check your MongoDB connection string.
- Ensure your Atlas cluster is running.
- Verify that your database user has the required permissions.
- Check your MongoDB Atlas network access configuration.

### Login or signup is not working

- Check the backend logs.
- Verify that `JWT_SECRET` is configured.
- Ensure the frontend is sending requests to the correct API URL.
- Check the browser's Network tab for failed requests.

### Image upload is not working

- Verify the Cloudinary environment variables.
- Check the backend upload route and middleware.
- Ensure the frontend sends the image using the expected multipart form-data format.
- Check the backend logs for upload errors.

### Render backend takes time to respond

Free Render web services may spin down after inactivity. The first request after the service has been idle may take longer while it starts again.

---

##  Future Improvements

Planned improvements for ThreadRoom include:

- Reliable profile photo upload and profile customization.
- Improved profile privacy and visibility controls.
- Username protection and account settings.
- Enhanced discussion and interaction features.
- Better search and filtering for posts.
- Notifications for relevant discussions.
- Improved mobile responsiveness.
- Additional moderation and community management features.

---

##  Contributing

Contributions, suggestions, and feedback are welcome!

If you'd like to contribute:

1. Fork the repository.
2. Create a new branch.

```bash
git checkout -b feature/your-feature-name
```

3. Make your changes.
4. Commit your changes.

```bash
git add .
git commit -m "Add your feature"
```

5. Push your branch.

```bash
git push origin feature/your-feature-name
```

6. Open a Pull Request describing your changes.

Please keep contributions focused, readable, and consistent with the existing project structure.

---

##  Security

- Never commit `.env` files.
- Never expose API secrets or database credentials.
- Use environment variables for sensitive configuration.
- Validate and sanitize user input on the backend.
- Protect authenticated routes using appropriate middleware.

---

##  License

This project is currently maintained as a student project.

If you plan to make it open source for reuse and redistribution, consider adding a suitable license such as the MIT License.

---

##  Made for College Communities

ThreadRoom is built with the idea that college is more than classes and exams — it's also about sharing knowledge, finding opportunities, and learning from the people around you.

**ThreadRoom — College discussions, without the chaos.**
