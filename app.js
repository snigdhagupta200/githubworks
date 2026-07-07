// GitHub Actions Interactive Learning Playground Application Logic

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initTemplates();
  initYAMLBuilder();
  initQuiz();
  initSimulator();
});

/* ----------------------------------------------------
   1. NAVIGATION & DEFAULTS
   ---------------------------------------------------- */
function initNavigation() {
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Mobile menu toggle
  mobileToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    const icon = mobileToggle.querySelector('i');
    if (navMenu.classList.contains('active')) {
      icon.className = 'fa-solid fa-xmark';
    } else {
      icon.className = 'fa-solid fa-bars';
    }
  });

  // Active state highlighting on scroll & click
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Close mobile menu if open
      navMenu.classList.remove('active');
      mobileToggle.querySelector('i').className = 'fa-solid fa-bars';

      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // Simple scroll intersection to update active navigation item
  const sections = document.querySelectorAll('section');
  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPos = window.scrollY + 150; // offset navbar height

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    if (current) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
          link.classList.add('active');
        }
      });
    }
  });
}

/* ----------------------------------------------------
   2. TEMPLATE TABS & CLIPBOARD
   ---------------------------------------------------- */
function initTemplates() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const panes = document.querySelectorAll('.template-pane');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetId = button.getAttribute('data-target');
      
      tabButtons.forEach(btn => btn.classList.remove('active'));
      panes.forEach(pane => pane.classList.remove('active'));

      button.classList.add('active');
      document.getElementById(targetId).classList.add('active');
    });
  });

  // Copy template buttons
  const copyTmplButtons = document.querySelectorAll('.copy-tmpl-btn');
  copyTmplButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const sourceId = btn.getAttribute('data-source');
      const textToCopy = document.getElementById(sourceId).textContent;
      
      navigator.clipboard.writeText(textToCopy).then(() => {
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
        btn.style.backgroundColor = 'var(--color-success)';
        btn.style.color = 'white';

        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.style.backgroundColor = '';
          btn.style.color = '';
        }, 2000);
      }).catch(err => {
        console.error('Failed to copy text: ', err);
      });
    });
  });
}

/* ----------------------------------------------------
   3. WORKFLOW YAML BUILDER
   ---------------------------------------------------- */
function initYAMLBuilder() {
  const inputs = [
    document.getElementById('wf-name'),
    document.getElementById('wf-event-push'),
    document.getElementById('wf-event-pr'),
    document.getElementById('wf-event-manual'),
    document.getElementById('wf-branches'),
    document.getElementById('wf-env'),
    document.getElementById('wf-step-lint'),
    document.getElementById('wf-step-test'),
    document.getElementById('wf-step-build')
  ];

  // Regenerate YAML whenever any input changes
  inputs.forEach(input => {
    if (input) {
      input.addEventListener('input', generateYAML);
      input.addEventListener('change', generateYAML);
    }
  });

  // Initial generation
  generateYAML();

  // Copy YAML button
  const btnCopyYaml = document.getElementById('btn-copy-yaml');
  btnCopyYaml.addEventListener('click', () => {
    const yamlCode = document.getElementById('yaml-code').textContent;
    navigator.clipboard.writeText(yamlCode).then(() => {
      const originalText = btnCopyYaml.innerHTML;
      btnCopyYaml.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
      btnCopyYaml.style.backgroundColor = 'var(--color-success)';
      btnCopyYaml.style.color = 'white';

      setTimeout(() => {
        btnCopyYaml.innerHTML = originalText;
        btnCopyYaml.style.backgroundColor = '';
        btnCopyYaml.style.color = '';
      }, 2000);
    });
  });
}

