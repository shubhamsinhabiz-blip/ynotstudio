(function() {
      // ============================================================
      // CUSTOM CURSOR
      // ============================================================
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isTouch = window.matchMedia('(pointer: coarse)').matches;
      if (!prefersReduced && !isTouch) {
        const cdot = document.getElementById('cdot'), cring = document.getElementById('cring'), spotlight = document.getElementById('spotlight');
        let mx=0,my=0,rx=0,ry=0;
        document.addEventListener('mousemove', function(e) {
          mx = e.clientX; my = e.clientY;
          cdot.style.left = mx + 'px';
          cdot.style.top = my + 'px';
          spotlight.style.setProperty('--mx', mx + 'px');
          spotlight.style.setProperty('--my', my + 'px');
        });
        function animRing() {
          rx += (mx - rx) * 0.15;
          ry += (my - ry) * 0.15;
          cring.style.left = rx + 'px';
          cring.style.top = ry + 'px';
          requestAnimationFrame(animRing);
        }
        animRing();
        document.querySelectorAll('a, button, .card, .project, .btn, .nav-cta, .hoverable, .why-item, .process-step, .testimonial-card, .industry-card, .sub-card').forEach(function(el) {
          el.addEventListener('mouseenter', function() { cring.classList.add('hover'); });
          el.addEventListener('mouseleave', function() { cring.classList.remove('hover'); });
        });
      } else {
        const cdot = document.getElementById('cdot'); if (cdot) cdot.style.display = 'none';
        const cring = document.getElementById('cring'); if (cring) cring.style.display = 'none';
      }

      // ============================================================
      // MOBILE MENU
      // ============================================================
      const menuToggle = document.getElementById('menuToggle');
      const navLinks = document.getElementById('navLinks');
      const nav = document.getElementById('navbar');

      if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function() {
          const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
          menuToggle.setAttribute('aria-expanded', String(!expanded));
          navLinks.classList.toggle('open');
        });

        document.addEventListener('click', function(e) {
          if (!nav.contains(e.target) && navLinks.classList.contains('open')) {
            menuToggle.setAttribute('aria-expanded', 'false');
            navLinks.classList.remove('open');
          }
        });

        document.addEventListener('keydown', function(e) {
          if (e.key === 'Escape' && navLinks.classList.contains('open')) {
            menuToggle.setAttribute('aria-expanded', 'false');
            navLinks.classList.remove('open');
            menuToggle.focus();
          }
        });

        navLinks.querySelectorAll('a').forEach(function(link) {
          link.addEventListener('click', function() {
            menuToggle.setAttribute('aria-expanded', 'false');
            navLinks.classList.remove('open');
          });
        });

        // ============================================================
        // MOBILE MENU KEYBOARD NAVIGATION (Arrow keys)
        // ============================================================
        const focusableElements = navLinks.querySelectorAll('a[href], button');
        menuToggle.addEventListener('keydown', function(e) {
          if (e.key === 'ArrowDown' && navLinks.classList.contains('open')) {
            e.preventDefault();
            if (focusableElements.length) focusableElements[0].focus();
          }
        });
        focusableElements.forEach(function(el, index) {
          el.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              const next = focusableElements[index + 1] || focusableElements[0];
              if (next) next.focus();
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              const prev = focusableElements[index - 1] || menuToggle;
              if (prev) prev.focus();
            }
          });
        });
      }

      // ============================================================
      // SCROLL PROGRESS + BACK TO TOP + NAV SCROLL
      // ============================================================
      const progress = document.getElementById('progress');
      const backTop = document.getElementById('back-top');
      let ticking = false;

      window.addEventListener('scroll', function() {
        if (!ticking) {
          window.requestAnimationFrame(function() {
            const st = window.scrollY;
            const dh = document.documentElement.scrollHeight - window.innerHeight;
            if (progress) progress.style.width = (dh > 0 ? (st / dh) * 100 : 0) + '%';
            if (nav) {
              if (st > 40) nav.classList.add('scrolled');
              else nav.classList.remove('scrolled');
            }
            if (backTop) {
              if (st > 500) backTop.classList.add('visible');
              else backTop.classList.remove('visible');
            }
            ticking = false;
          });
          ticking = true;
        }
      });

      if (backTop) {
        backTop.addEventListener('click', function() {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      // ============================================================
      // SMOOTH SCROLL
      // ============================================================
      document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
          try {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
              e.preventDefault();
              target.scrollIntoView({ behavior: 'smooth' });
            }
          } catch (err) {}
        });
      });

      // ============================================================
      // REVEAL ON SCROLL
      // ============================================================
      document.querySelectorAll('[data-reveal]').forEach(function(el) {
        new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
            }
          });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }).observe(el);
      });

      // ============================================================
      // CARD 3D TILT + GLOW EFFECT (from index (2).html)
      // ============================================================
      (function() {
        const isTouch = window.matchMedia('(pointer: coarse)').matches;
        const prefersReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (isTouch || prefersReduce) return;

        document.querySelectorAll('.sub-card').forEach(function(card) {
          card.addEventListener('mousemove', function(e) {
            const r = this.getBoundingClientRect();
            const px = e.clientX - r.left;
            const py = e.clientY - r.top;
            const rx = ((py / r.height) - 0.5) * -8;
            const ry = ((px / r.width) - 0.5) * 8;
            this.style.transform = 'perspective(600px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-8px)';
            this.style.setProperty('--px', px + 'px');
            this.style.setProperty('--py', py + 'px');
          });
          card.addEventListener('mouseleave', function() {
            this.style.transform = '';
          });
        });
      })();

      // ============================================================
      // COUNTER ANIMATION
      // ============================================================
      document.querySelectorAll('.counter').forEach(function(c) {
        const counterObserver = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              const el = entry.target;
              const target = parseInt(el.dataset.target, 10);
              const suffix = el.dataset.suffix || '';
              let current = 0;
              const inc = target / 80;
              const timer = setInterval(function() {
                current += inc;
                if (current >= target) {
                  el.textContent = target + suffix;
                  clearInterval(timer);
                } else {
                  el.textContent = Math.floor(current) + suffix;
                }
              }, 20);
              counterObserver.unobserve(el);
            }
          });
        }, { threshold: 0.5 });
        counterObserver.observe(c);
      });

      // ============================================================
      // FAQ ACCORDION
      // ============================================================
      document.querySelectorAll('.faq-item').forEach(function(item) {
        const summary = item.querySelector('summary');
        if (summary) {
          summary.addEventListener('click', function() {
            setTimeout(function() {
              if (item.hasAttribute('open')) {
                item.classList.add('open');
              } else {
                item.classList.remove('open');
              }
            }, 10);
          });
        }
      });

      // ============================================================
      // FORM SUBMISSION
      // ============================================================
      const form = document.getElementById('consultForm');
      if (form) {
        form.addEventListener('submit', function(e) {
          e.preventDefault();
          const btn = document.getElementById('submitBtn');
          const success = document.getElementById('formSuccess');
          const error = document.getElementById('formError');
          if (error) error.style.display = 'none';

          const data = new FormData(form);

          // Honeypot: if website field is filled, it's a bot
          if (data.get('website')) {
            form.style.display = 'none';
            if (success) success.style.display = 'block';
            return;
          }

          if (btn && btn.disabled) return;

          if (btn) {
            btn.textContent = 'Sending...';
            btn.disabled = true;
            btn.style.opacity = '0.7';
          }

          const serviceLabels = {
            website: 'Website Development',
            webapp: 'Web Application',
            ai: 'AI Automation',
            marketing: 'Digital Marketing',
            seo: 'SEO',
            social: 'Social Media',
            reviews: 'Review Management',
            gbp: 'Google Business Profile',
            branding: 'Branding & Design'
          };

          // Secure backend handles email + Google Sheets logging.
          fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
              name: data.get('name'),
              email: data.get('email'),
              phone: data.get('phone') || '',
              service: serviceLabels[data.get('service')] || data.get('service') || '',
              website: data.get('website') || ''
            })
          })
            .then(function(r) { return r.json(); })
            .then(function(result) {
              if (result.success) {
                form.style.display = 'none';
                if (success) success.style.display = 'block';

              } else {
                form.style.display = 'grid';
                if (error) error.style.display = 'block';
                if (btn) { btn.textContent = 'Book Free Consultation'; btn.disabled = false; btn.style.opacity = '1'; }
              }
            })
            .catch(function() {
              form.style.display = 'grid';
              if (error) error.style.display = 'block';
              if (btn) { btn.textContent = 'Book Free Consultation'; btn.disabled = false; btn.style.opacity = '1'; }
            });
        });
      }

      // ============================================================
      // ACTIVE NAV LINK
      // ============================================================
      const sections = document.querySelectorAll('section[id]');
      const anchors = document.querySelectorAll('.nav-links a[href^="#"]');
      if (sections.length && anchors.length) {
        sections.forEach(function(s) {
          new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
              if (entry.isIntersecting) {
                anchors.forEach(function(a) {
                  a.removeAttribute('aria-current');
                  if (a.getAttribute('href') === '#' + entry.target.id) {
                    a.setAttribute('aria-current', 'location');
                  }
                });
              }
            });
          }, { rootMargin: '-40% 0px -60% 0px', threshold: 0 }).observe(s);
        });
      }
    })();
