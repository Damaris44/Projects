# Damaris44 - Software Engineering & Academic Portfolio

This is my portfolio of software engineering and university projects developed during my Computer Science B.Sc. (English program) at the West University of Timișoara. The repository showcases full-stack web applications, AI-integrated systems, and C command-line tools.

---

## Projects

### 1. AutoMinutes — Meeting Management & AI Insights App (IBM Team Project)
**Technologies:** React 19, TypeScript, Vite, Tailwind CSS, Zustand, PDF.js, Java 21, Spring Boot 3.4, PostgreSQL, Ollama AI, Swagger/OpenAPI  
**Description:**  
- Full-stack AI meeting assistant designed to analyze meeting transcripts (`.txt` and `.pdf` uploads) and automatically generate structured summaries, detailed notes, key decisions, and participant-assigned action items.  
- Built a modular frontend following Atomic Design architecture with client-side PDF parsing (`pdfjs-dist`), Zustand state management, and a 3-column Kanban task board (`Open`, `In Progress`, `Done`) with deadline tracking.  
- Developed RESTful backend services using Java 21, Spring Boot 3.4, Spring Data JPA, and PostgreSQL, documented with Swagger/OpenAPI.  
- Integrated Ollama AI (`OllamaService`) to process raw transcripts into structured JSON insights and automatically map extracted tasks and deadlines to meeting participants[cite: 6, 15, 29, 33, 43, 57, 58].

---

### 2. Personal Blog Website (`lab1`, `Django`, `Django2`)
**Technologies:** HTML5, CSS3, JavaScript, Django, Python  
**Description:**  
- Responsive multi-page web application (Home, About, Gallery, Contact Form, ChatBot).  
- Backend built with Django and Python; frontend styled with custom CSS animations.  
- Interactive JavaScript ChatBot with Q&A logic and contact form with regex validation.  
- Deployed and hosted on GitHub Pages.

---

### 3. Electronic Wallet System (`pp`)
**Technologies:** C  
**Description:**  
- Console application for managing electronic payment cards (add, view, delete).  
- Card validation logic: 16-digit card number verification and expiration date format (`MM/YY`).  
- Data persistence using text files (`wallet.txt`) and sorting by view count.  
- Colorized terminal interface (ANSI escape codes) with cross-platform Windows/Linux support.

---

### 4. To-Do List Management App (`todo_app_complete_vscode`)
**Technologies:** C  
**Description:**  
- CLI tool for managing task lists: create, edit, delete, and mark tasks as completed.  
- Data persistence via text files (`tasks.txt`) with automated cleanup of completed lists.  
- Key contribution: core task management and automated deletion logic, plus collaborative work on the CLI interface.