function generateYAML() {
  const name = document.getElementById('wf-name').value || 'CI/CD Pipeline';
  const pushEnabled = document.getElementById('wf-event-push').checked;
  const prEnabled = document.getElementById('wf-event-pr').checked;
  const manualEnabled = document.getElementById('wf-event-manual').checked;
  const branchesInput = document.getElementById('wf-branches').value;
  const env = document.getElementById('wf-env').value;
  const lintEnabled = document.getElementById('wf-step-lint').checked;
  const testEnabled = document.getElementById('wf-step-test').checked;
  const buildEnabled = document.getElementById('wf-step-build').checked;

  const branches = branchesInput.split(',').map(b => b.trim()).filter(b => b.length > 0);

  let yaml = `name: ${name}\n\non:\n`;

  if (pushEnabled) {
    yaml += `  push:\n`;
    if (branches.length > 0) {
      yaml += `    branches: [ ${branches.join(', ')} ]\n`;
    }
  }

  if (prEnabled) {
    yaml += `  pull_request:\n`;
    if (branches.length > 0) {
      yaml += `    branches: [ ${branches.join(', ')} ]\n`;
    }
  }

  if (manualEnabled) {
    yaml += `  workflow_dispatch:\n`;
  }

  if (!pushEnabled && !prEnabled && !manualEnabled) {
    yaml += `  # Choose at least one trigger event above\n`;
  }

  yaml += `\njobs:\n`;

  // Define Job
  yaml += `  build-and-test:\n`;
  yaml += `    runs-on: ubuntu-latest\n\n`;
  yaml += `    steps:\n`;
  yaml += `      - name: Checkout Repository\n`;
  yaml += `        uses: actions/checkout@v4\n\n`;

  // Setup Language environment
  if (env === 'node') {
    yaml += `      - name: Setup Node.js Environment\n`;
    yaml += `        uses: actions/setup-node@v4\n`;
    yaml += `        with:\n`;
    yaml += `          node-version: '20'\n`;
    yaml += `          cache: 'npm'\n\n`;
    yaml += `      - name: Install Dependencies\n`;
    yaml += `        run: npm ci\n\n`;

    if (lintEnabled) {
      yaml += `      - name: Code Quality Lint\n`;
      yaml += `        run: npm run lint --if-present\n\n`;
    }
    if (testEnabled) {
      yaml += `      - name: Execute Tests\n`;
      yaml += `        run: npm test\n\n`;
    }
    if (buildEnabled) {
      yaml += `      - name: Build Production Package\n`;
      yaml += `        run: npm run build\n\n`;
    }
  } else if (env === 'python') {
    yaml += `      - name: Setup Python Runtime\n`;
    yaml += `        uses: actions/setup-python@v5\n`;
    yaml += `        with:\n`;
    yaml += `          python-version: '3.10'\n\n`;
    yaml += `      - name: Install Pip Packages\n`;
    yaml += `        run: |\n`;
    yaml += `          python -m pip install --upgrade pip\n`;
    yaml += `          if [ -f requirements.txt ]; then pip install -r requirements.txt; fi\n\n`;

    if (lintEnabled) {
      yaml += `      - name: Lint Code\n`;
      yaml += `        run: |\n`;
      yaml += `          pip install flake8\n`;
      yaml += `          flake8 . --count --max-line-length=127 --statistics\n\n`;
    }
    if (testEnabled) {
      yaml += `      - name: Execute Tests\n`;
      yaml += `        run: |\n`;
      yaml += `          pip install pytest\n`;
      yaml += `          pytest\n\n`;
    }
  } else if (env === 'docker') {
    yaml += `      - name: Set up QEMU (for multi-arch build)\n`;
    yaml += `        uses: docker/setup-qemu-action@v3\n\n`;
    yaml += `      - name: Set up Docker Buildx\n`;
    yaml += `        uses: docker/setup-buildx-action@v3\n\n`;
    yaml += `      - name: Build Local Image\n`;
    yaml += `        run: docker build . --file Dockerfile\n\n`;
  }

  // Trim trailing newlines and set
  document.getElementById('yaml-code').textContent = yaml.trim();
}

/* ----------------------------------------------------
   4. PIPELINE SIMULATOR
   ---------------------------------------------------- */
function initSimulator() {
  const btnRun = document.getElementById('btn-run-simulation');
  const logsContainer = document.getElementById('terminal-logs');
  const triggerPush = document.getElementById('label-trigger-push');
  const triggerPR = document.getElementById('label-trigger-pr');

  // Trigger event selector cards styling
  triggerPush.addEventListener('click', () => {
    triggerPush.classList.add('active');
    triggerPR.classList.remove('active');
    document.getElementById('node-event-name').textContent = 'git push';
  });

  triggerPR.addEventListener('click', () => {
    triggerPR.classList.add('active');
    triggerPush.classList.remove('active');
    document.getElementById('node-event-name').textContent = 'pull_request';
  });

  btnRun.addEventListener('click', () => {
    runPipelineSimulation();
  });
}

