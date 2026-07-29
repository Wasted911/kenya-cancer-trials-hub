# Kenya Cancer Trials Hub — Backend API

This is the backend service for the Kenya Cancer Trials Hub. It handles data fetching from the ClinicalTrials.gov API, normalisation, database storage, and serves the data via a REST API.

## Requirements
- Node.js >= 18
- PostgreSQL >= 15
- Redis >= 7

## Setup
1. Copy `.env.example` to `.env` in the root and fill in your credentials.
2. Start the database and cache: `docker-compose up -d`
3. Install dependencies: `npm install`
4. Run migrations: `npm run db:migrate`
5. Start the development server: `npm run dev`

## Commands
- `npm run dev` - Start with nodemon
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with snapshot
- `npm run test` - Run tests

## Architecture
The backend is built with Express and PostgreSQL. It uses a scheduled background job (node-cron) to sync data from CT.gov every 6 hours, storing it relationally to support complex dashboard queries on the frontend.
