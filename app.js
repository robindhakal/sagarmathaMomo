    !function(e,t,r,n){var o,c,s;o=e.document,c=t.children[0],s=o.createElement("script"),e.StorefrontSDKObject="StorefrontSDK",e[e.StorefrontSDKObject]={executeCommand:function(t,r){e[e.StorefrontSDKObject].buffer.push([t,r])},buffer:[]},s.async=1,s.src="https://web-assets.cdn4dd.com/prod/storefront-sdk/latest/app.js",t.insertBefore(s,c)}(window,document.head);
    var storefrontTrigger = null;
    var triggerText = 'Order Pickup & Delivery';

    function findStorefrontTrigger() {
      var candidates = Array.from(document.querySelectorAll('button, a'));
      return candidates.find(function (element) {
        return element.id !== 'order-online-button' &&
          element.textContent &&
          element.textContent.trim() === triggerText;
      }) || null;
    }

    function cacheAndHideStorefrontTrigger() {
      storefrontTrigger = findStorefrontTrigger();
      if (!storefrontTrigger) return;

      storefrontTrigger.style.position = 'fixed';
      storefrontTrigger.style.left = '-9999px';
      storefrontTrigger.style.bottom = 'auto';
      storefrontTrigger.style.opacity = '0';
      storefrontTrigger.style.pointerEvents = 'none';
    }

    function openOrderModal() {
      if (!storefrontTrigger) {
        cacheAndHideStorefrontTrigger();
      }

      if (storefrontTrigger) {
        // Show loading overlay
        var loadingOverlay = document.getElementById('order-loading');
        if (loadingOverlay) {
          loadingOverlay.classList.add('is-visible');
          loadingOverlay.setAttribute('aria-hidden', 'false');
        }

        // Click the DoorDash trigger
        var result = storefrontTrigger.click();

        // Hide loading overlay when DoorDash modal appears
        // DoorDash creates a modal with specific classes after loading
        var hideLoadingInterval = window.setInterval(function () {
          var doorDashModal = document.querySelector('.dd-modal, [class*="modal"], [class*="order-popup"]');
          var doorDashIframe = document.querySelector(".dd-iframe") || document.querySelector("[class*=storefront]") || document.querySelector("[class*=order-]");
          if (doorDashModal || doorDashIframe) {
            window.clearInterval(hideLoadingInterval);
            if (loadingOverlay) {
              loadingOverlay.classList.remove('is-visible');
              loadingOverlay.setAttribute('aria-hidden', 'true');
            }
          }
        }, 500);

        // Fallback: hide after 8 seconds max
        window.setTimeout(function () {
          window.clearInterval(hideLoadingInterval);
          if (loadingOverlay) {
            loadingOverlay.classList.remove('is-visible');
            loadingOverlay.setAttribute('aria-hidden', 'true');
          }
        }, 8000);

        return true;
      }

      return false;
    }

    var storefrontObserver = new MutationObserver(function () {
      if (!storefrontTrigger) {
        cacheAndHideStorefrontTrigger();
      }
    });

    storefrontObserver.observe(document.body, { childList: true, subtree: true });

    document.getElementById('home-link')?.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.getElementById('order-online-button')?.addEventListener('click', function (event) {
      event.preventDefault();
      openOrderModal();
    });

    var orderPageParams = new URLSearchParams(window.location.search);
    var shouldOpenOrderModal = orderPageParams.get('openOrder') === '1';

    if (shouldOpenOrderModal) {
      var orderModalAttempts = 0;
      var orderModalInterval = window.setInterval(function () {
        orderModalAttempts += 1;

        if (openOrderModal() || orderModalAttempts >= 20) {
          window.clearInterval(orderModalInterval);
          if (window.history.replaceState) {
            window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
          }
        }
      }, 400);
    }

    function setupEmailForm(form) {
      var formStatus = form.querySelector('.catering-form-status');
      var formStatusIcon = formStatus ? formStatus.querySelector('.catering-form-status-icon') : null;
      var formStatusTitle = formStatus ? formStatus.querySelector('strong') : null;
      var formStatusMessage = formStatus ? formStatus.querySelector('span:not(.catering-form-status-icon)') : null;
      var submitButton = form.querySelector('button[type="submit"]');
      var defaultSubmitText = submitButton ? submitButton.textContent : '';

      function setFormState(state, title, message) {
        if (!formStatus) return;

        form.classList.remove('is-submitting', 'is-success', 'is-error');
        formStatus.classList.remove('is-visible', 'is-sending', 'is-success', 'is-error');

        if (!state) {
          if (formStatusTitle) formStatusTitle.textContent = '';
          if (formStatusMessage) formStatusMessage.textContent = '';
          if (formStatusIcon) formStatusIcon.textContent = '';
          return;
        }

        var formStateClass = state === 'sending' ? 'is-submitting' : 'is-' + state;
        var statusStateClass = state === 'sending' ? 'is-sending' : 'is-' + state;
        var iconMap = {
          sending: '...',
          success: 'OK',
          error: '!'
        };

        form.classList.add(formStateClass);
        formStatus.classList.add('is-visible', statusStateClass);

        if (formStatusIcon) formStatusIcon.textContent = iconMap[state] || '';
        if (formStatusTitle) formStatusTitle.textContent = title || '';
        if (formStatusMessage) formStatusMessage.textContent = message || '';
      }

      form.addEventListener('submit', async function (event) {
        event.preventDefault();

        var endpoint = form.getAttribute('action') || '';
        var successTitle = form.dataset.formTitle || 'Quote request sent';
        var successMessage = form.dataset.formSuccess || 'Thank you! We received your catering quote request and sent a confirmation email.';
        var errorMessage = form.dataset.formError || 'Something went wrong. Please call us directly for catering.';

        if (submitButton) {
          submitButton.disabled = true;
          submitButton.textContent = 'Sending...';
        }

        setFormState(
          'sending',
          'Sending your request',
          'We are submitting your request now.'
        );

        try {
          var response = await fetch(endpoint, {
            method: 'POST',
            body: new FormData(form),
            headers: {
              'Accept': 'application/json'
            }
          });

          if (response.ok) {
            form.reset();
            setFormState('success', successTitle, successMessage);
            form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            return;
          }

          setFormState('error', 'Request not sent', errorMessage);
        } catch (error) {
          setFormState('error', 'Request not sent', errorMessage);
        } finally {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = defaultSubmitText;
          }
        }
      });
    }

    document.querySelectorAll('.catering-form').forEach(setupEmailForm);

    var heroSlider = document.getElementById('hero-slider');
    var heroSlides = heroSlider ? Array.from(heroSlider.querySelectorAll('.hero-slide')) : [];
    var heroControls = heroSlider
      ? Array.from(heroSlider.querySelectorAll('.hero-slider-controls .hero-dot'))
      : [];
    var activeHeroIndex = 0;
    var heroInterval = null;

    function setHeroSlide(index) {
      heroSlides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });

      heroControls.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
        dot.setAttribute('aria-pressed', dotIndex === index ? 'true' : 'false');
      });

      activeHeroIndex = index;
    }

    function advanceHeroSlide() {
      if (!heroSlides.length) return;
      setHeroSlide((activeHeroIndex + 1) % heroSlides.length);
    }

    function startHeroSlider() {
      if (heroInterval || heroSlides.length < 2) return;
      heroInterval = window.setInterval(advanceHeroSlide, 3000);
    }

    function resetHeroSlider(index) {
      if (heroInterval) {
        window.clearInterval(heroInterval);
        heroInterval = null;
      }
      setHeroSlide(index);
      startHeroSlider();
    }

    heroControls.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        resetHeroSlider(index);
      });
    });

    heroSlider?.addEventListener('mouseenter', function () {
      if (heroInterval) {
        window.clearInterval(heroInterval);
        heroInterval = null;
      }
    });

    heroSlider?.addEventListener('mouseleave', function () {
      startHeroSlider();
    });

    // Keyboard navigation: Left/Right arrows, Home, End
    heroSlider?.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        var newIndex = (activeHeroIndex - 1 + heroSlides.length) % heroSlides.length;
        resetHeroSlider(newIndex);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        resetHeroSlider((activeHeroIndex + 1) % heroSlides.length);
      } else if (event.key === 'Home') {
        event.preventDefault();
        resetHeroSlider(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        resetHeroSlider(heroSlides.length - 1);
      }
    });

    setHeroSlide(0);
    startHeroSlider();

    StorefrontSDK.executeCommand('renderFloatingButton',
      {
        businessId: 18291929,
        businessSlug: 'SagarmathaMomo',
        floatingBar: true,
        position: 'bottom',
        buttonAlignment: 'center',
        backgroundColor: 'transparent',
        buttonBackgroundColor: '#bf4a17',
        borderColor: 'transparent',
        buttonText: triggerText,
        showModal: true,
      }
    );

    // PWA Install Banner
    (function () {
      var banner = document.getElementById('pwa-install-banner');
      var installBtn = document.getElementById('pwa-install-btn');
      var dismissBtn = document.getElementById('pwa-dismiss-btn');
      var deferredPrompt = null;
      var BANNER_KEY = 'sagarmatha-pwa-banner-dismissed';

      // Check if already dismissed
      if (localStorage.getItem(BANNER_KEY)) {
        return;
      }

      // Listen for beforeinstallprompt event
      window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        deferredPrompt = e;

        // Show the banner
        if (banner) {
          banner.classList.add('is-visible');
          banner.setAttribute('aria-hidden', 'false');
        }
      });

      // Handle install button click
      if (installBtn) {
        installBtn.addEventListener('click', function () {
          if (!deferredPrompt) return;

          // Show the install prompt
          deferredPrompt.prompt();

          // Wait for the user to respond
          deferredPrompt.userChoice.then(function (choiceResult) {
            if (choiceResult.outcome === 'accepted') {
              console.log('User accepted the PWA install');
            }
            // Hide the banner
            if (banner) {
              banner.classList.remove('is-visible');
              banner.setAttribute('aria-hidden', 'true');
            }
            // Store dismissal
            localStorage.setItem(BANNER_KEY, 'true');
            deferredPrompt = null;
          });
        });
      }

      // Handle dismiss button click
      if (dismissBtn) {
        dismissBtn.addEventListener('click', function () {
          if (banner) {
            banner.classList.remove('is-visible');
            banner.setAttribute('aria-hidden', 'true');
          }
          localStorage.setItem(BANNER_KEY, 'true');
        });
      }
    })();
