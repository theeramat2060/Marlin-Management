import 'dotenv/config';
import { createApp } from './app';
import { config } from './config/env';

const app = createApp();

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});