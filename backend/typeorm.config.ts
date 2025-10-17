import { DataSource, DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

// Carga las variables de entorno desde el archivo .env
dotenv.config();

// Determina si la aplicación está corriendo el código compilado (JS) o en desarrollo (TS)
const isCompiled = __dirname.includes('dist');

// Define las rutas dinámicamente
const entitiesPath = isCompiled 
  ? join(__dirname, '**', '*.entity.js') 
  : 'src/**/*.entity.ts'; // Ruta para desarrollo con ts-node

const migrationsPath = isCompiled
  ? join(__dirname, 'database', 'migrations', '*.js')
  : 'src/database/migrations/*.ts'; // Ruta para desarrollo con ts-node

export const options: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER, // Corregido de DB_USERNAME a DB_USER
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME, // Corregido de DB_DATABASE a DB_NAME
  
  synchronize: false, 
  logging: process.env.NODE_ENV === 'development',

  // ✅ CONFIGURACIÓN AUTOMÁTICA DE ENTIDADES
  // Esta línea buscará automáticamente cualquier archivo que termine en .entity.ts
  entities: [entitiesPath],

  // ✅ CONFIGURACIÓN AUTOMÁTICA DE MIGRACIONES
  migrations: [migrationsPath],
  migrationsTableName: 'migrations',
};

// Exportamos la configuración para que la use el CLI de TypeORM y la app
export const AppDataSource = new DataSource(options);