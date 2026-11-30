document.addEventListener('DOMContentLoaded', function () {
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.site-nav'); // В contacts.html, materials.html, reference.html

    if (burger && nav) {
        burger.addEventListener('click', function () {
            nav.classList.toggle('active');
        });
    }
});