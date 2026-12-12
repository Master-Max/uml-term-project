// Jenkins version of .github/workflows/pipeline.yml, for the GitHub Actions vs
// Jenkins comparison. Same stages, same gates, same scripts.
// Runs on a local Jenkins server; see jenkins/README.md for setup and the timing sheet.
pipeline {
  agent any
  options { timestamps(); disableConcurrentBuilds() }
  environment {
    REGISTRY   = 'ghcr.io/master-max'
    IMAGE_NAME = 'form-post-demo'
    VERSION    = "sha-${env.GIT_COMMIT.take(7)}"
    IMAGE      = "${REGISTRY}/${IMAGE_NAME}:${VERSION}"
    // Containers start inside the Docker-in-Docker sidecar, so smoke checks
    // reach the app at that host name instead of 127.0.0.1.
    DEPLOY_HOST = 'docker'
  }
  stages {
    // Tests and security checks run side by side; any failure stops the build.
    stage('Checks') {
      parallel {
        stage('Lint and test') {
          agent { docker { image 'node:22'; reuseNode true } }
          steps {
            dir('demo-app') {
              sh 'yarn install --frozen-lockfile'
              sh 'npx prisma generate'
              sh 'yarn lint'
              sh 'yarn test'
            }
          }
        }
        stage('Security: dependency audit') {
          agent { docker { image 'node:22'; reuseNode true } }
          steps {
            dir('demo-app') {
              sh 'yarn audit --groups dependencies --json | node ../security/audit-gate.mjs'
            }
          }
        }
        stage('Security: secret scan') {
          steps {
            // Same tool as the GitHub job, run as a container instead of an action.
            sh 'docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:v8.30.1 detect --source /repo -v'
          }
        }
        // No CodeQL here: GitHub's CodeQL is free for public repos on Actions.
        // A Jenkins equivalent would be a separate tool (for example Semgrep or
        // SonarQube), which is one of the comparison points.
      }
    }
    stage('Build and push image') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'ghcr',
            usernameVariable: 'REG_USER', passwordVariable: 'REG_TOKEN')]) {
          sh 'echo "$REG_TOKEN" | docker login ghcr.io -u "$REG_USER" --password-stdin'
          sh 'docker build --build-arg APP_VERSION=$VERSION -t $IMAGE demo-app'
          sh 'docker push $IMAGE'
        }
      }
    }
    stage('Security: image scan') {
      steps {
        // Pin a known-good Trivy release (tags were hijacked in March 2026).
        sh '''docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
              aquasec/trivy:0.69.3 image --severity CRITICAL,HIGH \
              --ignore-unfixed --exit-code 1 $IMAGE'''
      }
    }
    stage('Deploy to dev') {
      steps { sh 'deploy/smoke-deploy.sh $IMAGE $VERSION' }
    }
    stage('Approve production') {
      when { branch 'main' }
      steps {
        // Jenkins' approval gate: pauses until a named person clicks Deploy.
        input message: "Deploy ${VERSION} to production?", ok: 'Deploy', submitter: 'release-approvers'
      }
    }
    stage('Deploy to production') {
      when { branch 'main' }
      steps { sh 'deploy/smoke-deploy.sh $IMAGE $VERSION' }
    }
  }
  post {
    always { sh 'docker logout ghcr.io || true' }
  }
}
