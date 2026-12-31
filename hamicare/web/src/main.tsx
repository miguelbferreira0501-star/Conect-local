import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { Splash } from './components/Splash';
import { installAppSounds } from './lib/appSounds';
import { installNativeReminders } from './lib/nativeReminders';
import { installWidget } from './lib/widget';
import { installTelaBloqueio } from './lib/telaBloqueio';
import './fonts.css';
import './index.css';
import './live.css';
import './theme.css';
import './wellbeing.css';
import './arcade.css';
import './story.css';
import './lumbi.css';
import './crescer.css';
import './macio.css';
import './ajustes.css';
import './admin.css';
import './pede.css';
import './ciclo.css';
import './quintal.css';
import './marca.css';
import './tela.css';
import './historia.css';
import './components/poses/poses.css';

installAppSounds();
installNativeReminders();
installWidget();
installTelaBloqueio();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Splash />
  </StrictMode>,
);

// App instalado (servido pelo servidor do Lumbi): service worker para os lembretes push.
// Na página de teste e no arquivo local isso não existe, e o app funciona do mesmo jeito.
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !(window as unknown as { claude?: unknown }).claude) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
