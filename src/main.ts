import { mount } from 'svelte';

// Fonts are bundled with the app so it looks the same offline.
import '@fontsource-variable/plus-jakarta-sans';

import './styles/theme.css';
import './styles/global.css';

import App from './App.svelte';

const app = mount(App, {
  target: document.getElementById('app')!,
});

export default app;
