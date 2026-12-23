export const SITEMAP_FOLD = `(function () {
  var narrow = matchMedia('(max-width: 699.98px)');
  var nav = document.querySelector('[data-sitemap]');
  var rows = nav.querySelectorAll('details');
  var sync = function () {
    for (var i = 0; i < rows.length; i++) {
      rows[i].open = !narrow.matches;
      rows[i].firstElementChild.tabIndex = narrow.matches ? 0 : -1;
    }
  };
  sync();
  narrow.addEventListener('change', sync);
  nav.addEventListener('click', function (e) {
    if (!narrow.matches && e.target.closest('summary')) e.preventDefault();
  });
})();`;
