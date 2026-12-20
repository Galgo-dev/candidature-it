import app from './app.js';
import { sequelize } from './models/index.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET manquant : voir .env.example');
  process.exit(1);
}

await sequelize.authenticate();
const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`API prête sur http://localhost:${port}`));
