pipeline {
    agent any

    environment {
        DOCKER_IMAGE = "pallaviadbale/devops-demo-app"
        IMAGE_TAG    = "${env.BUILD_NUMBER}"
    }

    stages {
        stage('1. Checkout Code') {
            steps {
                git branch: 'main', url: 'https://github.com/pallavi-adbale/devops-cicd-project'
            }
        }

        stage('2. Build Docker Image') {
            steps {
                sh "docker build -t ${DOCKER_IMAGE}:${IMAGE_TAG} ."
            }
        }

        stage('3. Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh 'echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin'
                    sh "docker push ${DOCKER_IMAGE}:${IMAGE_TAG}"
                }
            }
        }

        stage('4. Deploy Container') {
            steps {
                sh "docker stop demo-app || true && docker rm demo-app || true"
                sh "docker run -d --name demo-app -p 3000:3000 ${DOCKER_IMAGE}:${IMAGE_TAG}"
            }
        }
    }
}
