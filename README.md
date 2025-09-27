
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
    ![pgAdmin login](md/image-1.png)

3. **pgAdmin dashboard:**  
    After logging in, you will see the dashboard.  
    Navigate to the **Object Explorer** and click on **Servers**.  
    ![pgAdmin dashboard](md/image-2.png)

4. **Connect to MedusaDB:**  
    Select the MedusaDB server and enter the password from [`config\pgadmin\server.json`](config\pgadmin\server.json).  
    ![MedusaDB connection](md/image-1.png)

5. **View MedusaDB database:**  
    Once connected, the MedusaDB database will appear under the Servers section.  
    ![alt text](md/image-3.png)


## Install Backend Dependencies

```bash
cd store
npm install
```

## Install Frontend Dependencies

```bash
cd store-storefront
npm install
```

## Seed the Database with Medusa CLI

```bash
cd store
npx medusa db:setup
```
> When prompted, enter **medusa_db** as the database name.

## Run the Backend

```bash
npm run dev
```

## Run the Frontend

```bash
cd store-storefront
npm run dev
```
