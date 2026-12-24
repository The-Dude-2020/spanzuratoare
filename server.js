import { createApp } from './server/app.js';

const PORT = Number(process.env.PORT) || 3030;
createApp().listen(PORT, () => console.log(`Spânzurătoarea ascultă pe :${PORT}`));
