pipeline {
    agent any

    environment {
        DOCKER_IMAGE = "pallaviadbale/devops-demo-app"
        IMAGE_TAG    = "${env.BUILD_NUMBER}"
    }

    stages {
        stage('1. Checkout Code') {
            steps {
                checkout scm
            }
        }

       stage('2. Run Unit Tests') {
            steps {
                dir('app') {
                    sh 'npm install'
                    sh 'node ./node_modules/jest/bin/jest.js --forceExit'
                }
            }
        }

        stage('3. Build Docker Image') {
            steps {
                sh "docker build -t ${DOCKER_IMAGE}:${IMAGE_TAG} ."
            }
        }

        stage('4. Trivy Security Scan') {
            steps {
                sh "trivy image --exit-code 0 --severity HIGH,CRITICAL ${DOCKER_IMAGE}:${IMAGE_TAG}"
            }
        }

        stage('5. Push Image to Registry') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh 'echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin'
                    sh "docker push ${DOCKER_IMAGE}:${IMAGE_TAG}"
                }
            }
        }

        stage('6. Deploy to Kubernetes (Dev -> Staging -> Prod)') {
            steps {
                sh """
                sed -i 's|IMAGE_PLACEHOLDER|${DOCKER_IMAGE}:${IMAGE_TAG}|g' K8s/*.yaml
                kubectl apply -f K8s/dev.yaml
                kubectl apply -f K8s/staging.yaml
                kubectl apply -f K8s/prod.yaml
                kubectl rollout status deployment/devops-demo-app -n prod
                """
            }
        }
    }
}
