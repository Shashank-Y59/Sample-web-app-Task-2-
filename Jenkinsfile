pipeline {
    agent any

    environment {
        DOCKER_USER = 'YOUR_DOCKERHUB_USERNAME'
        APP_NAME = 'task2-cicd-app'
        IMAGE_TAG = "${DOCKER_USER}/${APP_NAME}:${BUILD_NUMBER}"
        CONTAINER_PORT = '8085'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Image') {
            steps {
                echo "Building ${IMAGE_TAG} with version v1.0.${BUILD_NUMBER}..."
                bat "docker build --build-arg BUILD_VERSION=v1.0.${BUILD_NUMBER} -t ${IMAGE_TAG} ."
            }
        }

        stage('Test & Health Check') {
            steps {
                echo "Running unit tests and API health check..."
                bat """
                    docker run --rm ${IMAGE_TAG} npm test
                    docker run -d --name test-${BUILD_NUMBER} -p 8086:3000 ${IMAGE_TAG}
                    timeout /t 4 /nobreak > nul
                    curl -f http://localhost:8086/health || exit /b 1
                    docker rm -f test-${BUILD_NUMBER}
                """
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DH_USER',
                    passwordVariable: 'DH_PASS'
                )]) {
                    bat """
                        echo %DH_PASS% | docker login -u %DH_USER% --password-stdin
                        docker push ${IMAGE_TAG}
                        docker logout
                    """
                }
            }
        }

        stage('Deploy') {
            steps {
                echo "Deploying ${IMAGE_TAG} to port ${CONTAINER_PORT}..."
                bat """
                    docker rm -f ${APP_NAME} 2>nul || exit /b 0
                    docker run -d --name ${APP_NAME} -p ${CONTAINER_PORT}:3000 ${IMAGE_TAG}
                """
            }
        }
    }

    post {
        always {
            bat "docker rm -f test-${BUILD_NUMBER} 2>nul || exit /b 0"
            cleanWs()
        }
        success {
            echo "Deployed! Open http://localhost:${CONTAINER_PORT} to see Build v1.0.${BUILD_NUMBER}."
        }
    }
}
