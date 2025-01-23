interface EnvironmentConfig {
  port: number;
  apiUrl: string;
  database: {
    host: string;
    port: number;
    name: string;
  };
}

const environments: Record<string, EnvironmentConfig> = {
  development: {
    port: 3000,
    apiUrl: 'http://localhost:3000',
    database: {
      host: 'localhost',
      port: 27017,
      name: 'app_dev'
    }
  },
  staging: {
    port: 4000,
    apiUrl: 'https://staging-api.example.com',
    database: {
      host: 'staging-db',
      port: 27017,
      name: 'app_staging'
    }
  },
  production: {
    port: 8080,
    apiUrl: 'https://api.example.com',
    database: {
      host: 'prod-db',
      port: 27017,
      name: 'app_prod'
    }
  }
};

const environment = process.env.NODE_ENV || 'development';
export const config = environments[environment];
