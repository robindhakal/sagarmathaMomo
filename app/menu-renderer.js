/**
 * Menu Renderer
 *
 * Loads data/menu.json and renders the menu into the existing HTML
 * structure. The HTML page has a <div id="menu-render-target"></div>
 * placeholder; this script fills it with the rendered menu.
 */

(function () {
  'use strict';

  var MENU_URL = 'data/menu.json';

  /**
   * Render the full menu HTML from the JSON data.
   */
  function renderMenu(categories) {
    var container = document.getElementById('menu-render-target');
    if (!container) return;

    var html = '<div class="menu-groups">';

    categories.forEach(function (category, catIndex) {
      html += '<article class="menu-group" id="' + category.id + '">';
      html += '<div class="menu-group-header">';
      html += '<h3>' + category.title + '</h3>';
      html += '</div>';
      html += '<p>' + category.description + '</p>';
      html += '<ul class="menu-items">';

      category.items.forEach(function (item) {
        html += '<li class="menu-item-card">';
        html += '<img src="' + item.image + '" alt="' + item.alt + '" loading="lazy" decoding="async" />';
        html += '<div class="menu-item-copy">';
        html += '<strong>' + item.name + '</strong>';
        html += '<p>' + item.description + '</p>';

        if (item.tags && item.tags.length > 0) {
          html += '<div class="menu-tags">';
          item.tags.forEach(function (tag) {
            var label = tag === 'vegan' ? 'Vegan' : tag === 'vegetarian' ? 'Vegetarian' : 'Gluten Free';
            html += '<span class="tag ' + tag + '">' + label + '</span>';
          });
          html += '</div>';
        }

        html += '</div></li>';
      });

      html += '</ul></article>';
    });

    html += '</div>';
    container.innerHTML = html;
  }

  /**
   * Fetch the menu JSON and render it.
   */
  function init() {
    fetch(MENU_URL)
      .then(function (response) {
        if (!response.ok) throw new Error('Failed to load menu data');
        return response.json();
      })
      .then(function (data) {
        renderMenu(data.categories);
      })
      .catch(function (err) {
        console.error('Menu renderer error:', err);
      });
  }

  // Run after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();