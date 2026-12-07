import React from 'react';
import { createRoot } from 'react-dom/client';
import { registerLicense } from '@syncfusion/ej2-base';
import '@syncfusion/ej2-tailwind3-theme/styles/pivotview/index.css';
import './styles.css';
import App from './App';

// Optional: add your Syncfusion license key in a .env file as VITE_SYNCFUSION_LICENSE_KEY.
const licenseKey = import.meta.env.VITE_SYNCFUSION_LICENSE_KEY as string | undefined;
if (licenseKey) {
  registerLicense(licenseKey);
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
