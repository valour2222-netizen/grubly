(function () {
  let loadingPromise = null;

  async function load() {
    if (window.google && window.google.maps && window.google.maps.Geocoder) return;
    if (loadingPromise) return loadingPromise;

    loadingPromise = (async () => {
      const response = await fetch('/api/config/maps');
      const config = await response.json();
      if (!response.ok || !config.apiKey) {
        throw new Error(config.message || 'Google Maps is not configured.');
      }

      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          delete window.velloraGoogleMapsReady;
          reject(new Error('Google Maps did not finish loading. Check the browser key and enabled APIs.'));
        }, 15000);
        window.velloraGoogleMapsReady = () => {
          clearTimeout(timeout);
          delete window.velloraGoogleMapsReady;
          resolve();
        };
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(config.apiKey)}&callback=velloraGoogleMapsReady`;
        script.async = true;
        script.onerror = () => {
          clearTimeout(timeout);
          delete window.velloraGoogleMapsReady;
          reject(new Error('Google Maps could not be loaded. Check the key and enabled APIs.'));
        };
        document.head.append(script);
      });
    })();

    try {
      await loadingPromise;
    } catch (error) {
      loadingPromise = null;
      throw error;
    }
  }

  window.VelloraGoogleMaps = { load };
})();
