# Automated CI/CD Pipeline on AWS — Node.js DevOps Dashboard App

An automated, end-to-end Continuous Integration and Continuous Deployment (CI/CD) pipeline built on AWS EC2 using **Jenkins**, **Docker**, and **Docker Hub** — demonstrating declarative Pipeline-as-Code, immutable container versioning, credential security, and automated zero-manual-intervention deployments.

Built by: **Pallavi Adbale**

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Diagram](#architecture-diagram)
3. [Tech Stack](#tech-stack)
4. [Step-by-Step Implementation](#step-by-step-implementation)
5. [Security Design](#security-design)
6. [End-to-End Verification](#end-to-end-verification)
7. [Challenges Faced](#challenges-faced)
8. [What I'd Improve](#what-id-improve)


---

## Project Overview

This project automates the complete software delivery lifecycle for a containerized Node.js web application ("DevOps CI/CD Pipeline Dashboard") — taking code changes from a local VS Code workstation all the way to a live container running on AWS EC2.

**What it does:**
- Serves a live DevOps status dashboard displaying real-time container ID (hostname), Node.js runtime version, container uptime, and IST server time
- Exposes a dedicated `/health` JSON API endpoint for readiness and health monitoring
- Automatically builds a lightweight Docker image, tags it dynamically with the Jenkins build number (`:BUILD_NUMBER`), pushes it to Docker Hub, and replaces the running container on AWS EC2

**Why I built it this way:**
Instead of manually SSHing into servers to pull code and restart services, this architecture enforces **Pipeline-as-Code (`Jenkinsfile`)** and **immutable container artifacts** — ensuring every deployment is repeatable, auditable, and isolated inside Docker.

---

## Architecture Diagram

![CI/CD Pipeline Architecture](CI-CD Architecture.jpg)

```text
+-----------------------+       +------------------------+       +-------------------------+
| Developer Workstation | ----> |   GitHub Repository    | ----> |   Jenkins Server (:8080)|
|   (VS Code & Git)     |       | (pallavi-adbale/...)   |       |   (AWS EC2 - AL2023)    |
+-----------------------+       +------------------------+       +------------+------------+
                                                                              |
                    +---------------------------------------------------------+
                    | (4-Stage Declarative Jenkinsfile)
                    v
      [1. Checkout Code] ---> [2. Build Docker Image] ---> [3. Push to Docker Hub] ---> [4. Deploy Container]
                                                                      |                           |
                                                                      v                           v
                                                       +-----------------------------+   +------------------+
                                                       |    Docker Hub Registry      |   |  Live Container  |
                                                       | (pallaviadbale/devops-demo) |   | (demo-app :3000) |
                                                       +-----------------------------+   +------------------+
                                                                                                  ^
                                                                                                  |
                                                                                         [End User Browser]
```

**Key design principle:** Application artifacts are built once, tagged immutably with `${env.BUILD_NUMBER}`, and stored centrally in Docker Hub before deployment — allowing instant rollback to any previous build tag if needed.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Application & UI | Node.js 20, Express.js, HTML5/CSS3 (Dark-Mode DevOps Dashboard) |
| Containerization | Docker (`node:20-alpine` lightweight base image) |
| Container Registry | Docker Hub (`pallaviadbale/devops-demo-app`) |
| CI/CD Orchestration | Jenkins (Declarative Pipeline via `Jenkinsfile`) |
| Cloud & Compute | AWS EC2 (`Amazon Linux 2023`, `t3.medium`) |
| Version Control | Git & GitHub |
| Region | us-east-2 (Ohio) |

---

## Step-by-Step Implementation

### 1. Application & Dockerfile Setup
Created a modular Node.js Express application inside `app/` with two routes:
- `/` — Renders a live dark-mode dashboard showing container metadata (`os.hostname()`, `process.uptime()`, `process.version`)
- `/health` — Returns HTTP `200 OK` with JSON health telemetry

Packaged the application using a lightweight `node:20-alpine` `Dockerfile` installing production-only dependencies (`npm install --only=production`) and exposing port `3000`.

### 2. AWS EC2 Infrastructure Provisioning
Launched an **Amazon Linux 2023** EC2 instance (`t3.medium`) in `us-east-2` with a custom Security Group allowing controlled inbound access:
- Port `22` (SSH via PuTTY `.ppk` key pair)
- Port `8080` (Jenkins Web UI)
- Port `3000` (Live Containerized Web Application)

![AWS EC2 Instance Running](screenshots/EC2-Instance.jpeg)

### 3. Server Runtime Configuration (Docker, Java 21 & Jenkins)
Connected to the EC2 instance via PuTTY and configured the build environment:
- Installed **Git**, **Docker**, and **Amazon Corretto Java 21** (`java-21-amazon-corretto-headless`)
- Enabled and started the Docker daemon (`systemctl enable --now docker`)
- Installed **Jenkins** from the official RedHat stable repository and added the `jenkins` user to the `docker` group (`usermod -aG docker jenkins`) so Jenkins pipelines can execute Docker commands directly

### 4. Docker Hub Token & Jenkins Credentials Integration
- Generated a scoped **Read & Write Personal Access Token** with an expiration date on Docker Hub (`pallaviadbale`) instead of using a raw account password
- Configured a `Username with password` credential in Jenkins (`Manage Jenkins -> Credentials -> Global`) with ID **`dockerhub-creds`**

![Jenkins Credentials Configured](screenshots/jenkins-credintials.jpeg)

### 5. Declarative Pipeline (`Jenkinsfile`)
Created a 4-stage declarative `Jenkinsfile` stored in version control:

1. **Checkout Code:** Clones the `main` branch from `https://github.com/pallavi-adbale/devops-cicd-project.git`
2. **Build Docker Image:** Executes `docker build -t pallaviadbale/devops-demo-app:${BUILD_NUMBER} .`
3. **Push to Docker Hub:** Uses `withCredentials` to securely inject `$DOCKER_USER` and `$DOCKER_PASS` via `--password-stdin` and pushes the tagged image
4. **Deploy Container:** Gracefully stops and removes any existing `demo-app` container (`docker stop demo-app || true && docker rm demo-app || true`) and starts the newly built container mapped to port `3000`

![Jenkins Pipeline Stage View](screenshots/Pipeline-overwive.jpeg)

---

## Security Design

| Security Control | Implementation Details |
|---|---|
| **Zero Hardcoded Secrets** | Docker Hub authentication uses Jenkins `withCredentials` bindings injected only into environment variables at runtime (`--password-stdin`), preventing credentials from appearing in console logs or Git history. |
| **Scoped Access Tokens** | Replaced account password with an expiring, Read/Write scoped Docker Hub Personal Access Token. |
| **Minimal Container Footprint** | Built on `node:20-alpine` with `--only=production` dependencies to reduce image size and minimize CVE attack surface. |
| **Network Port Isolation** | AWS Security Group restricts instance exposure strictly to ports `22` (SSH), `8080` (Jenkins), and `3000` (App). |
![Security-GP](screenshots/Security-gp.png)

---

## End-to-End Verification

1. **Pipeline Stage Execution:** Triggered the Jenkins pipeline (`My-CICD-Pipeline`) and confirmed all stages (`Checkout SCM`, `Checkout Code`, `Build Docker Image`, `Push to Docker Hub`, `Deploy Container`) completed cleanly in green.
2. **Docker Hub Registry Verification:** Verified that immutable image tags were automatically uploaded to `pallaviadbale/devops-demo-app`.
3. **Live Application & Health Check Test:** Accessed `http://<EC2-PUBLIC-IP>:3000` in the browser to verify the live dashboard rendered with the active container ID, and tested `/health` to confirm HTTP `200` JSON responses.
4. **Automated Redeployment Test:** Updated the application UI from plain HTML to a dark-mode metrics dashboard, pushed to GitHub, ran a new Jenkins build, and confirmed the old container was automatically replaced with zero manual SSH intervention.

![Docker Hub Pushed Image](screenshots/dockerhub-repo.jpeg)
![Live Application Dashboard on Port 3000](screenshots/live-app.png)

---

## Challenges Faced

- **Jenkins service failing on startup (`status=1/FAILURE`):** Installed Java 17 initially, which caused the latest Jenkins release to exit immediately on boot. Diagnosed via `systemctl status jenkins` and resolved by installing **Java 21 (`java-21-amazon-corretto-headless`)**.
- **Built-In Node going offline (`Waiting for next available executor`):** Jenkins marked the Built-In Node offline because Amazon Linux mounts `/tmp` in RAM (`~453 MiB`), falling below Jenkins's default `1 GiB` free temp space monitor threshold. Resolved by adjusting the **Free Temp Space Threshold** to `100MiB` under `Manage Jenkins -> Nodes -> Configure Monitors` and bringing the node back online.
- **Case-sensitive filename mismatch on Windows vs. Linux (`jenkinsfile` vs. `Jenkinsfile`):** Renaming `jenkinsfile` to `Jenkinsfile` in Windows Explorer was not initially tracked by Git due to Windows' case-insensitive filesystem, causing Linux-based Jenkins to fail with `Unable to find Jenkinsfile`. Resolved using `git mv jenkinsfile Jenkinsfile` to force Git to commit the exact case change.
- **Docker Hub push authorization:** Initially configured a Read-only token, which would block image uploads; updated to a **Read & Write** Personal Access Token with a defined expiration window.

---

## What I'd Improve

- **GitHub Webhook Trigger:** Currently builds are triggered manually via *Build Now*; configuring a GitHub Webhook (`http://<EC2-IP>:8080/github-webhook/`) would trigger pipelines automatically on every `git push`.
- **Container Vulnerability Scanning:** Integrate **Trivy** or **Docker Scout** as a dedicated DevSecOps stage before `docker push` to fail builds if `HIGH` or `CRITICAL` CVEs are detected.
- **Kubernetes Deployment (EKS / Minikube):** Upgrade the final deployment stage from a single `docker run` container on EC2 to rolling updates on a **Kubernetes cluster** with multiple replicas and zero downtime.
- **HTTPS & Reverse Proxy:** Place **Nginx** with an SSL/TLS certificate in front of both Jenkins and the Node.js application instead of exposing ports `:8080` and `:3000` directly.
- **Infrastructure as Code (Terraform):** Provision the EC2 instance, Security Group, and IAM roles automatically using **Terraform** rather than manual AWS Console setup.

---

* **GitHub:** [@pallavi-adbale](https://github.com/pallavi-adbale)
* **Docker Hub:** [pallaviadbale](https://hub.docker.com/repositories/pallaviadbale)
