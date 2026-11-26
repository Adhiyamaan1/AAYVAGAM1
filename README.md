# AAYVAGAM – Biotechnology Digital Laboratory & Learning Management Platform

AAYVAGAM is an integrated, full-stack digital laboratory and learning management platform built specifically for college biotechnology departments. It connects **Students**, **Faculty/Teachers**, **Lab Technicians**, and **Department Administrators** under a unified, responsive interface following the mint-green and emerald university design language.

---

## 🌟 Key Features

### 1. Public Portal & Interactive Landing Page
- Modern university hero section with **live Three.js 3D DNA Double Helix** (interactive auto-rotation, manual rotation, zoom, reset, scientifically distinguishable nucleotide colors: A, T, G, C).
- Interactive overview of the 6 core biotechnology subjects, virtual lab modules, and tools.
- Dynamic **Core Team section** administered through the backend (no invented faculty profiles).
- Responsive header, navigation drawer, and department contact footer.

### 2. Multi-Role Authentication & Access Control
- Independent login and registration workflows for:
  - **Student**: Access to learning modules, lab tools, quizzes, assigned experiments, and virtual labs.
  - **Teacher / Faculty**: Classroom creation, experiment assignment, protocol customization, protocol link sharing, and student submission grading.
  - **Lab Technician**: Real-time equipment inventory, chemical & reagent stock tracking, calibration schedules, maintenance requests, safety/waste disposal audits, and lab prep checklists.
  - **Administrator**: User activation/deactivation, core team profile management, site settings, and full audit logging.
- JWT-based authentication (`djangorestframework-simplejwt`) with backend permission enforcement.
- Demo accounts pre-configured for instant evaluation.

### 3. Student Portal
- **Learning Resources**: 6 structured subject modules:
  1. *Microbiology*
  2. *Biochemistry*
  3. *Molecular Biology*
  4. *Cell Biology*
  5. *Bioinformatics*
  6. *Immunology*
  - Includes modules, topics, learning objectives, study notes, practical notes, downloadable materials, and related experiments with full text search.
- **Equipment Learning**: High-resolution equipment library detailing working principles, component parts, standard operating procedures (SOPs), safety guidelines, and maintenance schedules.
- **Scientific Lab Calculators**:
  - *Molarity and Dilution Calculator* ($C_1 V_1 = C_2 V_2$) with automated solvent volume deduction and calculation steps.
  - *Reagent Preparation Calculator* ($m = M \times V \times MW$) with step-by-step preparation guides.
  - *Serial Dilution Calculator* (10-fold or custom factor across up to 12 dilution steps with dilution tables).
  - *Unit Converter* across volume, mass, concentration, length, and temperature.
- **Practice & Viva Zone**:
  - Subject-wise viva voce questions with searchable model answers.
  - Guided experiment practice modules with objectives, equipment, and observations.
  - Timed multiple-choice quizzes with automated scoring, detailed explanations, and attempt history.
- **Scientific Dictionary**: Bilingual biotechnology dictionary with English definitions, Tamil explanations, pronunciation audio synthesis, and concept animations.
- **Technique Animations**: Step-by-step animated walkthroughs for PCR, Agarose Gel Electrophoresis, Gram Staining, and Spectrophotometry.

### 4. Virtual Laboratory (Preserved & Integrated from Demo)
- **3D DNA Viewer**: Three.js double helix with dual-color paired base pairs (A-T, G-C), phosphate-sugar backbone, zoom in/out, auto-rotate toggle, and camera reset.
- **Gel Image Analysis**:
  - Interactive demonstration gel with 1 kb DNA ladder and 5 sample lanes.
  - User gel photo upload support (`<input type="file" accept="image/*">`).
  - Crosshair lane selection, real-time pixel intensity curve charting, and peak detection.
  - Base-pair estimation ($bp$) using logarithmic regression against standard ladder.
  - Prominent scientific disclaimer regarding educational interpretation.
- **Colony Counting & CFU/mL Estimator**:
  - Seeded demo Petri plate generator and user plate photo upload.
  - Otsu automated thresholding and interactive slider adjustments (threshold, min colony size).
  - Connected component analysis separating individual colonies and clumping splitting.
  - Mathematical CFU/mL calculation based on dilution factor ($10^{-n}$) and plated volume ($mL$).

### 5. Teacher Portal
- **Class Creation**: Generates unique class codes (e.g. `BT2026MB`) tied to teacher credentials.
- **Experiment Assignment**: Issue assignments with deadlines and instructions directly to classes.
- **Protocol Customization & Sharing**: Versioned laboratory SOPs with secure public/enrolled share links.
- **Grading & Feedback**: Review student submissions and assign grades and feedback.

### 6. Lab Technician Portal
- **Equipment Inventory**: Manage equipment IDs, operational statuses (`available`, `in_use`, `maintenance`), and locations.
- **Chemical & Reagent Management**: Track stock levels, units, storage locations, and hazard ratings.
- **Automated Stock Alerts**: Flags low stock whenever quantity $\le$ minimum threshold and alerts for chemicals expiring within 30 days.
- **Maintenance & Calibration Schedules**: Log repair requests, routine services, and calibration certificates.
- **Practical Preparation Checklist**: Verify chemicals and equipment readiness before laboratory sessions.
- **Safety & Waste Management**: Document biohazard autoclaving, chemical neutralization, and disposal audits.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Framer Motion, Three.js.
- **Backend**: Python 3.12+, Django 5.0, Django REST Framework, SimpleJWT, Django CORS Headers.
- **Database**: MySQL (production-ready) with SQLite development fallback.
- **Deployment Server**: Gunicorn / Daphne + Nginx + WhiteNoise.

