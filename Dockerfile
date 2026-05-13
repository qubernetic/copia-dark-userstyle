FROM node:24-alpine

RUN apk add --no-cache git bash

RUN git config --global --add safe.directory /app

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
