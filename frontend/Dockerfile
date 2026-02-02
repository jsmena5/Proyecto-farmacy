FROM node:20-alpine AS build
WORKDIR /app

# Copiar manifests primero para aprovechar cache
COPY package.json package-lock.json ./

# Instalación limpia (usa lockfile)
RUN npm ci

# Copiar el resto (IMPORTANTE: node_modules debe estar ignorado por .dockerignore)
COPY . .

# Build
RUN npm run build

# ---- Runtime (nginx) ----
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80