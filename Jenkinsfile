pipeline {
    agent any

    environment {
        DOCKER_USER = 'shashankyadav18'
        IMAGE_NAME = 'task2-cicd-app'
        APP_VERSION = "v1.0.${BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Image') {
            steps {
                echo "Building ${DOCKER_USER}/${IMAGE_NAME}:${BUILD_NUMBER} with version ${APP_VERSION}..."
                sh "docker build --build-arg APP_VERSION=${APP_VERSION} -t ${DOCKER_USER}/${IMAGE_NAME}:${BUILD_NUMBER} -t ${DOCKER_USER}/${IMAGE_NAME}:latest ."
            }
        }

        stage('Test & Health Check') {
            steps {
                sh """
                    docker run --rm ${DOCKER_USER}/${IMAGE_NAME}:${BUILD_NUMBER} npm test
                    docker run -d --name test-container -p 8086:8080 ${DOCKER_USER}/${IMAGE_NAME}:${BUILD_NUMBER}
                    sleep 5
                    curl -f http://localhost:8086/health
                """
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DOCKER_USERNAME', passwordVariable: 'DOCKER_PASSWORD')]) {
                    sh """
                        echo "\$DOCKER_PASSWORD" | docker login -u "\$DOCKER_USERNAME" --password-stdin
                        docker push ${DOCKER_USER}/${IMAGE_NAME}:${BUILD_NUMBER}
                        docker push ${DOCKER_USER}/${IMAGE_NAME}:latest
                    """
                }
            }
        }

        stage('Deploy') {
            steps {
                sh """
                    docker rm -f task2-cicd-app || true
                    docker run -d --name task2-cicd-app --restart unless-stopped -p 8085:8080 ${DOCKER_USER}/${IMAGE_NAME}:${BUILD_NUMBER}
                """
            }
        }
    }

    post {
        always {
            sh "docker rm -f test-container || true"
            sh "docker logout || true"
        }
    }
}
