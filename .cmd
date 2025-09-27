docker compose down
docker compose up --build

npx create-medusa-app@latest --db-url postgres://medusa_app:medusa_pass@localhost:5432/medusa_db

pnpm view create-medusa-app versions

cd back-storefront
yarn set version 3.2.3
yarn install 
yarn dev

npx medusa db:migrate
npx medusa user -e email -p password