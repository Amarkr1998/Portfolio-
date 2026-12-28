// Inline scripts that run in <head> before first paint. They must not live in
// a "use client" file: the server would see a client reference there and print
// an error stub into the page instead of the script.

export const THEME_STORAGE_KEY = "theme";
export const MODE_STORAGE_KEY = "mode";
export const INTRO_STORAGE_KEY = "intro-seen";

// Dark is the site's identity; light is a choice, and it is remembered.
export const themeInitScript = `(function(){var t='dark';try{if(localStorage.getItem('${THEME_STORAGE_KEY}')==='light')t='light'}catch(e){}document.documentElement.setAttribute('data-theme',t)})();`;

// A stored mode wins; otherwise a visitor who asked their browser to save data
// starts in Lite. The opening sequence plays once per session, on the home
// page, in Cinematic mode only. Phones go straight to the content.
export const modeInitScript = `(function(){var d=document.documentElement,m='cinematic';try{var s=localStorage.getItem('${MODE_STORAGE_KEY}');if(/^(cinematic|recruiter|engineering|lite)$/.test(s))m=s;else if(navigator.connection&&navigator.connection.saveData)m='lite'}catch(e){}d.setAttribute('data-mode',m);try{if(m==='cinematic'&&location.pathname==='/'&&!location.hash&&!sessionStorage.getItem('${INTRO_STORAGE_KEY}')&&matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)').matches)d.setAttribute('data-intro','play')}catch(e){}})();`;