---

## 🚀 Getting Started (Development Setup)

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Clone & Set Up Backend
```bash
cd backend

# Install Python packages
pip install -r requirements.txt

# Run migrations (uses SQLite by default for instant setup)
python manage.py makemigrations
python manage.py migrate

# Seed complete curriculum, equipment, dictionary, and demo users
python manage.py seed_aayvagam

# Start Django development server
python manage.py runserver 8000
```

### 2. Set Up Frontend
```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

Visit `http://localhost:5173` in your browser.

---

## 🔑 Pre-Configured Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Student** | `student@aayvagam.edu` | `Student@123` |
| **Teacher** | `teacher@aayvagam.edu` | `Teacher@123` |
| **Lab Technician** | `tech@aayvagam.edu` | `Tech@123` |
| **Administrator** | `admin@aayvagam.edu` | `Admin@123` |

*(Note: The login page also features quick-fill buttons for instant evaluation of each role).*

---

## 🏭 Production Deployment Guide (Ubuntu / Linux & MySQL)

### 1. MySQL Database Setup
Log in to MySQL as root and create the database and user:
```sql
CREATE DATABASE aayvagam_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'aayvagam_user'@'localhost' IDENTIFIED BY 'your_strong_mysql_password';
GRANT ALL PRIVILEGES ON aayvagam_db.* TO 'aayvagam_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the backend folder:
```bash
cp .env.example backend/.env
```
Edit `backend/.env` with production values:
```ini
DJANGO_SECRET_KEY=your_secure_random_key_here
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=yourdomain.edu,www.yourdomain.edu
DB_ENGINE=mysql
DB_NAME=aayvagam_db
DB_USER=aayvagam_user
DB_PASSWORD=your_strong_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306
CORS_ALLOWED_ORIGINS=https://yourdomain.edu
```

### 3. Build Frontend
```bash
cd frontend
npm run build
```
The compiled SPA is output to `frontend/dist`.

### 4. Gunicorn & Systemd Service
Create a systemd unit file `/etc/systemd/system/aayvagam.service`:
```ini
[Unit]
Description=AAYVAGAM Django Gunicorn Daemon
After=network.target mysql.service

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/aayvagam/backend
ExecStart=/var/www/aayvagam/backend/venv/bin/gunicorn \
          --workers 3 \
          --bind 127.0.0.1:8000 \
          --access-logfile /var/log/gunicorn/aayvagam.access.log \
          --error-logfile /var/log/gunicorn/aayvagam.error.log \
          aayvagam_backend.wsgi:application
Restart=always

[Install]
WantedBy=multi-user.target
```

### 5. Nginx Reverse Proxy Configuration
Create `/etc/nginx/sites-available/aayvagam`:
```nginx
server {
    listen 80;
    server_name yourdomain.edu www.yourdomain.edu;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.edu www.yourdomain.edu;

    ssl_certificate /etc/letsencrypt/live/yourdomain.edu/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.edu/privkey.pem;

    # Static frontend SPA
    root /var/www/aayvagam/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend API & Django Admin
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /admin/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Uploaded media files
    location /media/ {
        alias /var/www/aayvagam/backend/media/;
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }

    # Static Django files
    location /static/ {
        alias /var/www/aayvagam/backend/staticfiles/;
        expires 30d;
    }
}
```

Enable site and restart services:
```bash
sudo ln -s /etc/nginx/sites-available/aayvagam /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart aayvagam
sudo systemctl restart nginx
```

---

## 🧪 Verification & Acceptance Checklist

- [x] Public homepage with animated 3D DNA, feature cards, and team section.
- [x] Role-based authentication (Student, Teacher, Technician, Admin) with password hashing.
- [x] Unauthorized access blocking and JWT token validation.
- [x] 6-subject learning curriculum with searchable modules, practical notes, and handouts.
- [x] 4 validated scientific calculators (Molarity, Reagent, Serial Dilution, Unit Converter).
- [x] Viva questions with revealable answers, experiment guides, and timed quizzes with scoring.
- [x] Bilingual scientific dictionary with Tamil definitions, pronunciation, and visual concept animation.
- [x] Technique animations with step-by-step interactive simulation and safety notices.
- [x] Virtual Laboratory: 3D DNA double helix, Gel image analysis with lane profiling and bp estimation, and Colony Counter with Otsu thresholding and CFU/mL calculation.
- [x] Teacher classroom management, experiment assignments, protocol customization with shareable links, and student submission grading.
- [x] Technician equipment inventory, chemical stock management, low-stock alerts, calibration records, and preparation checklists.
- [x] Admin user governance, audit logging, site configuration, and system stats.
- [x] Fully responsive layout tested across desktop, tablet, and mobile viewport specifications.
- [x] Production environment variables and deployment configurations documented.
