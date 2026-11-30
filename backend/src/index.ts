import { createApp } from './app.js';
import { env } from './config/env.js';
import { alertMonitorService } from './services/alertMonitorService.js';

const app = createApp();

alertMonitorService.start();

app.listen(env.port, () => {
  console.log(`BuyWise API listening on http://localhost:${env.port}`);
  console.log(
    `Scheduled alert monitor running every ${env.alertMonitorIntervalMinutes} minute(s).`
  );
});