function runPipelineSimulation() {
  const btnRun = document.getElementById('btn-run-simulation');
  const scenario = document.getElementById('sim-scenario').value;
  const eventName = document.querySelector('.radio-card.active input').value;
  
  // Elements to update
  const runStatus = document.getElementById('sim-run-status');
  
  // Pipeline Canvas Nodes
  const nodeEvent = document.getElementById('node-event');
  const connector1 = document.getElementById('connector-1');
  const nodeJobTest = document.getElementById('node-job-test');
  const connector2 = document.getElementById('connector-2');
  const nodeJobDeploy = document.getElementById('node-job-deploy');
  
  // Job statuses text
  const statusTest = document.getElementById('status-job-test');
  const statusDeploy = document.getElementById('status-job-deploy');

  // Test Job Steps
  const stepTCheckout = document.getElementById('step-test-checkout');
  const stepTSetup = document.getElementById('step-test-setup');
  const stepTDeps = document.getElementById('step-test-deps');
  const stepTRun = document.getElementById('step-test-run');

  // Deploy Job Steps
  const stepDCheckout = document.getElementById('step-deploy-checkout');
  const stepDPages = document.getElementById('step-deploy-pages');
  const stepDUpload = document.getElementById('step-deploy-upload');
  const stepDPublish = document.getElementById('step-deploy-publish');

  // Disable inputs during run
  btnRun.disabled = true;
  document.querySelectorAll('input[name="trigger-event"]').forEach(el => el.disabled = true);
  document.getElementById('sim-scenario').disabled = true;
  
  // Reset nodes classes
  const nodes = [nodeJobTest, nodeJobDeploy];
  const connectors = [connector1, connector2];
  const steps = [
    stepTCheckout, stepTSetup, stepTDeps, stepTRun,
    stepDCheckout, stepDPages, stepDUpload, stepDPublish
  ];

  nodes.forEach(n => n.className = 'pipeline-node node-job');
  connectors.forEach(c => c.className = 'connector');
  steps.forEach(s => {
    s.className = '';
    s.querySelector('i').className = 'fa-regular fa-circle';
  });

  // Clear Logs
  const logsContainer = document.getElementById('terminal-logs');
  logsContainer.innerHTML = '';

  // Utility to append log
  function log(text, type = 'system') {
    const line = document.createElement('div');
    line.className = `log-line ${type}`;
    // Include timestamp
    const now = new Date();
    const timeStr = now.toISOString().slice(11, 19);
    line.innerHTML = `[${timeStr}] ${text}`;
    logsContainer.appendChild(line);
    logsContainer.scrollTop = logsContainer.scrollHeight;
  }

  // Animation timeline
  log(`Initializing runner for workflow trigger: <strong>${eventName}</strong>`, 'system');
  runStatus.className = 'run-status-badge running';
  runStatus.innerHTML = '<i class="fa-solid fa-circle-notch"></i> Running';

  // Step 1: Trigger Event
  setTimeout(() => {
    log(`GitHub received event '${eventName}'. Matching workflows found: 2 jobs scheduled.`, 'success');
    connector1.classList.add('active');
  }, 1000);

  // Step 2: Test Job Spin Up
  setTimeout(() => {
    nodeJobTest.classList.add('active');
    statusTest.textContent = 'Running';
    log(`[Job: Test] Runner requested. Spinning up virtual environment 'ubuntu-latest'...`, 'system');
  }, 2000);

  // Step 3: Test Job - Checkout
  setTimeout(() => {
    animateStep(stepTCheckout, 'running');
    log(`[Job: Test] Running: Actions Checkout v4`, 'cmd');
    log(`[Job: Test] Syncing git repository repository contents...`, 'system');
  }, 3500);

  setTimeout(() => {
    animateStep(stepTCheckout, 'success');
    log(`[Job: Test] Checkout success. SHA: a8f7c19b (Commit: setup github actions playground)`, 'success');
  }, 4800);

  // Step 4: Test Job - Setup Node
  setTimeout(() => {
    animateStep(stepTSetup, 'running');
    log(`[Job: Test] Running: Setup Node.js Environment v4`, 'cmd');
  }, 5500);

  setTimeout(() => {
    animateStep(stepTSetup, 'success');
    log(`[Job: Test] Resolved Node version 20.11.0. Installed credentials successfully.`, 'success');
  }, 6800);

  // Step 5: Test Job - Install dependencies
  setTimeout(() => {
    animateStep(stepTDeps, 'running');
    log(`[Job: Test] Running command: <code>npm install</code>`, 'cmd');
  }, 7500);

  setTimeout(() => {
    animateStep(stepTDeps, 'success');
    log(`[Job: Test] audited 42 packages in 842ms. Found 0 vulnerabilities.`, 'success');
  }, 9000);

  // Step 6: Test Job - Run Tests (SCENARIO SWITCH)
  setTimeout(() => {
    animateStep(stepTRun, 'running');
    log(`[Job: Test] Running command: <code>npm test</code> (node --test)`, 'cmd');
  }, 9800);

  if (scenario === 'success') {
    // PASSING BUILD
    setTimeout(() => {
      animateStep(stepTRun, 'success');
      log(`[Job: Test] ✔ addition works correctly (12ms)`, 'success');
      log(`[Job: Test] ✔ subtraction works correctly (2ms)`, 'success');
      log(`[Job: Test] ✔ multiplication works correctly (1ms)`, 'success');
      log(`[Job: Test] ✔ division works correctly (1ms)`, 'success');
      log(`[Job: Test] ✔ division by zero throws error (1ms)`, 'success');
      log(`[Job: Test] All tests passed! Execution completed.`, 'success');
      nodeJobTest.className = 'pipeline-node node-job success';
      statusTest.textContent = 'Success';
    }, 11500);

    // Deploy Job Start
    setTimeout(() => {
      connector2.classList.add('active');
      nodeJobDeploy.classList.add('active');
      statusDeploy.textContent = 'Running';
      log(`[Job: Deploy] Triggered due to successful test job on branch 'main'. Spinning up runner...`, 'system');
    }, 13000);

    // Deploy Job - Checkout
    setTimeout(() => {
      animateStep(stepDCheckout, 'running');
      log(`[Job: Deploy] Running Actions Checkout v4`, 'cmd');
    }, 14500);

    setTimeout(() => {
      animateStep(stepDCheckout, 'success');
      log(`[Job: Deploy] Synchronized workspace.`, 'success');
    }, 15500);

    // Deploy Job - Setup Pages
    setTimeout(() => {
      animateStep(stepDPages, 'running');
      log(`[Job: Deploy] Running: Configure GitHub Pages v4`, 'cmd');
    }, 16200);

    setTimeout(() => {
      animateStep(stepDPages, 'success');
      log(`[Job: Deploy] Pages initialized. Output URL: <strong>https://snigdha.github.io/githubworks/</strong>`, 'success');
    }, 17500);

    // Deploy Job - Upload Artifact
    setTimeout(() => {
      animateStep(stepDUpload, 'running');
      log(`[Job: Deploy] Running: Upload pages artifact v3`, 'cmd');
      log(`[Job: Deploy] Packaging files: index.html, style.css, app.js...`, 'system');
    }, 18200);

    setTimeout(() => {
      animateStep(stepDUpload, 'success');
      log(`[Job: Deploy] Created artifact 'github-pages' (154 KB). Uploaded to storage.`, 'success');
    }, 19800);

    // Deploy Job - Publish to pages
    setTimeout(() => {
      animateStep(stepDPublish, 'running');
      log(`[Job: Deploy] Running: Deploy Pages v4`, 'cmd');
      log(`[Job: Deploy] Sending payload to CDN deployment endpoint...`, 'system');
    }, 20500);

    setTimeout(() => {
      animateStep(stepDPublish, 'success');
      log(`[Job: Deploy] Deployment succeeded! Live URL: <a href="#" onclick="alert('This is a simulated URL. In production, this hosts your dashboard on GitHub Pages!'); return false;" style="color:var(--color-secondary); font-weight:bold;">https://snigdha.github.io/githubworks/</a>`, 'success');
      nodeJobDeploy.className = 'pipeline-node node-job success';
      statusDeploy.textContent = 'Success';
      
      connector2.className = 'connector success';
      runStatus.className = 'run-status-badge success';
      runStatus.innerHTML = '<i class="fa-solid fa-circle-check"></i> Success';
      log(`[SYSTEM] Workflow run completed successfully. Build is green.`, 'success');
      
      // Re-enable run controls
      enableSimulationControls();
    }, 22500);

  } else {
    // FAILING BUILD
    setTimeout(() => {
      animateStep(stepTRun, 'failure');
      log(`[Job: Test] ✔ addition works correctly (12ms)`, 'success');
      log(`[Job: Test] ✖ division by zero throws error (1ms)`, 'error');
      log(`[Job: Test]    Error: AssertionError [ERR_ASSERTION]: Expected: 'Cannot divide by zero!', Actual: undefined`, 'error');
      log(`[Job: Test]    at TestContext.<anonymous> (math.test.js:25:10)`, 'error');
      log(`[Job: Test] ✖ division works correctly (1ms)`, 'error');
      log(`[Job: Test]    Error: Cannot divide by zero!`, 'error');
      log(`[Job: Test]    at divide (math.js:18:11)`, 'error');
      log(`[Job: Test] Process completed with exit code 1.`, 'error');
      log(`[Job: Test] Error: Build failed! Failing run.`, 'error');
      nodeJobTest.className = 'pipeline-node node-job failure';
      statusTest.textContent = 'Failure';
      runStatus.className = 'run-status-badge failure';
      runStatus.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Failure';
    }, 11500);

    // Cancel subsequent Jobs
    setTimeout(() => {
      connector2.classList.add('failure');
      nodeJobDeploy.className = 'pipeline-node node-job failure';
      statusDeploy.textContent = 'Skipped';
      log(`[Job: Deploy] Job skipped: dependency job 'Test' failed.`, 'warning');
      
      // Cancel steps
      stepDCheckout.querySelector('i').className = 'fa-solid fa-ban';
      stepDPages.querySelector('i').className = 'fa-solid fa-ban';
      stepDUpload.querySelector('i').className = 'fa-solid fa-ban';
      stepDPublish.querySelector('i').className = 'fa-solid fa-ban';
      
      log(`[SYSTEM] Workflow run aborted due to job failure. Developer notified via email.`, 'error');
      
      // Re-enable run controls
      enableSimulationControls();
    }, 13000);
  }

  function animateStep(element, state) {
    if (state === 'running') {
      element.className = 'running';
      element.querySelector('i').className = 'fa-solid fa-circle-notch';
    } else if (state === 'success') {
      element.className = 'success';
      element.querySelector('i').className = 'fa-solid fa-circle-check';
    } else if (state === 'failure') {
      element.className = 'failure';
      element.querySelector('i').className = 'fa-solid fa-circle-xmark';
    }
  }

  function enableSimulationControls() {
    btnRun.disabled = false;
    document.querySelectorAll('input[name="trigger-event"]').forEach(el => el.disabled = false);
    document.getElementById('sim-scenario').disabled = false;
  }
}

