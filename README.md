
# Project setup
## Initialize database
in the root project directory, run:
```bash
docker compose up --build -d
```
This will start a PostgreSQL database in a Docker container and a pgadmin instance to manage it.
### Pgadmin
### Accessing pgAdmin

1. **Open pgAdmin in your browser:**  
    Go to [http://localhost:8080](http://localhost:8080).

2. **First login:**  
    You will be prompted to set a master password for pgAdmin (not the MedusaDB).  
    It is recommended to use the same password as the MedusaDB specified in [`config\pgadmin\server.json`](config\pgadmin\server.json).  
    <img src="md/image-1.png" alt="pgAdmin login" style="max-width:500px;">

3. **pgAdmin dashboard:**  
    After logging in, you will see the dashboard.  
    Navigate to the **Object Explorer** and click on **Servers**.  
    <img src="md/image-2.png" alt="pgAdmin dashboard" style="max-width:500px;">

4. **Connect to MedusaDB:**  
    Select the MedusaDB server and enter the password from [`config\pgadmin\server.json`](config\pgadmin\server.json).  
    <img src="md/image-1.png" alt="MedusaDB connection" style="max-width:500px;">

5. **View MedusaDB database:**  
    Once connected, the MedusaDB database will appear under the Servers section.  
    <img src="md/image-3.png" alt="MedusaDB database" style="max-width:500px;">


## 1. Install Backend Dependencies
make sure you are in the `store` directory, ussing the `1.22.2` version of `yarn`, then run:
```bash
cd store
yarn install
```

## 2. Install Frontend Dependencies

```bash
cd store-storefront
npm install
```

## 3. Seed the Database with Medusa CLI

```bash
cd store
npx medusa db:setup
```
> When prompted, enter **medusa_db** as the database name.

## 4. Seed the database with sample data
To seed the database with sample data, run the following command in the `store` directory:
```bash
cd store
npm medusa seed 
```

 
## 5. Create an Admin User
To create an admin user for the Medusa admin dashboard, run the following command in the `store` directory:

```bash
cd store
npx medusa user -e admin@example.com -p supersecret
```

## 6. Run the Backend

```bash
npm run dev
```

## 7. Run the Frontend

```bash
cd store-storefront
npm run dev
```

## 8.Access the Admin Dashboard
Open your browser and navigate to [http://localhost:7000](http://localhost:7000) to view the admin dashboard. Use the credentials you created in step 8 to log in.

## 9. Access the Storefront
Open your browser and navigate to [http://localhost:8000](http://localhost:8000) to view the storefront.

## Problem accesing the storefront
### Add the publishable key to the frontend environment variables
In the `store-storefront` directory, create or go to the a `.env` file and add the following
```bash
# Your Medusa backend, should be updated to where you are hosting your server. Remember to update CORS settings for your server. See – https://docs.medusajs.com/learn/configurations/medusa-config#httpstorecors
MEDUSA_BACKEND_URL=http://localhost:9000

# Your publishable key that can be attached to sales channels. See - https://docs.medusajs.com/resources/storefront-development/publishable-api-keys
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY="YOUR_PUBLISHABLE_KEY_HERE"

# Your store URL, should be updated to where you are hosting your storefront.
NEXT_PUBLIC_BASE_URL=http://localhost:8000

# Your preferred default region. When middleware cannot determine the user region from the "x-vercel-country" header, the default region will be used. ISO-2 lowercase format. 
NEXT_PUBLIC_DEFAULT_REGION=us

# Your Stripe public key. See – https://docs.medusajs.com/resources/commerce-modules/payment/payment-provider/stripe
NEXT_PUBLIC_STRIPE_KEY=

# Your Next.js revalidation secret. See – https://nextjs.org/docs/app/building-your-application/data-fetching/fetching-caching-and-revalidating#on-demand-revalidation
REVALIDATE_SECRET=supersecret
```
Replace `YOUR_PUBLISHABLE_KEY_HERE` with the publishable key you created in the admin dashboard. You can find it under **Settings** > **API** > **Publishable API Keys**.
If this is your first time running the frontend and you seeded the database, Medusa creates a default publishable API key titled `Webshop`. Use that key for `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` in your storefront `.env` file. You can find it in Admin → Settings → API → Publishable API Keys.



