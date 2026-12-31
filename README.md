Blood Donation Platform
A web-based blood donation platform that connects blood donors with
people who need blood. Users can create donation requests, browse
available requests, and manage their profiles. The platform also
provides role-based dashboards for donors, volunteers, and
administrators.
Live Demo
- Frontend: \(Add deployed frontend URL\)
- Backend API: \(Add deployed backend URL\)
- GitHub (Client): \(Add client repository URL\)
- GitHub (Server): \(Add server repository URL\)
Features
Public
- Browse blood donation requests.
- View platform information and donation-related content.
- Register and sign in.
Donor
- Access a personal donor dashboard.
- Create and manage blood donation requests.
- Browse requests and respond when available to donate.
- View and update profile information.
Volunteer
- Access the volunteer dashboard.
- View and manage donation requests according to assigned permissions.
- Update request statuses where permitted.
Admin
- Access the admin dashboard.
- View registered users and donation requests.
- Change user roles (where permitted).
- Block or activate user accounts.
- Manage donation requests.
Other
- Role-based dashboard experience for donor, volunteer, and admin.
- Profile image uploads using ImgBB.
- Blood group, district, and upazila information.
- Responsive interface for desktop and mobile devices.
Tech Stack
Client
- Next.js
- React
- Tailwind CSS
- Better Auth
- ImgBB image hosting
Server
- Node.js
- Express.js
- MongoDB
- Mongoose
- Better Auth session-based authentication
Project Structure
blood_donation/
├── public/
├── src/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   └── ...
├── .env.local
└── package.json

blood_donation_server/
├── src/
│   ├── app/
│   ├── config/
│   ├── middlewares/
│   ├── modules/
│   └── ...
├── .env
└── package.json
The folder structure may differ depending on the latest project
organization.

Getting Started
Prerequisites
Make sure you have installed:
- Node.js (LTS recommended)
- npm
- MongoDB database
- ImgBB API key
1. Clone the repositories
git clone [CLIENT_REPOSITORY_URL]
git clone [SERVER_REPOSITORY_URL]
2. Install client dependencies
cd blood_donation
npm install
Create a .env.local file in the client root and configure the required
environment variables:
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
3. Install server dependencies
cd blood_donation_server
npm install
Create a .env file in the server root:
PORT=5000
DATABASE_URL=your_mongodb_connection_string
CLIENT_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
Environment variable names must match the names used in your source
code. Never commit real secrets, API keys, or database credentials to
GitHub.

4. Run the server
npm run dev
5. Run the client
Open another terminal:
cd blood_donation
npm run dev
Open http://localhost:3000 in your browser.
Blood Groups
The platform supports these blood groups:
- A+
- A-
- B+
- B-
- AB+
- AB-
- O+
- O-
Donation Request Statuses
Donation requests use the following statuses:
- pending
- inprogress
- done
- canceled
Available actions depend on the user's role and permissions.
Demo Accounts
Add your deployed demo credentials here before publishing the README. Do
not put private or production credentials in a public repository.

  Role        Email                 Password
  Admin       [Admin email]       [Admin password]
Volunteer   [Volunteer email]   [Volunteer password]
Donor       [Donor email]       [Donor password]
Deployment
- Deploy the Next.js client to Vercel or another supported hosting
  provider.
- Deploy the Express server to a Node.js hosting provider.
- Configure production environment variables on both hosting
  platforms.
- Add the deployed client URL to the server's allowed CORS origins.
- Set the production Better Auth URL values correctly.
- Ensure the MongoDB database allows connections from the deployed
  server.
Security Notes
- Keep .env and .env.local out of version control.
- Use environment variables for all secrets and API keys.
- Do not publish real administrator passwords or private user
  credentials.
- Enforce role and account-status permissions on the server, not only
  in the client UI.
Contributing
1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the client and server.
5. Submit a pull request.
Disclaimer
This project is intended to help connect blood donors and people seeking
blood. It does not replace medical advice or professional healthcare
services. Donors and requesters should verify relevant information and
coordinate safely before donation.
Made with the goal of making blood donation coordination easier.