FROM node:22-alpine 

WORKDIR /app 

COPY package*.json ./ 
RUN npm ci  

COPY . . 

# env_file in docker-compose.yml is runtime-only.
# SvelteKit imports server modules during build, so these private values must exist here too.
# These build-time values only satisfy the build; .env.docker provides the real runtime values.
RUN DATABASE_URL="postgres://app_user:app_password@db:5432/drag_n_drop" \
	ORIGIN="http://localhost:3000" \
	BETTER_AUTH_SECRET="docker-build-secret-not-for-production" \
	npm run build  

EXPOSE 3000

CMD ["node", "build"]
