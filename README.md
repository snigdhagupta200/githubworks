# GitHub Actions Interactive Learning Playground 🚀

Welcome to the GitHub Actions Interactive Learning Hub! This project is designed to help you learn, demo, and master GitHub Actions CI/CD pipelines quickly and effectively.

It is split into two halves:
1. **The Interactive Web App (`index.html`, `style.css`, `app.js`)**: A premium web dashboard with an interactive pipeline simulator (success/failure scenarios), a YAML builder wizard, a knowledge quiz, and templates.
2. **The Local Project Workspace**: A pre-configured Node.js workspace containing unit tests, a CI test workflow (`.github/workflows/ci.yml`), and a CD deployment workflow (`.github/workflows/deploy.yml`).

---

## 🌟 Key GitHub Actions Features Highlighted
* **2,000 Free Minutes per Month**: Free compute time for private repositories (unlimited for public repos) to run your workflows.
* **Continuous Integration (CI)**: Runs your test suite automatically on every single `push` or `pull_request` to verify that your branch doesn't contain bugs.
* **Continuous Deployment (CD)**: Automatically deploys the interactive web application to **GitHub Pages** as soon as you push code changes to the `main` branch.
* **Zero External Tools Needed**: Everything runs inside GitHub's native environment. No third-party hosting, servers, or build tools are required!

---

## 📁 Repository Structure
```
githubworks/
├── .github/
│   └── workflows/
│       ├── ci.yml             # Runs npm test on push & pull requests
│       └── deploy.yml         # Deploys interactive dashboard to GitHub Pages
├── src/
│   ├── math.js                # Core utility logic (functions to test)
│   └── math.test.js           # Unit tests using Node.js native test runner
├── index.html                 # Interactive Learning Hub HTML layout
├── style.css                  # Premium responsive styling (glassmorphism)
├── app.js                     # Interactive simulator, YAML generator & quiz logic
├── package.json               # Node project configuration & test scripts
└── README.md                  # This documentation file
```

---

## 🔍 Why are these workflow files needed?

### 1. `ci.yml` (Continuous Integration)
* **What it does**: Automatically checks out your code, sets up Node.js, installs dependencies, and runs the test suite (`npm test`) whenever you commit code or open a Pull Request.
* **Why it's needed**:
  * **Prevents Broken Code**: It acts as a safety gate. If you or a teammate write buggy code that breaks tests, `ci.yml` will fail (turn red). You will see a failure warning next to your commit and on Pull Requests, preventing you from merging broken code into production.
  * **Fast Feedback**: Developers get instant feedback on whether their changes are compatible with the rest of the application without having to run tests manually every time.

### 2. `deploy.yml` (Continuous Deployment)
* **What it does**: Automatically publishes the interactive dashboard files (`index.html`, `style.css`, `app.js`) to GitHub Pages whenever code is pushed or merged into the `main` branch.
* **Why it's needed**:
  * **Automates Release**: Without this, you would have to build/compile your files manually, log in to a hosting service, and upload them one by one.
  * **Guarantees Up-to-Date Sites**: As soon as code is approved and pushed to the main branch, it is live. This eliminates human error and guarantees the production version of your website is always in sync with your source code.

---

## 🚀 How to Run This Project Live on GitHub

To see GitHub Actions execute in real-time, push this project to your personal GitHub account.

### Step 1: Create a Repository on GitHub
1. Go to your [GitHub Dashboard](https://github.com/new).
2. Create a repository named `githubworks` (or any other name).
3. Keep it **Public** (recommended so you get unlimited free runner minutes).
4. **Do not** add a README, license, or `.gitignore` (as these are already in this workspace).

### Step 2: Push the Files to GitHub
Open your local terminal in this project directory and run the following commands to initialize Git and upload the code:

```bash
# 1. Initialize local Git repository
git init

# 2. Add all project files
git add .

# 3. Create initial commit
git commit -m "feat: setup github actions learning playground"

# 4. Rename main branch
git branch -M main

# 5. Link local repository to GitHub (replace with your username and repo name)
git remote add origin https://github.com/<your-github-username>/<your-repo-name>.git

# 6. Push code to main branch
git push -u origin main
```

### Step 3: Enable GitHub Pages Deployments
To allow GitHub Actions to build and host your interactive guide:
1. Go to your repository settings page on GitHub.
2. Click on **Pages** in the left-hand sidebar menu.
3. In the **Build and deployment** section, look for **Source**.
4. Change this dropdown from "Deploy from a branch" to **GitHub Actions**.

---

## ⚡ What to Observe Once Pushed

### 1. View Actions Running Live
Click on the **Actions** tab on your GitHub repository. You will see two workflows running concurrently:
* **Continuous Integration**: Clones code, installs dependencies, and runs the test suite (`npm test`).
* **Deploy Interactive Guide to GitHub Pages**: Checks out code, configures GitHub Pages, uploads static web artifacts, and deploys the dashboard.

### 2. Visit Your Deployed Dashboard
Once the deployment job completes successfully, a green checkmark will appear. Click on the deployment step to see the live URL (usually `https://<your-username>.github.io/<your-repo-name>/`). Visit it to access your hosted learning dashboard!

### 3. Practice a CI Pipeline Failure 🔴
To experience a real-world pipeline failure and learn how GitHub reports it:
1. Open [src/math.test.js](file:///home/snigdha/Projects/githubworks/src/math.test.js) in your text editor.
2. Modify a test assertion to be deliberately wrong. For example:
   ```javascript
   // Change this:
   assert.strictEqual(add(2, 3), 5);
   // To this:
   assert.strictEqual(add(2, 3), 6);
   ```
3. Save the file.
4. Commit and push the changes:
   ```bash
   git add src/math.test.js
   git commit -m "test: trigger deliberate CI failure"
   git push
   ```
5. Return to the **Actions** tab on GitHub. The test suite runner will fail, turning red, and GitHub will send you an email alerting you of the broken build.
6. Revert the test code block back to normal, commit and push again to watch the build go back to green!

---

## 🛠️ Local Development (Optional)
If you want to view the interactive dashboard locally without pushing to GitHub, you can start a simple server using Python (which is pre-installed):

```bash
# Start a simple web server
python3 -m http.server 8000
```
Then open `http://localhost:8000` in your web browser!