/* ----------------------------------------------------
   5. INTERACTIVE KNOWLEDGE QUIZ
   ---------------------------------------------------- */
const quizData = [
  {
    question: "What is a GitHub Actions 'Runner'?",
    options: [
      "A script that runs on your local machine to upload files",
      "A server environment hosted by GitHub (or self-hosted) that executes workflow job tasks",
      "A git commit hook that blocks bad code formatting",
      "The GitHub employee assigned to review your repository"
    ],
    answer: 1,
    explanation: "A Runner is a virtual machine or container running the GitHub Actions runner application. It polls GitHub for jobs, executes steps, and reports progress back to GitHub."
  },
  {
    question: "Where must your GitHub Actions workflow configuration files be stored?",
    options: [
      "In a folder named .github/workflows/ at the root of the repository",
      "In the root package.json under the 'workflows' key",
      "Directly in the repository root directory as workflow.yml",
      "Under settings -> Webhooks in the GitHub dashboard UI"
    ],
    answer: 0,
    explanation: "GitHub Actions parses workflow definitions stored in YAML format specifically inside the `.github/workflows/` directory at the root of your repo."
  },
  {
    question: "Which trigger event allows you to run a workflow manually from the GitHub UI?",
    options: [
      "on: manual_trigger",
      "on: push",
      "on: workflow_dispatch",
      "on: click"
    ],
    answer: 2,
    explanation: "The `workflow_dispatch` event tells GitHub to show a 'Run workflow' button in the Actions tab, letting you input variables and trigger jobs manually."
  },
  {
    question: "How should sensitive keys (like API tokens or cloud credentials) be reference in workflows?",
    options: [
      "Hardcoded inside the workflow YAML file",
      "Imported from a private local .env file",
      "Accessed securely via GitHub Secrets using the syntax ${{ secrets.SECRET_NAME }}",
      "Sent via repository variables using ${{ vars.SECRET_NAME }}"
    ],
    answer: 2,
    explanation: "Secrets are encrypted values created in your repository settings. They are never exposed in logs and can only be accessed securely using the `${{ secrets.NAME }}` syntax."
  },
  {
    question: "By default, multiple separate jobs in a single workflow run in what order?",
    options: [
      "Sequentially, in alphabetical order",
      "Sequentially, in the order they are written in the YAML file",
      "In parallel (simultaneously) across multiple runners",
      "One by one, randomly decided by GitHub"
    ],
    answer: 2,
    explanation: "Jobs run in parallel by default to speed up build pipelines. If you want a job to wait for another to finish, you must define dependencies using the `needs: <job_id>` keyword."
  }
];

