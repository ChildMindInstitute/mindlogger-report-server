VERSION=v1.9.3
IMAGE=mindlogger-report-server
TAG=latest

build:
	docker buildx build  --platform linux/amd64 -t ${IMAGE}:${TAG} --output=type=docker .



check:
	trivy image --ignore-policy trivy-ignore.rego \
  		--skip-dirs opt/unity \
  		--severity HIGH,CRITICAL ${IMAGE}:${TAG}