import Script from 'next/script'

const GTM_ID = 'GTM-5VXN65L6'

// Production builds only, so `npm run dev` does not send visits to the live GA4 property.
const enabled = process.env.NODE_ENV === 'production'

/**
 * Google Tag Manager. GTM already loads GA4 (G-VSXFEVY9BK): do not add a separate gtag snippet,
 * it would count every visit twice. The first script must run before GTM: ?internal=1 marks a
 * team member's browser (cookie mv_internal) and ?internal=0 clears it.
 */
export function GoogleTagManager() {
  if (!enabled) return null
  return (
    <>
      <Script id="mv-internal" strategy="beforeInteractive">{`(function () {
  var q = new URLSearchParams(location.search).get('internal');
  if (q === '1') document.cookie = 'mv_internal=1; path=/; max-age=31536000; SameSite=Lax';
  if (q === '0') document.cookie = 'mv_internal=; path=/; max-age=0; SameSite=Lax';
})();`}</Script>
      <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}</Script>
    </>
  )
}

/** Fallback for browsers without JavaScript; goes right after <body>. */
export function GoogleTagManagerNoScript() {
  if (!enabled) return null
  return (
    <noscript>
      <iframe
        title="Google Tag Manager"
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: 'none', visibility: 'hidden' }}
      />
    </noscript>
  )
}