let currentQuestion = 0;
let score = 0;
let userHasSelected = false;

function initQuiz() {
  const btnNext = document.getElementById('btn-next-question');
  const btnRestart = document.getElementById('btn-restart-quiz');

  btnNext.addEventListener('click', loadNextQuestion);
  btnRestart.addEventListener('click', restartQuiz);

  loadQuestion();
}

function loadQuestion() {
  userHasSelected = false;
  const qData = quizData[currentQuestion];
  
  // Progress Bar
  const progressFill = document.getElementById('quiz-progress');
  const progressPercent = ((currentQuestion) / quizData.length) * 100;
  progressFill.style.width = `${progressPercent}%`;

  // Question details
  document.getElementById('quiz-q-num').textContent = `Question ${currentQuestion + 1} of ${quizData.length}`;
  document.getElementById('quiz-score-val').textContent = `Score: ${score}/${currentQuestion}`;
  document.getElementById('quiz-question').textContent = qData.question;

  // Options
  const optionsContainer = document.getElementById('quiz-options');
  optionsContainer.innerHTML = '';

  qData.options.forEach((optText, index) => {
    const btnOpt = document.createElement('button');
    btnOpt.className = 'quiz-option';
    btnOpt.textContent = optText;
    btnOpt.addEventListener('click', () => handleOptionClick(index, btnOpt));
    optionsContainer.appendChild(btnOpt);
  });

  // Hide feedback panel
  document.getElementById('quiz-feedback').className = 'quiz-feedback hidden';
}

