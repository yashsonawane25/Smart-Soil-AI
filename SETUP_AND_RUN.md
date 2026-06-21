# Smart Soil AI - Quick Setup & Execution Guide

If you just received this project as a ZIP file and have **nothing set up** on your laptop, follow this step-by-step guide to get the platform up and running in less than 5 minutes.

---

## Prerequisites (Install these first)

Before running the application, you must install two tools: **Python** (for the AI backend models) and **Node.js** (for the frontend website).

### Step 1: Install Python (AI Backend)
1. Download Python 3.11 or 3.12 from the official website: [Python Downloads](https://www.python.org/downloads/)
2. Open the installer.
3. **CRITICAL STEP:** At the very bottom of the installer window, check the box that says **"Add python.exe to PATH"**. (If you skip this, the run commands will fail).
4. Click **Install Now** and wait for it to finish.

### Step 2: Install Node.js (Frontend Client)
1. Download the LTS version of Node.js from the official website: [Node.js Downloads](https://nodejs.org/)
2. Open the installer and click **Next** through the setup prompts (leave all default settings checked).
3. Click **Install** and wait for it to finish.

---

## Setting Up and Running the Project

Now that Python and Node.js are installed:
1. **Unzip** the project folder onto your desktop or documents folder.
2. Open the unzipped folder (you should see folders like `backend`, `frontend`, and files like `smartsoil.db`).

Follow these steps to run both parts:

### Phase 1: Start the Backend (AI Model & APIs)
1. Open your terminal:
   * **Windows:** Search for **PowerShell** or **Command Prompt** in the Start Menu, open it, and type:
     ```powershell
     cd "path/to/extracted/folder"
     ```
     *(Hint: Replace `path/to/extracted/folder` with the actual folder path, or open the folder in Windows Explorer, shift+right-click in empty space, and choose "Open PowerShell window here").*
2. Install Python packages:
   ```powershell
   pip install -r backend/requirements.txt
   ```
   *(Wait for the download and installation to complete).*
3. Start the backend:
   ```powershell
   # Windows PowerShell environment variables
   $env:PYTHONPATH="."
   $env:PYTHONIOENCODING="utf-8"

   python backend/main.py
   ```
   *(Keep this terminal open. You will see a success message: "Smart Soil AI Backend successfully initialized and models loaded!")*

---

### Phase 2: Start the Frontend (Visual Website)
1. Open a **second terminal window** and navigate to the `frontend` folder:
   ```powershell
   cd "path/to/extracted/folder/frontend"
   ```
2. Install Node packages:
   ```powershell
   npm install
   ```
   *(This downloads the React, Tailwind CSS, and chart components. It might take a minute).*
3. Launch the development server:
   ```powershell
   npm run dev
   ```
   *(You will see a success message showing the website is live at `http://localhost:3000/`).*

---

## 4. Open the App in Your Browser

1. Open your web browser (Chrome, Edge, Safari, Firefox).
2. Go to: **`http://localhost:3000/`**
3. Log in with the pre-seeded farmer account:
   * **Email:** `farmer@smartsoil.ai`
   * **Password:** `password123`

---

## Troubleshooting Tips

*   **Error: "python/pip is not recognized..."**
    *   This means you forgot to check the **"Add python.exe to PATH"** checkbox during the Python installation. Uninstall Python, run the installer again, make sure to check that box, and install.
*   **Error: "npm is not recognized..."**
    *   Restart your terminal window (or restart your laptop) so the system registers the newly installed Node.js variables.
*   **Database Warnings:**
    *   You do not need to install Postgres or SQLite. The backend generates `smartsoil.db` automatically in the root folder when started, so it is fully zero-config!
