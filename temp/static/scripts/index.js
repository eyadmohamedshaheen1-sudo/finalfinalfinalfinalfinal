// smooth scroll
document.querySelector('.about-link').addEventListener('click', (e) => {
  e.preventDefault();
  document.querySelector('#mission').scrollIntoView({ behavior: 'smooth' });
});

// animation trigger
const missionSection = document.querySelector('.mission');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      missionSection.classList.add('visible');
    }
  });
}, { threshold: 0.3 });
observer.observe(missionSection);

// buttons navigation
document.querySelector('.chat-btn').onclick = () => window.location.href = '/chat';
document.querySelector('.login-btn').onclick = () => window.location.href = '/login';
document.querySelector('.signup-btn').onclick = () => window.location.href = '/signup';
document.querySelector('.resolution-btn').onclick = () => window.location.href = '/choose-resolution';
