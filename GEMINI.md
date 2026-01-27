# GEMINI.md

## Project Overview

This is a full-stack loan management application called "LoanLogic". It features a React frontend, a Node.js/Express backend, and utilizes Firebase for Google authentication and Firestore for the database.

The application allows users to sign in with their Google account, manage their user profile, and perform file operations like upload, download, and delete. The backend provides a RESTful API for these functionalities, and the frontend consumes this API.

The project is structured as a monorepo, with separate `frontend` and `backend` directories.

## Building and Running

### Installation

To install all dependencies for both the frontend and backend, run the following command from the root directory:

```bash
npm run install:all
```

### Development

To run both the frontend and backend servers in development mode, use the following command from the root directory. This will start the backend server on `http://localhost:5000` and the frontend development server on `http://localhost:3000`.

```bash
npm run dev
```

### Production

To build the frontend for production and start the backend server, run:

```bash
npm run start
```

This will create a production build of the frontend and serve it from the backend.

### Testing

To run tests for the frontend, use:

```bash
npm run test:frontend
```

There are currently no backend tests configured.

## Development Conventions

- **Code Style**: The frontend follows the `react-app` ESLint configuration. The backend does not have a specific linter configured.
- **Commits**: There are no explicit commit message conventions found in the project.
- **Authentication**: Authentication is handled via Google OAuth and Firebase. The frontend sends the Firebase ID token to the backend, which is then verified using the Firebase Admin SDK.
- **API**: The backend provides a RESTful API. The available endpoints are documented in `README.md`.
- **Environment Variables**: The project uses `.env` files for managing environment variables. The `README.md` file contains instructions on how to set them up.
