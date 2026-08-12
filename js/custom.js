/* ===== MODAZZ - CUSTOM JS ===== */

$(document).ready(function () {

  /* ===== LOADER ===== */
  setTimeout(function () {
    $(".loader_bg").fadeOut(600);
  }, 800);

  /* ===== STICKY HEADER SHADOW ===== */
  $(window).on('scroll', function () {
    if ($(this).scrollTop() > 50) {
      $('.header').addClass('scrolled');
    } else {
      $('.header').removeClass('scrolled');
    }
  });

  /* ===== SMOOTH SCROLL ===== */
  $('a[href^="#"]').on('click', function (e) {
    var target = $(this.getAttribute('href'));
    if (target.length) {
      e.preventDefault();
      $('html, body').stop().animate({
        scrollTop: target.offset().top - 80
      }, 600);
    }
  });

});
try {
    const resultado = await ModazzAPI.registro("Juan Pérez", "juan@correo.com", "123456", "3001234567");
    console.log("¡Guardado en PHP exitosamente!", resultado);
} catch (error) {
    console.error("Error al registrar:", error.message);
}