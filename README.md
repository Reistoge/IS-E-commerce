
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

```bash
cd store
yarn install
```

## 2. Install Frontend Dependencies

```bash
cd store-storefront
yarn install
```

## 3. Seed the Database with Medusa CLI

```bash
cd store
npx medusa db:setup
```
> When prompted, enter **medusa_db** as the database name.

## 4. Run the Backend

```bash
npm run dev
```

## 5. Run the Frontend

```bash
cd store-storefront
npm run dev
```

## 6. Access the Storefront
Open your browser and navigate to [http://localhost:8000](http://localhost:8000) to view the storefront.
## 7. Access the Admin Dashboard
Open your browser and navigate to [http://localhost:9000](http://localhost:7000) to view the admin dashboard.


## 8
### Create an Admin User
To create an admin user for the Medusa admin dashboard, run the following command in the `store` directory:

```bash
cd store
npx medusa user -e admin@example.com -p supersecret
```


## 9
### Seed the database with sample data
To seed the database with sample data, run the following command in the `store` directory:
```bash
cd store
npm medusa seed 
```
