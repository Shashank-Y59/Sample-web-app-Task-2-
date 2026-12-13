# Task 2: Automated CI/CD Pipeline with Jenkins and Docker

This project demonstrates an end-to-end Continuous Integration and Continuous Deployment (CI/CD) workflow using **Jenkins**, **Docker**, and **Node.js**.

When a commit is pushed to the configured Git branch, Jenkins:

1. Checks out the latest source code.
2. Builds a Docker image for the application.
3. Runs the test script and a health-check test.
4. Publishes the image to Docker Hub.
5. Deploys the new container to the Jenkins host.

---

## CI/CD Workflow

```text
Git push
   |
   v
Jenkins pipeline
   |
   +--> Checkout source code
   |
   +--> Build Docker image
   |
   +--> Run tests and health check
   |
   +--> Push image to Docker Hub
   |
   +--> Deploy the container
```

### Pipeline stages

1. **Checkout**  
   Retrieves the latest code from the configured Git repository and branch.

2. **Build Image**  
   Builds a Docker image based on `node:20-alpine` and assigns the application version
   `v1.0.<BUILD_NUMBER>`.

3. **Test and Health Check**  
   Runs `npm test` inside the image, starts a temporary container on port `8086`, and
   verifies the `/health` endpoint with `curl`.

4. **Push to Docker Hub**  
   Uses the Jenkins credential `dockerhub-creds` to authenticate and pushes the image:

   ```text
   <Docker Hub username>/task2-cicd-app:<BUILD_NUMBER>
   ```

5. **Deploy**  
   Removes the existing `task2-cicd-app` container, if present, and starts the new image
   on host port `8085`.

---

## Project Structure

```text
task2-cicd-app/
|-- public/
|   |-- index.html       # Live deployment status dashboard
|   |-- package.json     # Node.js dependencies and scripts
|   `-- server.js        # Express server and API endpoints
|-- Dockerfile            # Docker image build instructions
|-- Jenkinsfile           # Jenkins declarative pipeline
`-- Readme.md             # Project documentation
```

---

## Prerequisites

Before setting up the pipeline, ensure that the following are available:

- Jenkins with the Git and Pipeline plugins
- Docker installed on the Jenkins host
- Docker access for the Jenkins system user
- A Docker Hub account
- A Docker Hub Personal Access Token with read and write permissions
- A Git repository containing this project

---

## Setup

### 1. Give Jenkins Access to Docker

On the server that runs Jenkins, add the Jenkins user to the Docker group and restart
Jenkins:

```bash
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
```

### 2. Add Docker Hub Credentials

1. Open **Manage Jenkins**.
2. Go to **Credentials > System > Global credentials**.
3. Select **Add Credentials**.
4. Choose **Username with password**.
5. Enter the Docker Hub username and Personal Access Token.
6. Set the credential ID to `dockerhub-creds`.
7. Save the credential.

### 3. Configure the Docker Hub Username

Open `Jenkinsfile` and replace `YOUR_DOCKERHUB_USERNAME` with the Docker Hub username:

```groovy
environment {
    DOCKER_USER = 'YOUR_DOCKERHUB_USERNAME'
    // ...
}
```

### 4. Create the Jenkins Pipeline

1. Open the Jenkins dashboard and select **New Item**.
2. Enter `task2-cicd-pipeline` as the item name.
3. Select **Pipeline**, and then choose **OK**.
4. Under **Build Triggers**, configure either:
   - **GitHub hook trigger for GITScm polling** for a webhook-based setup, or
   - **Poll SCM** with `H/2 * * * *` for periodic polling.
5. Under **Pipeline**, set:
   - **Definition:** Pipeline script from SCM
   - **SCM:** Git
   - **Repository URL:** Your project repository URL
   - **Script Path:** `Jenkinsfile`
6. Save the pipeline configuration.
7. Push a commit to the repository to start the build.

---

## Verification

After the pipeline completes successfully, all stages will appear green. Open the
following endpoints using the Jenkins host IP address:

| Endpoint | Purpose |
| --- | --- |
| `http://<server-ip>:8085` | Displays the dashboard, build version, container hostname, and uptime |
| `http://<server-ip>:8085/health` | Confirms that the application is healthy |
| `http://<server-ip>:8085/api/info` | Returns the application name, version, hostname, and uptime |

The health endpoint returns a response similar to:

```json
{
  "status": "UP",
  "timestamp": "2026-01-01T12:00:00.000Z"
}
```
