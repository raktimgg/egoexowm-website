// Tab switching for the planning-video section
document.querySelectorAll('.tab').forEach(function (tab) {
  tab.addEventListener('click', function () {
    var target = tab.getAttribute('data-tab');
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
    tab.classList.add('active');
    document.querySelectorAll('.tab-panel').forEach(function (panel) {
      var isActive = panel.getAttribute('data-panel') === target;
      panel.classList.toggle('active', isActive);
      // pause clips in hidden panels, play those now visible
      panel.querySelectorAll('video[autoplay]').forEach(function (v) {
        if (isActive) { v.currentTime = 0; v.play().catch(function () {}); }
        else { v.pause(); }
      });
    });
  });
});

// Play the muted looping clips only while they are on screen (the narrated video is left to the user)
var observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    var video = entry.target;
    var panel = video.closest('.tab-panel');
    var inActivePanel = !panel || panel.classList.contains('active');
    if (entry.isIntersecting && inActivePanel) { video.play().catch(function () {}); }
    else { video.pause(); }
  });
}, { threshold: 0.25 });

document.querySelectorAll('video[autoplay]').forEach(function (v) { observer.observe(v); });
