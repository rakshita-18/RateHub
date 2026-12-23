
# RateHub - Store Rating System

## About the Project
RateHub is a full-stack web application that I developed as part of a Full Stack Intern Coding Challenge.
The main idea behind this project is to provide a platform where users can explore different stores, rate them based on their experience, and update their ratings whenever they want.

The application has three types of users: Administrator, Normal User, and Store Owner. All three use the same login page but have different dashboards and features based on their roles.
I designed the website using a maroon, warm gold, and cream color combination to give it a clean and professional appearance.

## Technologies Used
**Frontend**
- React.js
- HTML
- CSS
- JavaScript
- Axios
- React Router DOM

**Backend**
- Node.js
- Express.js

**Database**
- MySQL

**Other Tools**
- JWT Authentication
- bcryptjs
- Visual Studio Code
- MySQL Workbench
- Git and GitHub

## Project Features
### Administrator
- View the total number of users, stores, and ratings.
- Add new users, administrators, and store owners.
- Add new stores and assign store owners.
- View and manage registered users and stores.
- Search, filter, and sort records.
- View individual user details.
- View store ratings.

### Normal User
- Create an account and log in.
- Browse all registered stores.
- Search stores by name and address.
- View the overall rating of a store.
- Submit ratings between 1 and 5 stars.
- Update previously submitted ratings.
- Change account password.

### Store Owner
- Log in to the store owner dashboard.
- View assigned stores.
- Check the average rating of each store.
- View the users who have rated their stores.
- View the total number of ratings received.
- Change account password.

## How It Works
The frontend is built using React.js, while the backend is developed using Node.js and Express.js.
When a user performs an action, such as logging in, adding a store, or submitting a rating, the frontend sends a request to the backend. The backend processes the request and communicates with the MySQL database.

JWT authentication is used to identify logged-in users and restrict access based on their roles.

## Database Structure
The project uses three main database tables:
- **Users:** Stores user details, passwords, and roles.
- **Stores:** Stores information about registered stores and their owners.
- **Ratings:** Stores ratings submitted by users.

A user can submit only one rating for each store. If they want to change their rating, the existing rating is updated instead of creating a duplicate entry.
Primary keys and foreign keys are used to maintain relationships between these tables.
## Form Validations

The following validations are implemented according to the coding challenge requirements:
- Name must contain 20 to 60 characters.
- Address must not exceed 400 characters.
- Email must be in a valid format.
- Password must contain 8 to 16 characters.
- Password must include at least one uppercase letter and one special character.
- Ratings must be between 1 and 5.
- Duplicate email registrations are not allowed.

## Security
- Passwords are hashed before being stored in the database.
- JWT is used for authentication.
- Users can only access the features available for their roles.
- Backend APIs are protected using authentication middleware.
- Database credentials and other sensitive information are stored in environment variables.

## Project Structure
```text
rating-system/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── .env.example
│   ├── seedAdmin.js
│   └── server.js
│
├── database/
│   └── schema.sql
│
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── App.jsx
│   ├── App.css
│   ├── Dashboard.css
│   └── index.css
│
├── .gitignore
├── package.json
└── README.md
```

## How to Run the Project
### 1. Clone the repository
```bash
git clone https://github.com/rakshita-18/rating-system.git
cd rating-system
```

### 2. Install frontend dependencies
```bash
npm install
```

### 3. Install backend dependencies
```bash
cd backend
npm install
```

### 4. Set up the database
Open MySQL Workbench and execute the SQL script available in:
```text
database/schema.sql
```

This will create the required database and tables.
### 5. Configure the environment variables
Create a `.env` file inside the backend folder and add the following details:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=rating_system
JWT_SECRET=your_long_random_secret
ADMIN_PASSWORD=your_admin_password
FRONTEND_URL=http://localhost:5173
```

Replace the placeholder values with your own credentials.
### 6. Create the administrator account
Run the following command inside the backend folder:
```bash
node seedAdmin.js
```
Administrator email:
```text
admin@ratehub.com
```
Use the password configured in the `.env` file.
### 7. Start the backend
```bash
npm run dev
```

The backend runs at:

http://localhost:5000

### 8. Start the frontend

Open another terminal in the main project folder and run:

```bash
npm run dev
```

Open the application in your browser:

http://localhost:5173

## What I Learned

This project helped me understand how a complete full-stack application works, from designing the frontend to connecting it with the backend and database.

While developing this application, I learned how to work with REST APIs, authentication, role-based access, database relationships, form validations, and React components.

One of the interesting parts of this project was creating three different dashboards within a single application and managing the features available to each user.

I also gained practical experience in debugging errors, handling user inputs, and organizing the project into separate components and modules.

## Future Improvements

In the future, I would like to improve this application by adding:

- Forgot password functionality.
- Email verification.
- Store images and descriptions.
- Written reviews along with star ratings.
- More detailed dashboard statistics.
- Online deployment.

## Developer
Rakshita Shirahatti
B.E. in Computer Science and Engineering  
2026 Graduate
Interested in Software Development, Frontend Development, and Full Stack Development.
GitHub: https://github.com/rakshita-18
