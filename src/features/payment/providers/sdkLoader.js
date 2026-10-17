/**
 * Resilient Dynamic Browser SDK Loader
 * Handles script injection, caching, and network timeouts.
 */

const loadedScripts = new Map();

/**
 * Dynamically loads an external JavaScript SDK.
 * @param {string} src - Script URL
 * @param {object} [options]
 * @param {number} [options.timeoutMs=12000] - Timeout in milliseconds
 * @param {string} [options.id] - Optional script element ID
 * @returns {Promise<void>}
 */
export function loadScript(src, options = {}) {
  const { timeoutMs = 12000, id } = options;

  if (loadedScripts.has(src)) {
    return loadedScripts.get(src);
  }

  // Check if already injected in DOM
  const existingScript = id ? document.getElementById(id) : document.querySelector(`script[src="${src}"]`);
  if (existingScript) {
    const promise = Promise.resolve();
    loadedScripts.set(src, promise);
    return promise;
  }

  const promise = new Promise((resolve, reject) => {
    let timer = null;
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    if (id) script.id = id;

    const cleanup = () => {
      if (timer) clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
    };

    script.onload = () => {
      cleanup();
      resolve();
    };

    script.onerror = () => {
      cleanup();
      loadedScripts.delete(src);
      if (script.parentNode) script.parentNode.removeChild(script);
      reject(new Error(`Failed to load payment gateway SDK from ${src}`));
    };

    timer = setTimeout(() => {
      cleanup();
      loadedScripts.delete(src);
      if (script.parentNode) script.parentNode.removeChild(script);
      reject(new Error(`Timeout loading payment gateway SDK from ${src}`));
    }, timeoutMs);

    document.head.appendChild(script);
  });

  loadedScripts.set(src, promise);
  return promise;
}