function handleOptionClick(selectedIndex, optionElement) {
  if (userHasSelected) return; // Prevent multiple selection clicks
  userHasSelected = true;

  const qData = quizData[currentQuestion];
  const optionsButtons = document.querySelectorAll('.quiz-option');

  optionsButtons.forEach(btn => btn.classList.add('disabled'));

  const feedbackContainer = document.getElementById('quiz-feedback');
  const resultText = document.getElementById('feedback-result-text');
  const explanationText = document.getElementById('feedback-explanation');

  if (selectedIndex === qData.answer) {
    // Correct
    score++;
    optionElement.className = 'quiz-option selected-correct disabled';
    feedbackContainer.className = 'quiz-feedback correct';
    resultText.innerHTML = '<i class="fa-solid fa-circle-check"></i> Correct!';
  } else {
    // Incorrect
    optionElement.className = 'quiz-option selected-wrong disabled';
    optionsButtons[qData.answer].className = 'quiz-option selected-correct disabled';
    feedbackContainer.className = 'quiz-feedback incorrect';
    resultText.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Incorrect';
  }

  explanationText.textContent = qData.explanation;
  
  // Update intermediate score text
  document.getElementById('quiz-score-val').textContent = `Score: ${score}/${currentQuestion + 1}`;
}

function loadNextQuestion() {
  currentQuestion++;
  if (currentQuestion < quizData.length) {
    loadQuestion();
  } else {
    showQuizCompletion();
  }
}

function showQuizCompletion() {
  // Fill progress to 100%
  document.getElementById('quiz-progress').style.width = '100%';

  document.getElementById('quiz-card').classList.add('hidden');
  const completionScreen = document.getElementById('quiz-completion');
  completionScreen.classList.remove('hidden');

  document.getElementById('final-score').textContent = score;
  
  const evalEl = document.getElementById('completion-eval');
  if (score === 5) {
    evalEl.innerHTML = '🎉 Outstanding! You are officially a <strong>GitHub Actions Master</strong>! You fully understand workflows, runners, secrets, and parallel jobs. Go set up your pipelines!';
  } else if (score >= 3) {
    evalEl.innerHTML = '👍 Good job! You have a solid grasp of GitHub Actions fundamentals. Review the questions you missed and try again to get a perfect score!';
  } else {
    evalEl.innerHTML = '📚 Keep learning! GitHub Actions is very powerful, and a bit of study will help you master it. Read the templates and guide below and try the quiz again.';
  }
}

function restartQuiz() {
  currentQuestion = 0;
  score = 0;
  document.getElementById('quiz-completion').classList.add('hidden');
  document.getElementById('quiz-card').classList.remove('hidden');
  loadQuestion();
}
